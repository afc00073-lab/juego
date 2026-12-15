# ★ LA PREVIA — el juego de fiesta online

El portátil pone **el show**. Los móviles ponen **las respuestas**.

Un juego de fiesta para jugar en grupo sin instalar nada: el anfitrión abre la pantalla en el portátil (o la tele), los demás entran desde el móvil escaneando un **código QR** o con un **código de 4 letras**, se montan su personaje (nombre + avatar con cámara, filtros y emojis) y se juega. Cinco modos, contenido en español y niveles *Suave* / *Atrevido*.

## Modos de juego

| Modo | Qué es | Puntos |
| --- | --- | --- |
| 🧠 **El Saber es Poder** | Trivial en directo: la pregunta sale en el portátil, se responde en el móvil y cuenta la velocidad. Con explicación de cada respuesta. | +600 por acierto + hasta +400 por velocidad |
| 👉 **¿Quién es más...?** | Votación secreta: «¿Quién es más probable que...?». Se revela el reparto de votos con avatares. | +120 al más votado, +80 si coincides con la mayoría |
| 🕵️ **¿Has sido tú?** | Confesiones anónimas: todos escriben una, se leen sin autor y hay que adivinar quién la escribió. | +150 si aciertas el autor, +100 si nadie te pilla |
| 💬 **Preguntas para conocerse** | Charla en voz alta: una pregunta por persona, dos vueltas, tres niveles (ligera, profunda, picante). Sin puntos y sin prisa. | — |
| 🎨 **Dibuja la foto** | Selfie con reto secreto y filtro; las fotos se reparten en círculo y cada uno dibuja encima de la de otra persona. El grupo vota. | +300 al dibujo más votado, +100 por participar |

Los puntos **se acumulan entre modos** (liga de la noche). La pantalla del anfitrión permite repetir modo o volver al lobby.

### Extras

- **Estudio de personaje**: avatar con emoji + fondo, o foto de cámara / archivo con filtros (bigote, gafas, corona, fiesta, caos, vintage, fuego) y emojis pegados que se arrastran, escalan y se quitan. Se puede editar también desde el lobby.
- **Fotos cuadradas** en modo selfie y **lienzo de dibujo** (colores, grosores, deshacer, limpiar) que exporta la foto intervenida.
- **Reacciones**: el móvil lanza emojis flotantes a la pantalla del anfitrión.
- **Reconexión**: si un móvil se bloquea o se cae la wifi, vuelve a su sitio con su nombre, avatar y puntos.
- **Límites sanos**: 16 jugadores por sala, 300 salas simultáneas, imágenes de avatar ≤ 600 KB y fotos/dibujos ≤ 2 MB.

## Cómo se juega

1. El anfitrión abre `/host` en el portátil (mejor a pantalla completa o conectado a la tele).
2. Aparece el **código de sala** y el **QR**. Los jugadores escanean el QR o entran en `/play` y escriben el código.
3. Cada uno elige nombre y avatar y pulsa «Entrar en la fiesta».
4. Cuando hay al menos 2 conectados, el anfitrión elige nivel de picante, rondas y modo, y pulsa **Empezar**.
5. Las preguntas, votaciones y resultados salen en la pantalla grande; se responde desde el móvil.

## Arrancarla (siempre con Tailscale)

Requisitos: **Node.js 20+** y **Tailscale** con Funnel habilitado. Se juega siempre por la URL HTTPS de Tailscale: es lo que permite usar la cámara del móvil y que entren desde cualquier red.

1. **Doble clic en `iniciar.cmd`** (Windows): arranca el servidor si no está corriendo, activa `tailscale funnel --bg 3000` y abre `/host` en la URL pública `https://<maquina>.<tailnet>.ts.net/host`.
2. En el móvil, escanea el QR de la pantalla y monta tu personaje. Listo.

A mano (equivalente):

```powershell
npm install
npm start                                              # servidor en el puerto 3000
& "C:\Program Files\Tailscale\tailscale.exe" funnel --bg 3000
& "C:\Program Files\Tailscale\tailscale.exe" funnel status   # muestra la URL pública
```

Abre `https://<maquina>.<tailnet>.ts.net/host` en el portátil: el QR apuntará ahí. Para apagar el acceso público: `tailscale funnel --https=443 off`.

- `npm run dev` reinicia solo al guardar cambios; `npm test` prueba los cinco modos en el puerto 3199.

Variables de entorno opcionales:

| Variable | Para qué |
| --- | --- |
| `PORT` | Puerto local (por defecto `3000`). |
| `PUBLIC_URL` | Fuerza la URL pública que se codifica en el QR (p. ej. `https://mi-sala.tailXXXX.ts.net`). Si no se define, se usa el origen desde el que el anfitrión abrió `/host`. |

## Cómo está montado

```
server.js               Express + Socket.IO: salas, roles, reconexión, QR y cableado de juegos
lib/
  content.js            Barajas: trivia, quién es más, confesiones, conocer, retos y textos de modos
  media.js              Almacén de imágenes en memoria con validación de tipo y tamaño
  util.js               Códigos, limpieza de texto, normalización
  games/                Un motor por modo (create/start/hostAction/playerAction/hostState/playerState)
public/
  index.html            Landing
  host.html             Pantalla del anfitrión (lobby + escenario)
  play.html             Móvil (entrada, editor de personaje, mando de juego)
  css/                  base, landing, host, play
  js/
    shared.js           Conexión, avatares, temporizador, confeti, reacciones, almacenamiento
    host.js             Render del lobby y de los cinco escenarios
    play.js             Render de las vistas del móvil y envío de acciones
    photo-lab.js        Cámara + filtros + emojis (canvas)
    draw-pad.js         Lienzo sobre foto (canvas)
test/smoke.mjs          Prueba de humo de servidor de los cinco modos
```

### Modelo de comunicación

- **Anfitrión** (`role: host`): recibe `host:state` con la sala completa y el estado del juego; envía `host:create`, `host:rejoin`, `host:settings`, `host:start`, `host:action` (`{type:'next'}`), `host:lobby`, `host:kick`, `host:close`.
- **Jugador** (`role: player`): recibe `player:state` con su vista (nunca ve lo que no le toca: el autor de una confesión solo se revela al votar; los demás no ven tu texto hasta que se lee); envía `lobby:join`, `lobby:update`, `game:action` y `reaction`.
- Las acciones de juego son genéricas: `saber` → `answer`; `quien` → `vote`; `sido` → `submit` / `guess`; `conocer` → `done`; `foto` → `photo` / `drawing` / `vote`.
- Los temporizadores viven en el servidor; el cliente solo pinta la cuenta atrás con `endsAt` y `serverNow`.
- Cada ronda avanza sola cuando todos los jugadores **conectados** han actuado o cuando vence el tiempo; el anfitrión puede forzar el avance con «Revelar ya» / «Siguiente».

### Privacidad y datos

- Todo es **en memoria**: avatares, fotos, dibujos, confesiones, puntos y salas se borran cuando el anfitrión cierra la sala o cuando queda vacía 2 horas. No hay base de datos ni usuarios.
- Las imágenes se referencian por URL corta `/m/<sala>/<id>` y se validan por tipo MIME, firma mágica y tamaño máximo. Solo se aceptan JPEG, PNG y WebP.
- El texto de usuarios se limpia (longitud máxima, caracteres de control fuera) y se escapa siempre al pintarlo.
- La sala del anfitrión se protege con una `hostKey` aleatoria guardada en su navegador; los jugadores se identifican con un id local del móvil.
- La cámara solo se activa cuando el jugador abre el editor de personaje (pestaña «Cámara») o la selfie; el permiso lo pide el navegador y se puede usar «Foto» o «Emoji» en su lugar.

## Contenido y tono

- Nivel **Suave**: preguntas ligeras, profundas y algún coqueteo sin perder las formas.
- Nivel **Atrevido**: añade coqueteo, confesiones y preguntas picantes. Es subido de tono pero nunca explícito ni irrespetuoso; está pensado para grupos de amigos y se puede desactivar en el lobby.
- «Preguntas para conocerse» en nivel Suave mezcla preguntas ligeras y profundas; en Atrevido añade las picantes.

## Ideas para seguir creciendo

- 👂 **Adivina la canción** (intro de 10 s en el portátil y responder en el móvil).
- 😵 **Imita o muere**: retos de mímica con el móvil grabando vídeo corto (requiere almacenamiento en disco y moderación).
- 🧩 **Historia encadenada**: cada móvil escribe una frase sin ver las anteriores.
- 🏆 **Liga persistente** entre sesiones (requiere base de datos ligera, p. ej. SQLite).
- 🎯 **Modo espectador** para quien no juega y solo quiere votar.
- 🔊 **Efectos de sonido y música** de espera/revelado generados o libres de derechos.

## Licencia

Proyecto personal para jugar con amigos. El contenido de las barajas es propio; si lo reutilizas, se agradece una mención.
