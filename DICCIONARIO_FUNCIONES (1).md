# Diccionario de funciones · Ruleta de la Posada ADMIRA

Referencia acumulativa de las funciones del proyecto. Versión 2.2 (2026-12-14).

Todo el código está en `script.js`, así que la ubicación de cada función es ese archivo. En
`index.html` y `styles.css` no hay funciones.

---

## Frontend

### Datos y configuración

| Nombre                  | Ubicación   | Propósito                                                                             | Justificación                                                                                                                                                                 |
| ----------------------- | ----------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EXCHANGE_PARTICIPANTS` | `script.js` | Lista de los 14 participantes del intercambio                                         | La rifa y el intercambio tienen ahora listas distintas (Ricardo solo intercambia). Está congelada con `Object.freeze` para que nada la altere en ejecución                    |
| `RAFFLE_GROUPS`         | `script.js` | Secciones de la rifa (General y Nuevos ingresos) con etiqueta y nombres               | Una sola fuente de verdad para las secciones: el selector, el guardado y los contadores se generan a partir de ella, así que agregar una sección no requiere tocar más código |
| `RAFFLE_GROUP_IDS`      | `script.js` | Identificadores de las secciones en orden                                             | Evita repetir `Object.keys` en cada render y define el orden del selector y de la navegación con flechas                                                                      |
| `CONFIG`                | `script.js` | Valores ajustables: tiempos, volúmenes, colores, carpeta de videos, llave de guardado | Concentra todo lo configurable al inicio del archivo para cambiarlo sin buscar dentro de la lógica                                                                            |
| `emptyWinners`          | `script.js` | Crea un objeto con una lista vacía de ganadores por sección                           | Garantiza que siempre exista la lista de cada sección, al iniciar, al fallar la lectura del guardado o al agregar secciones                                                   |

### Azar

| Nombre       | Ubicación   | Propósito                          | Justificación                                                                                         |
| ------------ | ----------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `randomInt`  | `script.js` | Entero al azar entre 0 y `max - 1` | Usa `crypto.getRandomValues`, que es más justo que `Math.random` para un sorteo con premios           |
| `randomUnit` | `script.js` | Número al azar entre 0 y 1         | Variar el punto exacto donde se detiene la ruleta dentro del nombre ganador y la posición de la nieve |

### Guardado y validación

| Nombre             | Ubicación   | Propósito                                                                                            | Justificación                                                                                                            |
| ------------------ | ----------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `uniqueValidNames` | `script.js` | Filtra una lista guardada: deja solo nombres permitidos y sin repetir                                | Ahora recibe la lista permitida de cada sección, para que un ganador nunca termine en la sección equivocada              |
| `sanitizePairs`    | `script.js` | Valida las parejas guardadas del intercambio (participantes válidos, sin autorregalos ni duplicados) | Protege la ruleta de datos alterados o de versiones anteriores de la lista                                               |
| `loadState`        | `script.js` | Lee el avance guardado: ganadores por sección, parejas, modo, sección activa y silencio              | Permite recargar la página sin perder el sorteo. Valida cada campo y, si algo falla, arranca limpio en lugar de romperse |
| `saveState`        | `script.js` | Guarda el avance en `localStorage`                                                                   | Está envuelto en `try/catch` porque algunos navegadores bloquean el almacenamiento (modo privado, archivos locales)      |

### Lógica de la rifa y el intercambio

| Nombre              | Ubicación   | Propósito                                                                   | Justificación                                                                                                    |
| ------------------- | ----------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `raffleGroup`       | `script.js` | Devuelve la sección activa de la rifa (etiqueta y nombres)                  | Acceso corto y legible a la sección activa desde la interfaz                                                     |
| `raffleWinners`     | `script.js` | Devuelve los ganadores de una sección (por defecto, la activa)              | Centraliza la lectura por sección; el selector la usa para mostrar el contador de las dos                        |
| `rifaPool`          | `script.js` | Participantes de una sección que aún no ganan                               | Define qué nombres muestra la ruleta en la rifa                                                                  |
| `pendingGivers`     | `script.js` | Participantes del intercambio que aún no regalan                            | Alimenta la lista "¿Quién regala ahora?"                                                                         |
| `pendingReceivers`  | `script.js` | Participantes del intercambio que aún no reciben                            | Base para saber quién puede salir en la ruleta                                                                   |
| `eligibleReceivers` | `script.js` | Receptores válidos para quien regala, con la regla anti-bloqueo             | Evita que la última persona solo pueda regalarse a sí misma. Validado con 2,000 simulaciones sin fallos          |
| `currentEntries`    | `script.js` | Nombres que debe mostrar la ruleta según el modo, la sección y quién regala | Un solo punto decide el contenido de la ruleta, para que el dibujo y el sorteo nunca se desincronicen            |
| `isBusy`            | `script.js` | Indica si hay un giro, una tarjeta de ganador o un sorteo al azar en curso  | Una sola condición de "ocupado" para bloquear acciones que romperían la animación en curso                       |
| `canSpin`           | `script.js` | Indica si se puede girar                                                    | Bloquea el giro antes de Comenzar, durante otro giro o sorteo, con una tarjeta abierta o sin nombres disponibles |
| `canOpenPicker`     | `script.js` | Indica si se puede abrir la tarjeta de quién regala                         | La abren el botón Elegir (aunque ya haya alguien elegido, para cambiarlo) y Girar cuando no hay nadie elegido    |

### Dibujo de la ruleta

| Nombre              | Ubicación   | Propósito                                                      | Justificación                                                                                                    |
| ------------------- | ----------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `segmentColor`      | `script.js` | Color de cada rebanada                                         | Alterna la paleta y evita que la primera y la última rebanada queden del mismo color                             |
| `fitText`           | `script.js` | Recorta un nombre con "…" si no cabe                           | Último recurso para que ningún texto se salga de su rebanada                                                     |
| `drawWheel`         | `script.js` | Dibuja la ruleta en canvas a la resolución real de la pantalla | Se ve nítida en proyector y celular. El tamaño de letra se calcula con el nombre más largo para que todos quepan |
| `applyRotation`     | `script.js` | Aplica el ángulo actual a la ruleta                            | Girar con `transform` usa la tarjeta gráfica y no obliga a redibujar el canvas en cada cuadro                    |
| `indexUnderPointer` | `script.js` | Calcula qué nombre está bajo el puntero según el ángulo        | Garantiza que el ganador anunciado sea exactamente el que marca el puntero                                       |
| `refreshWheel`      | `script.js` | Recalcula los nombres y redibuja la ruleta                     | Agrupa los tres pasos que siempre van juntos                                                                     |
| `buildLights`       | `script.js` | Crea las luces alrededor del aro                               | Se generan por código para poder ajustar la cantidad desde `CONFIG.lights`                                       |

### Interfaz y panel

| Nombre                   | Ubicación   | Propósito                                                                                                                                              | Justificación                                                                                                                                                                      |
| ------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setHint`                | `script.js` | Escribe el texto de ayuda bajo la ruleta                                                                                                               | Un solo lugar para el mensaje que se anuncia a lectores de pantalla (`aria-live`)                                                                                                  |
| `escapeHtml`             | `script.js` | Convierte texto en HTML seguro                                                                                                                         | Los nombres se insertan en mensajes con formato; escaparlos evita inyección de HTML                                                                                                |
| `updateHint`             | `script.js` | Arma el texto de ayuda según el modo, la sección y el avance                                                                                           | En la rifa antepone la sección activa ("General" o "Nuevos ingresos") para que en la TV quede claro qué se sortea                                                                  |
| `updateControls`         | `script.js` | Habilita o deshabilita botones según el estado                                                                                                         | Evita cambiar de modo, de sección o reiniciar a media animación                                                                                                                    |
| `buildRaffleGroups`      | `script.js` | Crea una sola vez los botones del selector de sección                                                                                                  | Crearlos una vez y solo actualizarlos conserva el foco del teclado al cambiar de sección                                                                                           |
| `renderRaffleGroups`     | `script.js` | Actualiza el selector: opción marcada, contador por sección y etiqueta accesible                                                                       | Sigue el patrón de grupo de radio: solo la opción activa es enfocable con Tab y el lector de pantalla anuncia el avance de cada sección                                            |
| `renderRifaPanel`        | `script.js` | Dibuja el contador, el selector y la lista de ganadores de la sección activa                                                                           | Cada sección muestra solo sus propios ganadores con su botón Regresar                                                                                                              |
| `buildPickerOptions`     | `script.js` | Crea una sola vez los 14 botones de la tarjeta grande                                                                                                  | Crearlos una vez y solo actualizarlos conserva el foco del teclado                                                                                                                 |
| `renderGiverSelection`   | `script.js` | Actualiza el turno actual del panel y la selección de la tarjeta grande                                                                                | Mantiene sincronizadas las dos vistas; durante el azar el turno actual cambia en vivo. Quien ya regaló se oculta de la tarjeta                                                     |
| `renderIntercambioPanel` | `script.js` | Actualiza contador, turno actual y registro (el más reciente arriba, con su número real y resaltado una sola vez); selecciona sola a la última persona | El registro es la referencia de quién le regaló a quién durante la posada. Los renglones se construyen con nodos del DOM, con texto oculto "le regala a" para lectores de pantalla |
| `render`                 | `script.js` | Refresca toda la interfaz                                                                                                                              | Punto único de actualización después de cualquier cambio de estado                                                                                                                 |
| `swapWheel`              | `script.js` | Cambia el contenido de la ruleta con una transición corta                                                                                              | Suaviza los cambios de modo, de sección o de quién regala. Guarda la transición pendiente para que un giro inmediato la termine antes de empezar                                   |
| `setMode`                | `script.js` | Cambia entre Rifa e Intercambio                                                                                                                        | Guarda la preferencia para que sobreviva a una recarga                                                                                                                             |
| `setRaffleGroup`         | `script.js` | Cambia la sección activa de la rifa                                                                                                                    | Valida la sección, guarda, actualiza el selector al instante y, en celular, sube la vista a la ruleta                                                                              |
| `handleRaffleGroupKeys`  | `script.js` | Cambia de sección con las flechas del teclado                                                                                                          | Comportamiento esperado de un grupo de radio accesible; mueve el foco junto con la selección                                                                                       |
| `revealWheelIfHidden`    | `script.js` | Hace scroll hasta la ruleta si no está a la vista                                                                                                      | En celular el panel queda debajo; tras elegir sección o quién regala, la ruleta queda lista para girar                                                                             |
| `setGiver`               | `script.js` | Fija a quien regala                                                                                                                                    | La usan la tarjeta grande y el sorteo al azar; ignora a quien ya regaló                                                                                                            |
| `pickRandomGiver`        | `script.js` | Sortea quién regala entre los pendientes, con una animación que recorre los nombres                                                                    | La persona sorteada se decide al inicio con azar criptográfico; la animación es solo visual, con un clic por nombre y frenado progresivo                                           |
| `finishRandomGiver`      | `script.js` | Fija a la persona sorteada, toca las campanitas y lleva el foco al botón Girar                                                                         | No gira sola, para dar tiempo de anunciarla; con Espacio o Enter se gira enseguida. Con "reducir movimiento" o un solo pendiente se omite la animación                             |
| `openPicker`             | `script.js` | Abre la tarjeta grande de quién regala                                                                                                                 | Pensada para el proyector: todos ven los nombres en grande. Enfoca a la persona ya elegida o, si no hay, a la primera                                                              |
| `closePicker`            | `script.js` | Cierra la tarjeta grande                                                                                                                               | No se cierra a media animación del azar; devuelve el foco al botón Girar                                                                                                           |
| `spinFromPicker`         | `script.js` | Cierra la tarjeta grande y gira de inmediato                                                                                                           | Evita un paso extra; en celular sube la vista a la ruleta antes de girar                                                                                                           |
| `restoreWinner`          | `script.js` | Regresa a un ganador a la ruleta de su sección                                                                                                         | Corrige errores sin perder el resto del sorteo; solo afecta a la sección activa                                                                                                    |
| `undoPair`               | `script.js` | Deshace una pareja del intercambio                                                                                                                     | Corrige errores sin reiniciar todo el intercambio                                                                                                                                  |
| `resetMode`              | `script.js` | Reinicia la sección activa de la rifa o el intercambio, previa confirmación                                                                            | El reinicio por sección evita borrar por error los ganadores de la otra                                                                                                            |

