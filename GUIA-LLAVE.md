# Cómo crear la llave para ver la oficina en el celular

La app necesita una **llave** (en GitHub se llama *token*) para leer los datos de la oficina. Esta llave solo sirve para **leer** el repositorio `cerebro-datos`: no puede cambiar nada ni ver tus otros repositorios.

Lo más fácil es hacer todo **desde el mismo celular**, así no tenés que pasar la llave de un aparato a otro.

## 1. Crear la llave en GitHub

1. Abrí **github.com** en el navegador del celular y entrá a tu cuenta.
2. Tocá tu foto (arriba a la derecha) y después **Settings**.
3. Bajá hasta el final del menú y tocá **Developer settings**.
4. Tocá **Personal access tokens** y después **Fine-grained tokens**.
5. Tocá **Generate new token** y llenalo así:
   - **Token name**: `celular-cerebro-lectura`
   - **Expiration**: **90 days**
   - **Repository access**: **Only select repositories** y elegí solo **cerebro-datos**.
   - **Permissions** → **Repository permissions** → **Contents**: **Read-only**. No toqués nada más (*Metadata: Read-only* se marca sola).
6. Tocá **Generate token** al final.
7. Copiá la llave (empieza con `github_pat_`). GitHub la muestra **una sola vez**: si cerrás la página sin copiarla, borrala y hacé otra.

## 2. Pegarla en la app

1. Abrí la app **Oficina del Cerebro**.
2. Tocá el botón redondo del menú (arriba a la izquierda) y después **Ajustes**.
3. Pegá la llave en el cuadro y tocá **Guardar llave**.
4. En unos segundos aparecen los agentes de verdad. Abajo de la hora dice "Actualizado a las" y la hora.

La llave se queda guardada solo en ese celular.

## 3. Cuando vence (cada 90 días)

GitHub te manda un correo unos días antes. Cuando venza, la app dice "La llave no sirve o ya venció". Hacé una nueva con los mismos pasos y pegala otra vez en **Ajustes**.

## 4. Si perdés el celular o te lo roban

1. Desde la compu, entrá a **github.com** → tu foto → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens**.
2. Abrí `celular-cerebro-lectura` y tocá **Delete** (o **Revoke**). Desde ese momento la llave ya no sirve para nada.
3. Cuando tengás celular nuevo, hacé otra llave.

Si solo querés quitarla de un celular que sí tenés, usá **Ajustes → Borrar llave**.

## Lo que nunca hay que hacer

- **Nunca pegués la llave en un chat** (WhatsApp, Claude, Discord), en un correo ni en una nota compartida.
- No le tomés captura de pantalla.
- No la pongás en la dirección de la página.
- Si creés que alguien la vio, revocala (paso 4) y hacé otra.
