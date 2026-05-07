# Theremin Simulator

Simulador de theremin en el navegador: detecta tus manos por webcam con
MediaPipe y genera sonido en tiempo real con Web Audio API.

- **Mano derecha** (en pantalla) → tono. Más arriba = más agudo.
- **Mano izquierda** (en pantalla) → volumen. Más arriba = más fuerte.
- Sliders para rango de frecuencias, suavizado, sensibilidad y forma de onda.
- Cuantización opcional a escalas (cromática, mayor, menor, pentatónica, blues).
- Grabación con `MediaRecorder`, reproducción inline y descarga `.webm`.

## Stack

- Vite + React
- `@mediapipe/tasks-vision` (HandLandmarker)
- Web Audio API nativa (oscilador + filtro lowpass + ganancia)

## Cómo correr

Requiere Node.js 18+.

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`, pulsa **Iniciar Theremin** y concede acceso a la
cámara. El AudioContext se inicializa con ese mismo gesto del usuario.

Para producción:

```bash
npm run build
npm run preview
```

## Notas

- `getUserMedia` requiere `https://` o `localhost`. El servidor de Vite cubre
  `localhost` automáticamente; si despliegas, asegúrate de servir por HTTPS.
- El modelo `hand_landmarker.task` se descarga desde el CDN de Google la
  primera vez. Para uso offline, copia el archivo a `public/` y ajusta
  `MODEL_URL` en `src/vision/handTracker.js`.
- El video se muestra en espejo y la lógica intercambia la `Handedness` de
  MediaPipe para que "derecha" sea tu mano derecha tal y como aparece en pantalla.

## Estructura

```
src/
├── App.jsx                  # composición y estado global
├── main.jsx
├── styles.css
├── audio/thereminSynth.js   # cadena Web Audio + recording stream
├── vision/handTracker.js    # init MediaPipe + inferencia por frame
├── hooks/
│   ├── useWebcam.js
│   ├── useHandTracking.js
│   └── useAudioEngine.js
├── components/
│   ├── WebcamView.jsx       # video + canvas overlay
│   ├── ControlsPanel.jsx
│   ├── HUD.jsx
│   └── Recorder.jsx
└── utils/
    ├── mapping.js
    └── scales.js
```



## TODO

- [x] Poder guardar la configuracion de controles en localStorage
- [x] Tener una seccion favoritos donde guardar presets de controles
- [x] Poder gestionar los presets (crear, editar, eliminar)
- [x] Poder exportar/importar presets (ej. JSON)
- [x] Algunas opciones de visualizacion de las manos en el canvas (ej. mostrar solo puntos clave, mostrar caja delimitadora, etc.)
- [x] Las manos no se ajustan al 100% del rango de control, sino que se quedan en un rango mas pequeño. como con una escala menor a nivel general desde el centro

- [x] La visualizacion de los tonos/nota/volumen se desbordan en alto cuando son muy altos, se podria ajustar para que se mantengan dentro del canvas
- [x] La parte de grabacion deberia poder eliminar grabaciones anteriores. Aparte se desborda por abajo cada grabacion, intentar conseguir que no genere scroll la aplicacion, sin superar el alto de la imagen de captura.

- [ ] Las manos siguen sin corresponderse a la pantalla de visualizacion, analizar que puede estar pasando, si es un tema de la camara o del canvas, o de la logica de deteccion de manos.
- [ ] Poder intercambiar las manos para controlar tono/volumen segun preferencia del usuario
- [ ] Añadir iconos para las acciones de grabar, reproducir, eliminar, etc.
- [ ] Darle un aspecto más atractivo a la interfaz, algo estilo synthesizer retrofuturista.
- [ ] Añadir mas formas de onda (sawtooth, square, etc.) y mostrarlas con iconos o miniaturas para que el usuario pueda elegir visualmente.
- [ ] Añadir un modo de visualizacion de las ondas sonoras generadas, para que el usuario pueda ver en tiempo real como se forman las ondas a partir de sus movimientos.
- [ ] Añadir cambio de indioma (español/inglés) para la interfaz y los controles. Situar el selector de idioma en un lugar visible, como la esquina superior derecha, a la izquierda del botón de iniciar theremin.
- [ ] Usar para la traducción un sistema de internacionalización (i18n) como react-i18next, para facilitar la gestión de los textos en diferentes idiomas y permitir añadir más idiomas en el futuro sin complicaciones.
- [ ] Sustituir los textos de los controles por iconos universales en las pestañas En Vivo, Onda, Grabación, etc., para que la interfaz sea más visual y atractiva. Asegurarse de que los iconos sean intuitivos y representen claramente su función para evitar confusiones.
- [ ] Añadir un modo pantalla completa para la visualización del theremin, ocultando los controles y mostrando solo el video y el canvas, para una experiencia más inmersiva. Permitir al usuario alternar entre el modo completo y el modo con controles según su preferencia.