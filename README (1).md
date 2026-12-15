# Ruleta de la Posada ADMIRA 2026

Ruleta navideña para la posada de ADMIRA con dos modos: **rifa de regalos** (en dos secciones, con
video para cada ganador) e **intercambio de regalos**. Incluye música de fondo, nieve y animaciones.
Está hecha con HTML, CSS y JavaScript puros: no tiene dependencias ni necesita compilarse. Funciona
sin internet y se adapta a proyector, laptop, tablet y celular.

> Estado: **versión 2.2** (2026-12-14). Está publicada en GitHub Pages, en la cuenta `bmendez-admin`.

## Estructura

```text
ruleta-posada/
├── index.html              Estructura: bienvenida, ruleta, panel y tarjeta del ganador
├── styles.css              Estilos, animaciones y adaptación a cada pantalla
├── script.js               Lógica de la ruleta, video, sonido, nieve y guardado
├── musica.mp3              Canción de fondo (la pone el equipo)
├── README.md               Este documento
├── DICCIONARIO_FUNCIONES.md  Referencia de cada función
└── assets/
    ├── logo-admira.png     Logo oficial horizontal
    ├── montserrat.woff2    Fuente Montserrat (variable, de 100 a 900)
    ├── OFL-montserrat.txt  Licencia libre de la fuente
    └── videos/             Un .mp4 por participante de la rifa (los pone el equipo)
```

## Cómo usarla

1. Copia la canción a la carpeta raíz con el nombre exacto `musica.mp3`.
2. Copia los videos a `assets/videos/` con los nombres de la tabla de abajo.
3. Abre `index.html` con doble clic, o entra a la URL de GitHub Pages.
4. Presiona **Comenzar** (o Enter o Espacio). Los navegadores exigen un toque antes de reproducir
   audio; a partir de ahí la música suena en loop todo el tiempo.
5. Presiona `F` para poner pantalla completa en el proyector.
6. Antes del evento, borra las pruebas con **Reiniciar sección** (en cada sección de la rifa) y
   **Reiniciar intercambio**.

| Tecla                | Acción                                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Espacio              | Girar; en intercambio sin nadie elegido abre la tarjeta de quién regala; con la tarjeta del ganador abierta, la cierra |
| Enter / Esc          | Cerrar la tarjeta del ganador (Esc también cierra la de quién regala)                                                  |
| M                    | Silenciar o reanudar la música y el video                                                                              |
| F                    | Pantalla completa                                                                                                      |
| Flechas (en Sección) | Cambiar entre General y Nuevos ingresos                                                                                |

En celular y tablet todo funciona con toques y los atajos no se muestran. Safari en iPhone no
permite pantalla completa en páginas web.

## Modos

### Rifa

La rifa tiene dos secciones. Se cambia entre ellas con el selector **Sección** del panel:

| Sección                 | Participantes                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **General** (11)        | Paola Mendez, Bryan Mendez, Carlos Carrillo, Aldair Espinoza, Dafne Mazatan, Mariana Gutiérrez, Diana Barajas, Alethia Moreno, Vicky González, Victor Contreras, Lorenza Méndez |
| **Nuevos ingresos** (2) | Dariana Flores, Jennifer Jimenez                                                                                                                                                |

- Ricardo Méndez no participa en la rifa por ser el dueño. Sí participa en el intercambio.
- Cada sección tiene su propia ruleta, lista de ganadores, contador y botón de reinicio. Las
  secciones no se mezclan.
- Al detenerse la ruleta aparece la tarjeta del ganador con su video, nevada intensa y campanitas.
- El ganador se oculta de la ruleta y aparece en la lista del panel. El botón **Regresar** lo
  devuelve a la ruleta.
- Los regalos son sorpresa: la ruleta solo maneja nombres.

### Intercambio

- Participan los 14: los 13 de la rifa más Ricardo Méndez.
- Primero se elige **quién regala**, y esa persona no aparece en la ruleta.

