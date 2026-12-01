# Cómo poner la llave y el PIN para usar la oficina en el celular

La app necesita dos cosas:

- Una **llave** (en GitHub se llama *token*). Con ella la app lee los datos de la oficina y deja en el repositorio `cerebro-datos` lo que mandés (mensajes, fotos, PDF y respuestas). Solo sirve para ese repositorio: no ve tus otros repositorios.
- Un **PIN**, que firma todo lo que mandás. La compu solo acepta lo que trae esa firma. Si alguien te roba la llave, puede ver los datos, pero no dar órdenes. El PIN también sirve para que el celular revise que los personajes de la oficina vienen de tu compu: sin PIN, en su lugar sale el zorrito y abajo dice "Configurá el PIN para ver los personajes".

Lo más fácil es hacer lo de la llave **desde el mismo celular**, así no tenés que pasarla de un aparato a otro.

## 1. Si ya tenés la llave `celular-cerebro-lectura`: cambiarle el permiso

No hace falta crear otra. Solo hay que dejarla escribir:

1. Abrí **github.com** y entrá a tu cuenta.
2. Tocá tu foto (arriba a la derecha) → **Settings** → al final, **Developer settings** → **Personal access tokens** → **Fine-grained tokens**.
3. Tocá `celular-cerebro-lectura`.
4. En **Permissions** → **Repository permissions** → **Contents**, cambiá **Read-only** por **Read and write**.
5. Revisá que en **Repository access** siga marcado solo **cerebro-datos**.
6. Tocá **Update** (o **Save**) al final. La llave sigue siendo la misma: no hay que volver a pegarla en el celular.

## 2. Si todavía no tenés llave: crearla

1. En **github.com**: tu foto → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Llenalo así:
   - **Token name**: `celular-cerebro-lectura`
   - **Expiration**: **90 days**
   - **Repository access**: **Only select repositories** y elegí solo **cerebro-datos**.
   - **Permissions** → **Repository permissions** → **Contents**: **Read and write**. No toqués nada más (*Metadata: Read-only* se marca sola).
3. Tocá **Generate token** y copiá la llave (empieza con `github_pat_`). GitHub la muestra **una sola vez**.
4. En la app: botón redondo del menú (arriba a la izquierda) → **Ajustes** → pegala → **Guardar llave**. En unos segundos aparecen los agentes de verdad.

## 3. El PIN

**Primero en la compu** (solo una vez):

1. Abrí la carpeta `Documentos\Cerebro\panel` y hacé doble clic en **Configurar PIN.bat**.
2. Escribí un PIN de **al menos 12 caracteres** (no sirve uno de puros números ni una misma letra repetida). Lo mejor es una **frase de 4 palabras al azar**, por ejemplo `gato nube bici mango` (¡no usés esa!): es fácil de recordar y difícil de adivinar. No usés nombres, fechas ni cosas que se sepan de vos. No se ve mientras escribís: es normal. Escribilo otra vez cuando te lo pida.
3. Esperá a que diga **Listo** y apretá Enter.

**Después en el celular:**

1. Esperá un par de minutos a que la app se actualice (o cerrala y abrila).
2. Menú → **Ajustes** → **PIN** → escribí el mismo PIN → **Guardar PIN**.
3. Debajo tiene que decir "Hay un PIN guardado en este aparato".

El celular no guarda el PIN: guarda una llave sacada de él, que no se puede copiar del aparato.

Si cambiás el PIN en la compu, la app dice **"El PIN se cambió en la compu. Si no fuiste vos, no lo escribás"**. Si fuiste vos, tocá **Sí, lo cambié yo** y escribí el PIN nuevo. Si no fuiste vos, no escribás nada y seguí el paso 6.

Si la app te pide el PIN otra vez "por una mejora de seguridad", escribilo de nuevo en Ajustes: pasa una sola vez.

## 4. Mandar cosas desde el celular

- **Buzón**: escribí un mensaje y, si querés, adjuntá fotos (JPG, PNG, WEBP) o PDF de hasta 25 MB.
- **Pedidos**: lo que los agentes esperan de vos. Contestá igual que en la compu. **Aceptar siempre** te vuelve a pedir el PIN antes de mandarse, porque deja ese permiso para siempre.
- Lo que mandés dice **"Enviado, esperando a la compu"** hasta que la compu lo recibe. La compu lo recoge cada 2 minutos si el panel está abierto y, si no, cuando corre la revisión del buzón o cuando un agente busca tus respuestas.
- Si la compu no lo acepta, la app dice por qué (por ejemplo, que el PIN no coincide).
- **Ojo:** lo que mandás desde el celular (textos, fotos y PDF) queda guardado en GitHub, en el historial de `cerebro-datos`. No mandés la cédula, estados de cuenta ni documentos de salud: esos pasalos directo en la compu.

## 5. Cuando la llave vence (cada 90 días)

GitHub te manda un correo unos días antes. Cuando venza, la app dice "La llave no sirve o ya venció". En GitHub, abrí la llave y tocá **Regenerate token**. Copiá la nueva y pegala otra vez en **Ajustes**. El PIN no cambia.

## 6. Si perdés el celular o te lo roban

1. Desde la compu, entrá a **github.com** → tu foto → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens**.
2. Abrí `celular-cerebro-lectura` y tocá **Delete** (o **Revoke**). Desde ese momento la llave ya no sirve para nada.
3. Por si acaso, cambiá también el PIN con **Configurar PIN.bat**.
4. Cuando tengás celular nuevo, hacé otra llave y poné el PIN otra vez.

Si solo querés quitarlos de un celular que sí tenés, usá **Ajustes → Borrar llave** y **Borrar PIN**.

## Lo que nunca hay que hacer

- **Nunca pegués la llave ni el PIN en un chat** (WhatsApp, Claude, Discord), en un correo ni en una nota compartida.
- No les tomés captura de pantalla.
- No los pongás en la dirección de la página.
- Si creés que alguien los vio, revocá la llave (paso 6), hacé otra y cambiá el PIN.
