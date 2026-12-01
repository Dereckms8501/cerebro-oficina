# Oficina del Cerebro (app para el celular)

Una oficina en pixel art donde cada agente es un personaje que trabaja en su cuarto. Esta app es la versión para el celular: se instala como app (PWA). Sirve para mirar la oficina y, con un PIN, para mandar mensajes, fotos o PDF al buzón y contestar los pedidos de los agentes.

## Cómo funciona

- Aquí está solo el motor de la oficina (`motor/`) y el zorrito, que es un personaje original. Los datos de los agentes y los demás personajes viven en un repositorio privado aparte.
- La app baja esos datos con la API de GitHub usando una llave que se pega una vez en **Ajustes** (ver [GUIA-LLAVE.md](GUIA-LLAVE.md)). La llave se guarda solo en el aparato y viaja en la cabecera `Authorization`, nunca en la dirección.
- Lo que se manda se escribe en `entrada/` del repositorio privado, firmado con HMAC-SHA256. La llave de la firma sale del PIN con PBKDF2 y queda en el aparato como `CryptoKey` no extraíble (IndexedDB). La compu solo acepta lo firmado, de menos de 7 días y sin repetir.
- Sin llave o sin internet, la oficina se ve igual, con el zorrito y ayudantes de relleno.
- Se actualiza sola cada 90 segundos mientras está abierta.

## Archivos

- `index.html`, `app/`: las pantallas del celular (Oficina, Agentes, Hoy, Pedidos, Buzón, Historial y Ajustes), la carga de datos (`carga.js`), la firma (`firma.js`) y el envío (`envio.js`).
- `motor/`: copia del motor de la oficina. No se edita aquí: se cambia en el panel original y se vuelve a copiar con `python armar.py`.
- `armar.py`: copia el motor según una lista blanca, escribe los `<script>` de `index.html` y la lista y la versión de `sw.js`, y dibuja los íconos con `iconos.mjs` (necesita Node.js).
- `sw.js`: guarda en caché solo los archivos de la app, nunca los datos.
- `netlify.toml`: cabeceras de seguridad (CSP estricta, sin iframes).

## Probar en la compu

1. `python armar.py`
2. Copiar los archivos de datos (`estado.json`, `agentes.json`, `Hoy.md`, `buzon.json`, `firma.json`, `personajes-*.js`, `personajes.firmas.json`) a una carpeta `datos/` aquí mismo (está en `.gitignore`).
3. `python -m http.server 8791` y abrir `http://127.0.0.1:8791/?datos=local`.

## Licencia

El código es libre bajo la licencia MIT (ver [LICENSE](LICENSE)).