**Panel lateral**

- **Turno actual:** muestra a quién le toca regalar, o "Nadie elegido". Tiene dos botones:
  - **Elegir** abre la tarjeta grande.
  - **Al azar** recorre los nombres en el turno actual y deja seleccionada a una persona al azar
    entre quienes aún no regalan. No gira sola, para dar tiempo de anunciarla.
- **Registro:** cada intercambio en su renglón, con quien regala arriba y "→ quien recibe" abajo. El
  más reciente va arriba, resaltado en dorado unos segundos, y el número conserva el orden real. Cada
  renglón tiene **Deshacer**.
- **Reiniciar intercambio** queda abajo, siempre dentro del panel.

**Tarjeta grande de quién regala**

- Se abre con **Girar** (o Espacio) cuando no hay nadie elegido, o con **Elegir**.
- Muestra solo a quienes faltan, en letra grande: 3 columnas en TV, 2 en celular y 4 en celular
  horizontal.
- Su botón **Girar** cierra la tarjeta y gira de inmediato. También trae **Al azar**.
- Se cierra con Esc, con la X o con un clic fuera.

**Además**

- Cuando solo falta una persona por regalar, se selecciona sola.
- Al detenerse la ruleta se muestra "X le regala a Y" con un regalo que se abre. Esta tarjeta no
  lleva video.
- La ruleta previene que la última persona por regalar quede solo consigo misma: obliga al
  penúltimo giro a caer en el nombre que evita el bloqueo.

## Video del ganador

- **Qué video:** uno por persona, solo en la rifa (ambas secciones).
- **Precarga:** el ganador se decide al empezar el giro, así que su video se empieza a cargar en ese
  momento. Los 7.5 s del giro le dan tiempo para estar listo al abrir la tarjeta.
- **Reproducción:** arranca sola un instante después de abrir la tarjeta, suena una vez y se queda
  en el último cuadro. "Continuar" lo detiene y libera la memoria.
- **Música:** mientras suena el video, la canción baja a volumen bajo (`videoDuckVolume`) y regresa
  sola al terminar o al cerrar la tarjeta.
- **Silencio:** el botón de silencio (o la tecla M) también silencia el video.
- **Sin video:** si a alguien le falta su archivo, o el archivo falla, la tarjeta sale como antes:
  con el regalo animado y el nombre, sin errores.
- **Bloqueo de reproducción:** si el navegador bloquea el arranque automático, aparecen los
  controles del video para darle play a mano.
- **Forma del video:** horizontal o vertical. El espacio se ajusta a la proporción real de cada
  video, con un alto máximo para que el nombre y el botón siempre queden visibles.

**Formato recomendado:** `.mp4` con video H.264 y audio AAC (el formato que exporta cualquier
celular o editor). Lo ideal es que dure menos de 30 segundos y pese pocos MB, para que cargue bien
aunque el internet del lugar sea lento.

**Nombres de archivo** (en minúsculas, sin acentos y con guiones; se generan solos a partir del
nombre):

| Sección         | Persona           | Archivo en `assets/videos/` |
| --------------- | ----------------- | --------------------------- |
| General         | Paola Mendez      | `paola-mendez.mp4`          |
| General         | Bryan Mendez      | `bryan-mendez.mp4`          |
| General         | Carlos Carrillo   | `carlos-carrillo.mp4`       |
| General         | Aldair Espinoza   | `aldair-espinoza.mp4`       |
| General         | Dafne Mazatan     | `dafne-mazatan.mp4`         |
| General         | Mariana Gutiérrez | `mariana-gutierrez.mp4`     |
| General         | Diana Barajas     | `diana-barajas.mp4`         |
| General         | Alethia Moreno    | `alethia-moreno.mp4`        |
| General         | Vicky González    | `vicky-gonzalez.mp4`        |
| General         | Victor Contreras  | `victor-contreras.mp4`      |
| General         | Lorenza Méndez    | `lorenza-mendez.mp4`        |
| Nuevos ingresos | Dariana Flores    | `dariana-flores.mp4`        |
| Nuevos ingresos | Jennifer Jimenez  | `jennifer-jimenez.mp4`      |

