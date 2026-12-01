// Trae los datos de la oficina y se los pasa al motor (Panel.aplicar). Vienen del repositorio privado cerebro-datos,
// con la llave guardada en este aparato, o, con ?datos=local, de la carpeta datos/ servida junto a la app (para
// probar sin llave). Sin llave o sin internet se queda la oficina de demostración. Se actualiza sola cada 90 s.
// También baja buzon.json (mensajes y pedidos pendientes) y firma.json (la sal del PIN), y le presta pedir() a envio.js.
// Todo lo bajado es dato; lo único que se ejecuta son los personajes, y solo si traen la firma de la compu.
window.Carga = (() => {
  const DUENO = "Dereckms8501", REPO = "cerebro-datos", GUARDADA = "cerebro-llave", CADA = 90e3;
  const FIRMAS = "personajes.firmas.json", RESPALDO = "kitsune", VUELTAS_MIN = 600000;   // VUELTAS_MIN: igual que firma.py
  const LOCAL = new URLSearchParams(location.search).get("datos") === "local";
  const aviso = document.getElementById("datos-aviso");
  const cargados = new Set();
  let ocupado = false;

  const llave = () => { try { return localStorage.getItem(GUARDADA) || ""; } catch { return ""; } };
  function guardar(valor) {
    try { if (valor) localStorage.setItem(GUARDADA, valor); else localStorage.removeItem(GUARDADA); } catch { /* sin almacenamiento */ }
  }

  // Habla con la API de contenidos de GitHub (o con datos/ en modo local). La llave va solo en la cabecera, nunca en la dirección.
  async function pedir(ruta, {headers, ...opciones} = {}) {
    const url = LOCAL ? "datos/" + ruta : `https://api.github.com/repos/${DUENO}/${REPO}/contents/${ruta}`;
    const cabeceras = LOCAL ? {} : {Authorization: "Bearer " + llave(), "X-GitHub-Api-Version": "2022-11-28", ...headers};
    let r;
    try {
      r = await fetch(url, {cache: "no-store", signal: AbortSignal.timeout(60000), ...opciones, headers: cabeceras});
    } catch { throw new Error("Sin conexión a internet (o GitHub no respondió)."); }
    if (r.status === 401) throw new Error("La llave no sirve o ya venció. Revisala en Ajustes.");
    return r;
  }

  // Un archivo como texto (o como bytes, con como = "arrayBuffer"), o null si no existe.
  async function bajar(ruta, como = "text") {
    const r = await pedir(ruta, {headers: {Accept: "application/vnd.github.raw+json"}});
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`GitHub respondió con un error (${r.status}).`);
    return r[como]();
  }

  // Los personajes privados se ejecutan desde un Blob URL: la CSP solo deja correr scripts propios y blob:.
  function ejecutar(datos) {
    return new Promise(listo => {
      const url = URL.createObjectURL(new Blob([datos], {type: "text/javascript"})), s = document.createElement("script");
      s.onload = s.onerror = () => { URL.revokeObjectURL(url); s.remove(); listo(); };
      s.src = url;
      document.head.append(s);
    });
  }

  const firmas = texto => { try { return JSON.parse(texto)?.firmas || {}; } catch { return {}; } };

  // Solo se ejecuta lo que firmó la compu con la llave del PIN: con la llave de GitHub sola no se puede meter código.
  // Devuelve true si quedó alguno sin cargar (sin PIN, sin firma o con firma mala).
  // shortcut: un personaje se carga una sola vez por visita; si cambia en la compu, se ve al volver a abrir la app.
  async function personajes(lista) {
    const nuevos = (Array.isArray(lista) ? lista : []).filter(n => /^personajes-[\w-]+\.js$/.test(n) && !cargados.has(n));
    if (!nuevos.length) return false;
    if (await Firma.estado() !== "listo") return true;
    const validas = firmas(await bajar(FIRMAS));
    for (const n of nuevos) {
      const buf = await bajar(n, "arrayBuffer"), datos = buf && new Uint8Array(buf);
      if (datos && await Firma.personajeValido(n, datos, validas[n])) {
        await ejecutar(datos);
        cargados.add(n);
      }
    }
    return nuevos.some(n => !cargados.has(n));
  }

  // Sin personajes firmados, la oficina se ve igual con el zorrito (que viene en la app pública) en su lugar.
  const respaldo = agentes => agentes.map(a => Cuerpo.existe(a.personaje) ? a : {...a, personaje: RESPALDO});

  // Revisa la forma de los datos y aplica la zona de la tarea actual (igual que datos_json en panel.py).
  function armar(agentes, estado, hoy, buzon, firma) {
    if (!Array.isArray(agentes) || typeof estado?.agentes !== "object" || !Array.isArray(estado.historial)) {
      throw new Error(agentes === null ? "No encontré los datos: revisá que la llave tenga acceso a cerebro-datos." : "Los datos llegaron incompletos.");
    }
    const vista = agentes.map(a => {
      const zona = estado.agentes[a.id]?.zona;
      return a.zonas?.includes(zona) ? {...a, sector: zona} : a;
    });
    const b = buzon && Array.isArray(buzon.mensajes) && Array.isArray(buzon.pedidos) ? buzon : {mensajes: [], pedidos: [], recibidos: {}};
    const pedidos = b.pedidos.map(p => ({...p, estado: "pendiente"}));   // el motor (Dom.pendientes, pedido.js) los lee de aquí
    return {agentes: vista, estado, hoy: hoy || "", buzon: b, firma: firmaValida(firma),
      permisos: {solicitudes: pedidos, protegidos: {}, concedidos: []}};
  }

  // firma.json: la sal del PIN (pública) y cuántas vueltas de PBKDF2; null si la compu todavía no configuró el PIN.
  function firmaValida(f) {
    const ok = f && typeof f.sal === "string" && Number.isInteger(f.iteraciones) && f.iteraciones >= VUELTAS_MIN && f.iteraciones <= 5e6;
    return ok ? {sal: f.sal, iteraciones: f.iteraciones} : null;
  }

  const leer = texto => { try { return JSON.parse(texto); } catch { throw new Error("Los datos llegaron dañados."); } };

  async function actualizar() {
    if (ocupado) return;
    if (!LOCAL && !llave()) { aviso.textContent = "Demostración: pegá tu llave en Ajustes"; return; }
    ocupado = true;
    try {
      const archivos = ["agentes.json", "estado.json", "Hoy.md", "buzon.json", "firma.json"];
      const [agentes, estado, hoy, buzon, firma] = await Promise.all(archivos.map(a => bajar(a)));
      const datos = armar(leer(agentes), leer(estado), hoy, leer(buzon), leer(firma));
      const faltan = await personajes(datos.estado.personajes);
      if (faltan) datos.agentes = respaldo(datos.agentes);
      if (!LOCAL && !llave()) return;   // borraron la llave mientras bajaba: no mostrar nada
      window.ESTADO = datos;
      Panel.aplicar(datos);
      const hora = new Date().toLocaleTimeString("es-CR", {timeZone: "America/Costa_Rica", hour: "numeric", minute: "2-digit"});
      aviso.textContent = (LOCAL ? "Datos locales de prueba · " : "Actualizado a las ") + hora
        + (faltan ? " · Configurá el PIN para ver los personajes" : "");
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

  Panel.recargar = actualizar;   // en el celular, "recargar" (lo usa pedido.js) es volver a bajar los datos
  setInterval(() => { if (!document.hidden) actualizar(); }, CADA);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) actualizar(); });
  actualizar();
  return {llave, guardar, olvidar, actualizar, pedir, DUENO, LOCAL, GUIA: `https://github.com/${DUENO}/cerebro-oficina/blob/main/GUIA-LLAVE.md`};
})();
