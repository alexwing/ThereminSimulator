# Theremin Simulator

Simulador de theremin en el navegador: detecta tus manos por webcam con
MediaPipe y genera sonido en tiempo real con Web Audio API.

- **Mano derecha** (en pantalla) → tono. Más arriba = más agudo.
- **Mano izquierda** (en pantalla) → volumen. Más arriba = más fuerte.
- Intercambio de manos opcional (tono ↔ volumen).
- Cuantización opcional a escalas (cromática, mayor, menor, pentatónica, blues, libre).
- 4 formas de onda con selector visual: senoidal, triángulo, sierra, cuadrada.
- Osciloscopio en tiempo real con `AnalyserNode`.
- Presets guardados en `localStorage`, con import/export JSON.
- Grabación con `MediaRecorder`: lista de clips, reproducción inline, descarga.
- Multi-idioma (ES/EN) con `react-i18next`.
- Modo inmersivo / pantalla completa.
- Estética retrofuturista (paleta neón cian/magenta, displays LCD, scanlines CRT).

## Stack

- **Vite + React 18**
- **`@mediapipe/tasks-vision`** — `HandLandmarker` (modo VIDEO, GPU delegate)
- **Web Audio API** — `OscillatorNode` → `GainNode` → `BiquadFilterNode` →
  `[ctx.destination, AnalyserNode, MediaStreamAudioDestinationNode]`
- **`i18next` + `react-i18next`** — traducciones en `src/i18n/locales/{en,es}.json`

## Cómo correr

Requiere Node.js 18+.

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`, pulsa **Iniciar Theremin** y concede acceso a la
cámara. El `AudioContext` se inicializa con ese mismo gesto del usuario.

Para producción:

```bash
npm run build
npm run preview
```

## Cómo se usa

1. **Iniciar Theremin** — concede acceso a la cámara.
2. Mueve la mano **derecha** arriba/abajo para cambiar el **tono**, y la
   **izquierda** arriba/abajo para el **volumen**. Las dos líneas punteadas en
   el canvas marcan la zona activa: mantén las manos dentro de ellas para usar
   todo el rango.
3. Usa el panel lateral (con pestañas iconográficas):
   - **Live** — displays LCD en directo (frecuencia, nota, volumen, manos).
   - **Wave** — osciloscopio CRT del audio generado.
   - **Controls** — sliders (rango de tono, zona activa, suavizado, curva de
     volumen), selector visual de forma de onda, escala, swap de manos y
     toggles de visualización (esqueleto, puntos, punto clave, caja, banda).
   - **Presets** — guardar/aplicar/renombrar/sobrescribir/eliminar e
     importar/exportar JSON.
   - **Recording** — grabar, lista de clips con play/descargar/eliminar.
4. Idioma (ES/EN) y modo inmersivo en la cabecera, a la izquierda del botón de
   iniciar.

## Notas técnicas

- `getUserMedia` requiere `https://` o `localhost`. Vite cubre `localhost`
  automáticamente; al desplegar, sirve por HTTPS.
- El modelo `hand_landmarker.task` se descarga del CDN de Google la primera
  vez. Para uso offline, copia el archivo a `public/` y ajusta `MODEL_URL` en
  `src/vision/handTracker.js`.
- El video se muestra en espejo (`scaleX(-1)`) y la lógica intercambia la
  `Handedness` de MediaPipe para que "derecha" sea tu mano derecha tal y como
  aparece en pantalla.
- El canvas adopta dinámicamente el `aspect-ratio` real del video al cargar
  los metadatos, evitando el recorte de `object-fit: cover` que desalineaba
  los landmarks con la imagen.
- La barra de volumen del HUD se calcula como **RMS del `AnalyserNode`** vía
  `requestAnimationFrame` y `ref` directo al DOM; refleja el sonido emitido
  (post-suavizado), no el target instantáneo.
- Persistencia: `theremin:settings`, `theremin:viz`, `theremin:presets`,
  `theremin:lang` en `localStorage`.

## Añadir un idioma

1. Crea `src/i18n/locales/<código>.json` copiando `en.json` como plantilla.
2. Regístralo en `src/i18n/index.js` (`resources`).
3. Añade su entrada en `LANGS` de `src/components/LanguageSwitcher.jsx`.

## Estructura

```
src/
├── App.jsx                       # composición, tabs, modo inmersivo
├── main.jsx
├── styles.css                    # tema retrofuturista (Orbitron + Share Tech Mono)
├── i18n/
│   ├── index.js                  # init i18next + persistencia de idioma
│   └── locales/
│       ├── en.json
│       └── es.json
├── audio/
│   └── thereminSynth.js          # Web Audio chain + analyser + recorder stream
├── vision/
│   └── handTracker.js            # init MediaPipe + inferencia por frame
├── hooks/
│   ├── useWebcam.js
│   ├── useHandTracking.js
│   ├── useAudioEngine.js
│   └── usePersistentState.js     # useState ↔ localStorage
├── components/
│   ├── WebcamView.jsx            # video + canvas overlay (skeleton/landmarks/bbox/banda)
│   ├── HUD.jsx                   # displays LCD + barra RMS
│   ├── ControlsPanel.jsx         # sliders, waveform picker, swap, viz
│   ├── PresetsPanel.jsx          # CRUD + import/export
│   ├── Recorder.jsx              # MediaRecorder, lista de clips
│   ├── Oscilloscope.jsx          # CRT view del AnalyserNode
│   ├── LanguageSwitcher.jsx      # globo + ES/EN
│   └── Icons.jsx                 # set SVG inline + WaveformIcon
└── utils/
    ├── mapping.js                # remapWithMargin + position→freq/gain + bbox
    └── scales.js                 # cuantización + nombres de notas
```

## TODO

### Hechas

- [x] Guardar la configuración en `localStorage`.
- [x] Sección de presets / favoritos.
- [x] Gestionar presets (crear, editar, eliminar).
- [x] Exportar/importar presets (JSON).
- [x] Opciones de visualización de las manos (esqueleto, puntos, punto clave,
      caja, banda activa).
- [x] Zona activa para que el rango de control llegue al 100% sin tocar los
      bordes del frame.
- [x] HUD sin desbordes y sin scroll global de la app.
- [x] Lista de grabaciones con borrado individual y total.
- [x] Alineación cámara/canvas (aspect-ratio dinámico desde `videoWidth/Height`).
- [x] Intercambio de manos tono/volumen.
- [x] Iconos SVG para todas las acciones.
- [x] Estética retrofuturista (Orbitron, neón, scanlines, displays LCD).
- [x] Selector visual de formas de onda (4 ondas con miniaturas SVG).
- [x] Osciloscopio en tiempo real (`AnalyserNode`).
- [x] Cambio de idioma ES/EN con `react-i18next`.
- [x] Iconos universales en las pestañas (Live/Wave/Controls/Presets/Recording).
- [x] Modo inmersivo / pantalla completa.
- [x] Barra de volumen estable (lectura RMS del analyser, sin lag).

### Ideas futuras

- [ ] Modo "freeze" para mantener un tono fijo y modular sólo volumen.
- [ ] Vibrato/portamento configurables.
- [ ] LFO opcional sobre frecuencia o filtro.
- [ ] Polifonía con múltiples osciladores detuneados.
- [ ] Exportar la grabación también como `.wav` (offline render).
- [ ] PWA / instalable y modelo de MediaPipe servido localmente.