### Audio

| Nombre             | Ubicación   | Propósito                                                  | Justificación                                                                                                                   |
| ------------------ | ----------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `getAudioContext`  | `script.js` | Crea o reanuda el contexto de Web Audio                    | Se crea tras un toque del usuario, como exigen los navegadores                                                                  |
| `playTick`         | `script.js` | Clic corto cada vez que pasa un nombre                     | Se genera por código: no necesita archivos y responde sin retraso                                                               |
| `playChime`        | `script.js` | Campanitas al anunciar al ganador                          | Mismo motivo; refuerza el momento del anuncio                                                                                   |
| `fadeMusic`        | `script.js` | Lleva el volumen de la canción a un valor de forma gradual | Evita saltos bruscos al comenzar y al bajar o subir por un video; el volumen se limita entre 0 y 1                              |
| `musicTarget`      | `script.js` | Volumen que debe tener la canción en este momento          | Si hay un video sonando devuelve el volumen bajo; así, al reactivar el sonido a media reproducción, la canción no tapa el video |
| `startMusic`       | `script.js` | Arranca la canción en loop                                 | Respeta el silencio y la ausencia del archivo; no reinicia la canción si ya suena                                               |
| `setMusicDucking`  | `script.js` | Baja o sube la canción mientras suena un video             | Se activa con los eventos `play` y `pause` del video, que cubren arranque, final, cierre y pausa manual                         |
| `markMusicMissing` | `script.js` | Avisa en el botón de silencio que falta `musica.mp3`       | La ruleta sigue funcionando en silencio sin mostrar errores al público                                                          |
| `setMuted`         | `script.js` | Silencia o reactiva la música y el video del ganador       | Un solo control para todo el sonido; se guarda entre recargas                                                                   |

