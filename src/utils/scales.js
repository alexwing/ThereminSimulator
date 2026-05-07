// Scale presets as semitone offsets within an octave (relative to root C).
const SCALE_INTERVALS = {
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  pentatonic: [0, 2, 4, 7, 9],
  blues: [0, 3, 5, 6, 7, 10],
  free: null, // no quantization
};

export const SCALE_OPTIONS = Object.keys(SCALE_INTERVALS);

const A4 = 440;
const A4_MIDI = 69;

export function freqToMidi(freq) {
  return 12 * Math.log2(freq / A4) + A4_MIDI;
}

export function midiToFreq(midi) {
  return A4 * Math.pow(2, (midi - A4_MIDI) / 12);
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function noteName(freq) {
  const midi = Math.round(freqToMidi(freq));
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

/**
 * Snap a frequency to the nearest pitch in the given scale (root C across all octaves).
 * Returns the input unchanged for `free` / unknown scales.
 */
export function quantizeToScale(freq, scale) {
  const intervals = SCALE_INTERVALS[scale];
  if (!intervals) return freq;
  const midi = freqToMidi(freq);
  const baseOct = Math.floor(midi / 12);

  let best = null;
  let bestDist = Infinity;
  for (const oct of [baseOct - 1, baseOct, baseOct + 1]) {
    for (const semi of intervals) {
      const candidate = oct * 12 + semi;
      const dist = Math.abs(candidate - midi);
      if (dist < bestDist) {
        bestDist = dist;
        best = candidate;
      }
    }
  }
  return midiToFreq(best);
}