## Configuración

Todo lo ajustable está al inicio de `script.js`:

| Dato                    | Valor actual              | Qué controla                                             |
| ----------------------- | ------------------------- | -------------------------------------------------------- |
| `EXCHANGE_PARTICIPANTS` | 14 nombres                | Lista del intercambio                                    |
| `RAFFLE_GROUPS`         | General (11), Nuevos (2)  | Secciones de la rifa: etiqueta y nombres de cada una     |
| `spinMs`                | 7500                      | Duración del giro en milisegundos (igual en todo equipo) |
| `minTurns`              | 6                         | Vueltas mínimas (se suman de 0 a 2 al azar)              |
| `musicVolume`           | 0.7                       | Volumen de la canción (de 0 a 1)                         |
| `musicFadeInMs`         | 1500                      | Tiempo de subida del volumen al comenzar                 |
| `tickVolume`            | 0.08                      | Clic de cada nombre que pasa (0 lo apaga)                |
| `chimeVolume`           | 0.22                      | Campanitas del ganador                                   |
| `segmentColors`         | 4 colores                 | Olive-700, Cream, Denim y rojo vino                      |
| `lights`                | 28                        | Luces alrededor de la ruleta                             |
| `videoFolder`           | `assets/videos/`          | Carpeta de los videos                                    |
| `videoExtension`        | `.mp4`                    | Extensión de los videos                                  |
| `videoDuckVolume`       | 0.12                      | Volumen de la canción mientras suena un video            |
| `videoDuckMs`           | 600                       | Tiempo para bajar y subir la canción                     |
| `videoStartDelayMs`     | 450                       | Pausa entre abrir la tarjeta y arrancar el video         |
| `storageKey`            | `posada-admira-ruleta-v2` | Nombre del guardado en el navegador                      |

**Para agregar una sección nueva a la rifa** basta con sumar una entrada a `RAFFLE_GROUPS` con su
etiqueta y nombres. El selector, el guardado y el contador se adaptan solos. El selector está
pensado para dos secciones: con tres o más hay que revisar su acomodo en celular.

## Guardado

En `localStorage` del navegador se guardan los ganadores de cada sección, las parejas del
intercambio, el modo activo, la sección activa y el silencio. Sobreviven a una recarga, pero solo
existen en ese navegador y ese dispositivo.

La versión 2 usa una llave nueva (`v2`), así que arranca limpia: los datos de la versión 1 se
ignoran. Si se cambian las listas, al cargar se descartan los nombres que ya no existan y las
parejas inválidas.

## Diseño

- Fondo oscuro (de `#12171A` a `#1A2125`) con un brillo Olive sutil y nieve ligera permanente.
- Paleta ADMIRA con toques navideños: Olive `#689840` / `#4F7330`, Cream `#F0EFE9`, Denim
  `#343E44`, dorado Beach `#FBB040` y rojo vino `#9B2F45`.
- El modo activo (Rifa o Intercambio) se marca en Olive y la sección activa de la rifa en dorado, para
  distinguir los dos niveles de un vistazo.
- La sección activa también aparece en el texto bajo la ruleta, para que en la TV quede claro qué se
  sortea.
- Montserrat se carga desde la carpeta del proyecto, sin depender de Google Fonts.
- Si el sistema tiene activado "reducir movimiento", se acortan las animaciones decorativas, pero el
  giro mantiene su duración.

