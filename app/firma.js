// Firma con PIN: lo que se manda desde el celular va firmado, así la compu sabe que lo mandó el dueño aunque alguien
// tenga la llave de GitHub. Del PIN se saca una llave (PBKDF2 con SHA-256 y la sal pública de firma.json) que queda
// en este aparato como CryptoKey NO extraíble, guardada en IndexedDB. El PIN nunca se guarda.
// La misma llave revisa la firma de los personajes que manda la compu antes de ejecutarlos (carga.js).
window.Firma = (() => {
  const texto = new TextEncoder();

  function b64(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  const bytes64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  // Una cajita en IndexedDB con {llave, sal}. hacer(store) devuelve el pedido cuyo resultado interesa.
  function caja(modo, hacer) {
    return new Promise((listo, falla) => {
      const abrir = indexedDB.open("oficina", 1);
      abrir.onupgradeneeded = () => abrir.result.createObjectStore("firma");
      abrir.onerror = () => falla(abrir.error);
      abrir.onsuccess = () => {
        const db = abrir.result, tx = db.transaction("firma", modo), pedido = hacer(tx.objectStore("firma"));
        tx.oncomplete = () => { db.close(); listo(pedido.result); };
        tx.onerror = () => { db.close(); falla(tx.error); };
      };
    });
  }
  const guardada = () => caja("readonly", s => s.get("llave")).catch(() => null);

  async function derivar(pin, {sal, iteraciones}) {
    const base = await crypto.subtle.importKey("raw", texto.encode(pin.normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({name: "PBKDF2", hash: "SHA-256", salt: bytes64(sal), iterations: iteraciones}, base,
      {name: "HMAC", hash: "SHA-256", length: 256}, false, ["sign", "verify"]);
  }

  async function guardarPin(pin, firma) {
    const llave = await derivar(pin, firma);
    await caja("readwrite", s => s.put({llave, sal: firma.sal}, "llave"));
  }

  const borrarPin = () => caja("readwrite", s => s.delete("llave"));
  const sellar = async (llave, mensaje) => b64(new Uint8Array(await crypto.subtle.sign("HMAC", llave, mensaje)));

  // "falta" (no hay PIN), "cambio" (en la compu se puso otro PIN), "vieja" (llave de antes, que solo firmaba) o "listo".
  async function estado(salActual) {
    const g = await guardada();
    return !g ? "falta" : salActual && g.sal !== salActual ? "cambio" : !g.llave.usages.includes("verify") ? "vieja" : "listo";
  }

  // ¿Es el mismo PIN que está guardado? (para "Aceptar siempre", que lo vuelve a pedir)
  async function esElPin(pin, firma) {
    const g = await guardada(), prueba = texto.encode("prueba-pin-v1");
    return !!g && await sellar(await derivar(pin, firma), prueba) === await sellar(g.llave, prueba);
  }

  // Lo mismo que firma.py: HMAC-SHA256 de "v1\n<id>\n<fecha>\n<contenido>", en base64.
  async function firmar(id, fecha, contenido) {
    const g = await guardada();
    if (!g) throw new Error("Falta el PIN: ponelo en Ajustes.");
    return sellar(g.llave, texto.encode(`v1\n${id}\n${fecha}\n${contenido}`));
  }

  // Lo mismo que firma.firmar_personaje: "personaje-v1\n<nombre>\n" + los bytes del archivo. Sin llave lista, false.
  async function personajeValido(nombre, datos, firma) {
    const g = await guardada();
    if (!g?.llave.usages.includes("verify") || typeof firma !== "string") return false;
    const cabeza = texto.encode(`personaje-v1\n${nombre}\n`), mensaje = new Uint8Array(cabeza.length + datos.length);
    mensaje.set(cabeza);
    mensaje.set(datos, cabeza.length);
    try { return await crypto.subtle.verify("HMAC", g.llave, bytes64(firma), mensaje); } catch { return false; }
  }

  return {guardarPin, borrarPin, estado, esElPin, firmar, personajeValido, b64, hex};
})();