### Video del ganador

| Nombre               | Ubicación   | Propósito                                                                                                | Justificación                                                                                                                               |
| -------------------- | ----------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `videoFileFor`       | `script.js` | Convierte un nombre en la ruta de su video (`Mariana Gutiérrez` → `assets/videos/mariana-gutierrez.mp4`) | Quita acentos, espacios y mayúsculas para que los nombres de archivo funcionen igual en Windows y en GitHub Pages, que distingue mayúsculas |
| `prepareWinnerVideo` | `script.js` | Crea el video del ganador y empieza a cargarlo al iniciar el giro                                        | Aprovecha los 7.5 s del giro para precargar. Registra la proporción del video (`--video-ratio`) y los eventos de error y de reproducción    |
| `attachWinnerVideo`  | `script.js` | Coloca el video precargado dentro de la tarjeta del ganador                                              | Se inserta el mismo elemento ya cargado, no una copia, para no perder lo descargado al reiniciar la animación de la tarjeta                 |
| `showWinnerVideo`    | `script.js` | Muestra el espacio del video y programa su arranque                                                      | Solo se muestra cuando se conoce el tamaño del video: así nunca aparece una caja negra vacía                                                |
| `playWinnerVideo`    | `script.js` | Reproduce el video                                                                                       | Si el navegador bloquea el arranque automático, muestra los controles para darle play a mano en lugar de fallar en silencio                 |
| `hideWinnerVideo`    | `script.js` | Oculta el espacio del video y regresa a la tarjeta con regalo                                            | Archivo faltante o con error: la tarjeta queda como antes y la música vuelve a su volumen                                                   |
| `discardWinnerVideo` | `script.js` | Detiene y libera el video                                                                                | Al cerrar la tarjeta o empezar otro giro, quita la fuente y vacía el elemento para no acumular memoria durante toda la posada               |

