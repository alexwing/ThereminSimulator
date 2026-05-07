import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

const WASM_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

let landmarkerPromise = null;

export async function getHandLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const fileset = await FilesetResolver.forVisionTasks(WASM_BASE);
      return HandLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    })().catch((err) => {
      landmarkerPromise = null;
      throw err;
    });
  }
  return landmarkerPromise;
}

/**
 * Run a single inference. Returns `{ Left?: { landmarks }, Right?: { landmarks } }`
 * with handedness reported as it appears to the user (after the mirrored video).
 */
export function detectHands(landmarker, video, timestampMs) {
  if (!video || video.readyState < 2) return {};
  const result = landmarker.detectForVideo(video, timestampMs);
  const out = {};
  const lists = result.landmarks || [];
  const handed = result.handedness || [];
  for (let i = 0; i < lists.length; i++) {
    const category = handed[i]?.[0]?.categoryName;
    if (!category) continue;
    // The video is mirrored on screen, so MediaPipe's "Left" appears on the right side
    // of the camera feed and vice versa. We swap so "Right" = user's right hand on screen.
    const userHand = category === 'Left' ? 'Right' : 'Left';
    out[userHand] = { landmarks: lists[i] };
  }
  return out;
}
