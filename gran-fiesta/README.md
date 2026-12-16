# Gran Fiesta · 70 casillas de caos

## Modos
- **¡Pillado!** (3-12): todos a la vez desde el móvil (o pasando la pantalla): «¿quién de vosotros?» con comodines,
  frases, selfis, garabatos sobre fotos ajenas, sabotaje al líder, ronda final en cadena y galería descargable.
- **Tablero de 70 casillas** (2-12).

Personalización: personaje con foto, filtros y deformaciones; intensidad, duración y preguntas propias.

## Jugar
- **Un solo dispositivo:** doble clic en `index.html`. Sin instalar nada.
- **Con móviles (misma sala, cualquier red):** doble clic en `jugar.cmd` (Node 20+ y Tailscale con Funnel).
  La pantalla principal se abre sola; los móviles entran en la URL `https://….ts.net` de la consola.
  La cámara se usa en la pantalla principal.

## Archivos
- `index.html`: todo el juego. Secciones numeradas: contenido, estado, sonido, efectos, tablero, turnos,
  temporizador, pruebas, estudio de foto, pintado, eventos, móviles.
- `server.js`: relé de la sala única, sin dependencias. La pantalla principal manda; los móviles solo piden acciones.
- `jugar.cmd`: arranque en Windows.

## Añadir cartas
En `DECKS`, una línea por carta. Formatos: tabú `palabra|p1,p2,p3,p4`, cine `pregunta|respuesta`, dilema `opción A|opción B`.

## Reglas
Gana quien llegue antes a la casilla 70. Los movimientos extra (premios y castigos) no activan la casilla de destino.

## Antes de venderlo
- Funnel sirve para jugar con amigos, no como alojamiento comercial: hace falta un hosting con HTTPS y salas por cliente.
- Revisar nombre/marca y las referencias a películas y series con alguien que sepa de propiedad intelectual.
- Redactar aviso de privacidad (las fotos no se envían ni se guardan) y marcar edad recomendada.
- Probar con un grupo real para ajustar tiempos y premios, y ampliar los mazos.