| Pantalla                             | Distribución                                      |
| ------------------------------------ | ------------------------------------------------- |
| Proyector, laptop, tablet horizontal | Ruleta a la izquierda, panel a la derecha         |
| Tablet y celular vertical (< 900 px) | Ruleta arriba (82 % del ancho), panel abajo       |
| Celular horizontal (alto ≤ 520 px)   | Dos columnas compactas; video y tarjeta más bajos |

## Pruebas realizadas (Chromium, 2026-12-14)

**Rifa**

- La sección General muestra 11 nombres, sin Ricardo, Dariana ni Jennifer. Nuevos ingresos muestra
  solo Dariana Flores y Jennifer Jimenez.
- Los ganadores de cada sección no se mezclan.
- Regresar, Reiniciar sección y el cambio de sección con clic y con flechas funcionan, conservando
  el foco del teclado.
- El nombre de la tarjeta coincide con el que marca el puntero.

**Video**

- Con videos de prueba horizontales y verticales con audio, el video ya estaba cargado al abrir la
  tarjeta.
- Arranca solo y la música baja de 0.7 a 0.12. Al terminar, el video se queda en el último cuadro y
  la música regresa a 0.7.
- Al silenciar se silencian música y video. Al reactivar, la música vuelve a volumen bajo mientras
  el video sigue.
- Esc y Continuar detienen el video y liberan la memoria.
- Sin archivo (prueba con Carlos Carrillo) la tarjeta sale con el regalo y sin errores.
- El intercambio nunca muestra video.

**Intercambio**

- Los 14 participan y Dariana aparece como "Dariana Flores".
- 2,000 intercambios simulados: 0 bloqueos y 0 autorregalos.
- Intercambio completo desde la interfaz, eligiendo con Girar, con Elegir y con Al azar.
  - El registro muestra el más reciente arriba con su número real, resaltado solo una vez (no
    vuelve a resaltarse al recargar).
  - Deshacer funciona en cualquier renglón.
- **Turno actual:**
  - Cambia en vivo durante el azar.
  - Muestra a la persona elegida, o "Intercambio completo" al terminar.
  - Al abrir Elegir con alguien ya elegido, la tarjeta enfoca a esa persona.
- **Tarjeta grande:** su botón Girar y la tecla Espacio giran de inmediato. Esc la cierra, salvo
  mientras corre el azar.
- **Al azar** siempre cae en alguien pendiente. En 13,000 sorteos el reparto fue parejo: entre 943
  y 1,032 por persona.
- La última persona se selecciona sola, también cuando al deshacer una pareja queda un solo
  pendiente.
- **Responsive:** "Reiniciar intercambio" queda dentro del panel y el registro hace scroll interno
  en 320, 360, 390, 430, 768, 844 (horizontal), 1024, 1366×657, 1366×768, 1920×910 y 1920×1080 px.
  Las alturas de 657 y 910 son las reales con la barra del navegador.

**Guardado:** sección activa, ganadores por sección y parejas sobreviven a la recarga.

**Responsive**

- En 320, 360, 390, 430, 768, 844 (horizontal), 1024, 1024×1366, 1366×768 y 1920 px no hay scroll
  horizontal y el selector no se corta.
- La tarjeta con video horizontal y vertical cabe completa con el botón visible.
- Ningún error en consola.

## Checklist para el día de la posada

1. Subir los videos a `assets/videos/` con los nombres exactos y hacer push.
2. Abrir la página en la laptop que se va a proyectar y probar un video completo con sonido por las
   bocinas o la TV del lugar.
3. Reiniciar ambas secciones de la rifa y el intercambio después de las pruebas.
4. **Respaldo sin internet:** llevar la carpeta completa en la laptop. Abriendo `index.html` desde la
   carpeta todo funciona igual, videos incluidos.
5. Poner pantalla completa con `F` y subir el volumen de la laptop.

## Licencias

Montserrat se distribuye bajo la SIL Open Font License (`assets/OFL-montserrat.txt`). La canción y
los videos los pone el equipo, y sus derechos de uso corren por su cuenta.
