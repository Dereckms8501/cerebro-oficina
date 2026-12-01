// Trae los datos de la oficina y se los pasa al motor (Panel.aplicar). Vienen del repositorio privado cerebro-datos,
// con la llave guardada en este aparato, o, con ?datos=local, de la carpeta datos/ servida junto a la app (para
// probar sin llave). Sin llave o sin internet se queda la oficina de demostración. Se actualiza sola cada 90 s.
window.Carga = (() => {
  const DUENO = "Dereckms8501", REPO = "cerebro-datos", GUARDADA = "cerebro-llave", CADA = 90e3;
  const LOCAL = new URLSearchParams(location.search).get("datos") === "local";
  const aviso = document.getElementById("datos-aviso");
  const cargados = new Set();
  let ocupado = false;

  const llave = () => { try { return localStorage.getItem(GUARDADA) || ""; } catch { return ""; } };
  function guardar(valor) {
    try { if (valor) localStorage.setItem(GUARDADA, valor); else localStorage.removeItem(GUARDADA); } catch { /* sin almacenamiento */ }
  }

  // Un archivo como texto, o null si no existe. La llave va solo en la cabecera, nunca en la dirección.
  async function bajar(ruta) {
    const url = LOCAL ? "datos/" + ruta : `https://api.github.com/repos/${DUENO}/${REPO}/contents/${ruta}`;
    const cabeceras = LOCAL ? {} : {Authorization: "Bearer " + llave(), Accept: "application/vnd.github.raw+json",
      "X-GitHub-Api-Version": "2022-11-28"};
    let r;
    try {
      r = await fetch(url, {cache: "no-store", headers: cabeceras, signal: AbortSignal.timeout(15000)});
    } catch { throw new Error("Sin conexión a internet (o GitHub no respondió)."); }
    if (r.status === 401) throw new Error("La llave no sirve o ya venció. Revisala en Ajustes.");
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`GitHub respondió con un error (${r.status}).`);
    return r.text();
  }

  // Los personajes privados se ejecutan desde un Blob URL: la CSP solo deja correr scripts propios y blob:.
  function ejecutar(texto) {
    return new Promise(listo => {
      const url = URL.createObjectURL(new Blob([texto], {type: "text/javascript"})), s = document.createElement("script");
      s.onload = s.onerror = () => { URL.revokeObjectURL(url); s.remove(); listo(); };
      s.src = url;
      document.head.append(s);
    });
  }

  // shortcut: un personaje se carga una sola vez por visita; si cambia en la compu, se ve al volver a abrir la app.
  async function personajes(lista) {
    const nuevos = (Array.isArray(lista) ? lista : []).filter(n => /^personajes-[\w-]+\.js$/.test(n) && !cargados.has(n));
    for (const n of nuevos) {
      const texto = await bajar(n);
      if (texto) await ejecutar(texto);
      cargados.add(n);
    }
  }

  // Revisa la forma de los datos y aplica la zona de la tarea actual (igual que datos_json en panel.py).
  function armar(agentes, estado, hoy) {
    if (!Array.isArray(agentes) || typeof estado?.agentes !== "object" || !Array.isArray(estado.historial)) {
      throw new Error(agentes === null ? "No encontré los datos: revisá que la llave tenga acceso a cerebro-datos." : "Los datos llegaron incompletos.");
    }
    const vista = agentes.map(a => {
      const zona = estado.agentes[a.id]?.zona;
      return a.zonas?.includes(zona) ? {...a, sector: zona} : a;
    });
    return {agentes: vista, estado, hoy: hoy || ""};
  }

  const leer = texto => { try { return JSON.parse(texto); } catch { throw new Error("Los datos llegaron dañados."); } };

  async function actualizar() {
    if (ocupado) return;
    if (!LOCAL && !llave()) { aviso.textContent = "Demostración: pegá tu llave en Ajustes"; return; }
    ocupado = true;
    try {
      const [agentes, estado, hoy] = await Promise.all(["agentes.json", "estado.json", "Hoy.md"].map(bajar));
      const datos = armar(leer(agentes), leer(estado), hoy);
      await personajes(datos.estado.personajes);
      if (!LOCAL && !llave()) return;   // borraron la llave mientras bajaba: no mostrar nada
      window.ESTADO = datos;
      Panel.aplicar(datos);
      const hora = new Date().toLocaleTimeString("es-CR", {timeZone: "America/Costa_Rica", hour: "numeric", minute: "2-digit"});
      aviso.textContent = (LOCAL ? "Datos locales de prueba · " : "Actualizado a las ") + hora;
    } catch (e) {
      aviso.textContent = e.message;
    } finally {
      ocupado = false;
    }
  }

  const DEMO = window.ESTADO;
  // Al borrar la llave, vuelve la oficina de demostración (los personajes ya bajados se van al cerrar la app).
  function olvidar() {
    guardar("");
    window.ESTADO = DEMO;
    Panel.aplicar(DEMO);
    actualizar();
  }

  setInterval(() => { if (!document.hidden) actualizar(); }, CADA);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) actualizar(); });
  actualizar();
  return {llave, guardar, olvidar, actualizar, GUIA: `https://github.com/${DUENO}/cerebro-oficina/blob/main/GUIA-LLAVE.md`};
})();
