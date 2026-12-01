"""Copia el motor de la oficina desde el panel de la compu a motor/ y deja la app lista para publicar.

Uso: python armar.py [carpeta del panel]   (por defecto ../Cerebro/panel, al lado de esta carpeta)
Correlo cada vez que cambie la oficina en el panel o cualquier archivo de la app: vuelve a copiar el motor,
escribe la lista de <script> de index.html (en el mismo orden que el panel), la lista de archivos y la VERSION
de sw.js (así los celulares bajan lo nuevo) y dibuja los íconos.
Solo copia lo que está en la lista blanca: los personajes de fan art, los datos y los .py nunca entran aquí.
"""
import hashlib
import re
import shutil
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
MOTOR = AQUI / "motor"
LISTA_BLANCA = ["agentes-vista.js", "andar.js", "bichos.js", "camara.js", "cerca.js", "cielo.js", "cuerpo.js", "dom.js",
                "ficha.js", "ficha-fondo.js", "menu.js", "mundo.js", "oficina.js", "pagina.js", "paleta.js", "sectores.js", "zorrito.js",
                "pedido.js", "pantallas.css", "oficina.css"]
PROPIOS = ["index.html", "manifest.json", "app/app.css", "app/inicio.js", "app/carga.js", "app/firma.js", "app/envio.js",
           "app/buzon.js", "app/pedidos.js", "app/pantallas.js",
           "iconos/icono-192.png", "iconos/icono-512.png", "iconos/apple-touch-icon.png"]


def copiar_motor(panel):
    """Deja en motor/ exactamente la lista blanca más los sector-*.js (lo viejo se borra)."""
    nombres = LISTA_BLANCA + sorted(p.name for p in panel.glob("sector-*.js"))
    faltan = [n for n in nombres if not (panel / n).is_file()]
    if faltan:
        sys.exit(f"Faltan en el panel: {', '.join(faltan)}")
    shutil.rmtree(MOTOR, ignore_errors=True)
    MOTOR.mkdir()
    for n in nombres:
        shutil.copyfile(panel / n, MOTOR / n)
    return nombres


def reemplazar(ruta, inicio, fin, nuevo):
    """Cambia lo que hay entre dos marcas de un archivo (las marcas se quedan)."""
    texto = ruta.read_text(encoding="utf-8")
    patron = re.compile(re.escape(inicio) + ".*?" + re.escape(fin), re.S)
    if not patron.search(texto):
        sys.exit(f"No encontré las marcas en {ruta.name}")
    ruta.write_text(patron.sub(lambda _: inicio + nuevo + fin, texto), encoding="utf-8", newline="\n")


def escribir_scripts(panel, nombres):
    """Los <script> del motor, en el orden de plantilla.html (ese orden es el de los cuartos del edificio)."""
    orden = re.findall(r'<script src="([^"]+)"', (panel / "plantilla.html").read_text(encoding="utf-8"))
    scripts = [n for n in orden if n in nombres]
    lineas = "".join(f'<script src="motor/{n}"></script>\n' for n in scripts)
    reemplazar(AQUI / "index.html", "<!-- motor:inicio -->\n", "<!-- motor:fin -->", lineas)


def escribir_sw(nombres):
    """sw.js guarda en caché solo estos archivos; la VERSION sale del contenido, así cambia sola con cada cambio."""
    archivos = PROPIOS + [f"motor/{n}" for n in nombres]
    huella = hashlib.sha256(b"".join((AQUI / a).read_bytes() for a in archivos)).hexdigest()[:10]
    lista = "".join(f'  "./{a}",\n' for a in ["", *archivos])
    reemplazar(AQUI / "sw.js", "// armar:inicio\n", "// armar:fin", f'const VERSION = "oficina-{huella}";\nconst ARCHIVOS = [\n{lista}];\n')


def main():
    panel = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI.parent / "Cerebro" / "panel"
    nombres = copiar_motor(panel)
    escribir_scripts(panel, nombres)
    try:
        subprocess.run(["node", str(AQUI / "iconos.mjs")], check=True)
    except (OSError, subprocess.CalledProcessError):
        print("Aviso: no pude dibujar los íconos (hace falta Node.js); quedan los de antes.")
    escribir_sw(nombres)
    print(f"Listo: {len(nombres)} archivos del motor copiados a motor/.")


if __name__ == "__main__":
    main()