### Giro y tarjeta del ganador

| Nombre         | Ubicación   | Propósito                                                 | Justificación                                                                                                                                                                                    |
| -------------- | ----------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `easeOut`      | `script.js` | Curva de frenado del giro                                 | Frenado progresivo que genera suspenso al final                                                                                                                                                  |
| `flashPointer` | `script.js` | Destello del puntero al pasar cada nombre                 | Refuerzo visual sincronizado con el clic                                                                                                                                                         |
| `spin`         | `script.js` | Elige al ganador, calcula el ángulo final y anima el giro | En intercambio sin nadie elegido, abre la tarjeta de quién regala. Si hay una transición pendiente, la termina antes para girar con la lista correcta. En la rifa, dispara la precarga del video |
| `finishSpin`   | `script.js` | Registra el resultado y abre la tarjeta                   | En la rifa guarda al ganador en su sección y coloca su video; en el intercambio guarda la pareja y la marca para resaltarla en el registro al cerrar la tarjeta                                  |
| `openReveal`   | `script.js` | Muestra la tarjeta del ganador o de la pareja             | Reinicia las animaciones clonando la tarjeta y siempre parte sin video, para que el intercambio nunca herede uno                                                                                 |
| `closeReveal`  | `script.js` | Cierra la tarjeta                                         | Libera el video, regresa la música a su volumen y devuelve el foco al botón Girar                                                                                                                |

### Ambientación, arranque y eventos

| Nombre             | Ubicación   | Propósito                                                                                | Justificación                                                                                         |
| ------------------ | ----------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `startShow`        | `script.js` | Pantalla de bienvenida: arranca la música y habilita la ruleta                           | Los navegadores exigen un toque antes del audio; ese toque también habilita el arranque de los videos |
| `toggleFullscreen` | `script.js` | Entra o sale de pantalla completa                                                        | Pensado para el proyector; falla en silencio donde no se permite (iPhone)                             |
| `createSnow`       | `script.js` | Crea una nevada en canvas con densidad, velocidad, tamaño y opacidad                     | La misma función genera la nieve ligera de fondo y la nevada intensa del ganador                      |
| `bindEvents`       | `script.js` | Conecta botones, selectores, tarjeta de quién regala, atajos de teclado y redimensionado | Todos los eventos en un solo lugar; Espacio y Esc actúan según la tarjeta que esté abierta            |
| `init`             | `script.js` | Arranque: lee el guardado y construye luces, selectores, eventos y vista                 | Define el orden de arranque en un solo lugar                                                          |

---

## Backend

Este proyecto no tiene backend: todo corre en el navegador y el avance se guarda en `localStorage`.
