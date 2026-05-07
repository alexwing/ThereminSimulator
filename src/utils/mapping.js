import { quantizeToScale } from './scales.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * Stretch the central [margin, 1-margin] band of `y` to cover the full [0,1] output.
 * Lets users hit the full pitch/volume range without touching the edges of the frame.
 */
export function remapWithMargin(y, margin) {
  const m = Math.min(0.45, Math.max(0, margin || 0));
  if (m === 0) return clamp01(y);
  const span = 1 - 2 * m;
  return clamp01((y - m) / span);
}

/**
 * Map a normalized vertical position [0,1] (0 = top of frame) to a frequency
 * on a logarithmic scale. Higher = higher pitch.
 */
export function positionToFrequency(yNorm, fMin, fMax, scale, margin = 0) {
  const y = remapWithMargin(yNorm, margin);
  const t = 1 - y;
  const freq = fMin * Math.pow(fMax / fMin, t);
  return quantizeToScale(freq, scale);
}

/**
 * Map a normalized vertical position [0,1] (0 = top of frame) to a gain in [0,1].
 * Higher hand on screen = louder.
 */
export function positionToGain(yNorm, { invert = false, curve = 1.4, margin = 0 } = {}) {
  const y = remapWithMargin(yNorm, margin);
  const linear = invert ? y : 1 - y;
  return Math.pow(linear, curve);
}

export function controlPoint(hand, index = 8) {
  return hand?.landmarks?.[index] || null;
}

/** Axis-aligned bounding box in normalized coords from a hand's landmarks. */
export function handBoundingBox(hand) {
  const lm = hand?.landmarks;
  if (!lm || !lm.length) return null;
  let minX = 1, minY = 1, maxX = 0, maxY = 0;
  for (const p of lm) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}
