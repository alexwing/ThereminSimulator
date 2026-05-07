/**
 * Lightweight inline SVG icon set. All icons are 24x24 viewBox and inherit
 * `currentColor` so they pick up the surrounding text color.
 */

const Svg = ({ children, size = 18, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...rest}
  >
    {children}
  </svg>
);

export const IconRecord = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="6" fill="currentColor" stroke="none" /></Svg>
);

export const IconStop = (p) => (
  <Svg {...p}><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" /></Svg>
);

export const IconPlay = (p) => (
  <Svg {...p}><polygon points="6,4 20,12 6,20" fill="currentColor" stroke="none" /></Svg>
);

export const IconPause = (p) => (
  <Svg {...p}>
    <rect x="6" y="5" width="4" height="14" fill="currentColor" stroke="none" />
    <rect x="14" y="5" width="4" height="14" fill="currentColor" stroke="none" />
  </Svg>
);

export const IconDownload = (p) => (
  <Svg {...p}>
    <path d="M12 4v12" />
    <path d="M7 11l5 5 5-5" />
    <path d="M5 20h14" />
  </Svg>
);

export const IconUpload = (p) => (
  <Svg {...p}>
    <path d="M12 20V8" />
    <path d="M7 13l5-5 5 5" />
    <path d="M5 4h14" />
  </Svg>
);

export const IconTrash = (p) => (
  <Svg {...p}>
    <path d="M4 7h16" />
    <path d="M9 7V4h6v3" />
    <path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" />
    <path d="M10 11v7" />
    <path d="M14 11v7" />
  </Svg>
);

export const IconEdit = (p) => (
  <Svg {...p}>
    <path d="M4 20h4l10-10-4-4L4 16v4z" />
    <path d="M14 6l4 4" />
  </Svg>
);

export const IconRefresh = (p) => (
  <Svg {...p}>
    <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
    <path d="M3 21v-5h5" />
  </Svg>
);

export const IconPlus = (p) => (
  <Svg {...p}><path d="M12 5v14" /><path d="M5 12h14" /></Svg>
);

export const IconClose = (p) => (
  <Svg {...p}><path d="M6 6l12 12" /><path d="M18 6L6 18" /></Svg>
);

export const IconSwap = (p) => (
  <Svg {...p}>
    <path d="M7 7h13" /><path d="M16 3l4 4-4 4" />
    <path d="M17 17H4" /><path d="M8 21l-4-4 4-4" />
  </Svg>
);

export const IconHand = (p) => (
  <Svg {...p}>
    <path d="M9 11V5a2 2 0 0 1 4 0v6" />
    <path d="M13 11V4a2 2 0 0 1 4 0v9" />
    <path d="M17 13V7a2 2 0 0 1 4 0v9a6 6 0 0 1-6 6H10a4 4 0 0 1-3.5-2L3 14a2 2 0 0 1 3-3l3 4" />
  </Svg>
);

export const IconWave = (p) => (
  <Svg {...p}>
    <path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0" />
  </Svg>
);

export const IconActivity = (p) => (
  <Svg {...p}>
    <path d="M3 12h4l3-9 4 18 3-9h4" />
  </Svg>
);

export const IconSliders = (p) => (
  <Svg {...p}>
    <path d="M4 6h10" /><path d="M18 6h2" /><circle cx="16" cy="6" r="2" fill="currentColor" stroke="none" />
    <path d="M4 12h4" /><path d="M12 12h8" /><circle cx="10" cy="12" r="2" fill="currentColor" stroke="none" />
    <path d="M4 18h12" /><path d="M20 18h0" /><circle cx="18" cy="18" r="2" fill="currentColor" stroke="none" />
  </Svg>
);

export const IconBookmark = (p) => (
  <Svg {...p}>
    <path d="M6 4h12v17l-6-4-6 4z" />
  </Svg>
);

export const IconMaximize = (p) => (
  <Svg {...p}>
    <path d="M4 9V4h5" />
    <path d="M20 9V4h-5" />
    <path d="M4 15v5h5" />
    <path d="M20 15v5h-5" />
  </Svg>
);

export const IconMinimize = (p) => (
  <Svg {...p}>
    <path d="M9 4v5H4" />
    <path d="M15 4v5h5" />
    <path d="M9 20v-5H4" />
    <path d="M15 20v-5h5" />
  </Svg>
);

export const IconGlobe = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a14 14 0 0 1 0 18" />
    <path d="M12 3a14 14 0 0 0 0 18" />
  </Svg>
);

/** Waveform thumbnail (sine / triangle / sawtooth / square). */
export function WaveformIcon({ type, size = 36 }) {
  const w = 60;
  const h = 24;
  let d = '';
  switch (type) {
    case 'sine':
      d = 'M0 12 C 7.5 -4, 22.5 28, 30 12 C 37.5 -4, 52.5 28, 60 12';
      break;
    case 'triangle':
      d = 'M0 22 L15 2 L30 22 L45 2 L60 22';
      break;
    case 'sawtooth':
      d = 'M0 22 L20 2 L20 22 L40 2 L40 22 L60 2';
      break;
    case 'square':
      d = 'M0 22 L0 2 L15 2 L15 22 L30 22 L30 2 L45 2 L45 22 L60 22 L60 2';
      break;
    default:
      d = 'M0 12 L60 12';
  }
  return (
    <svg
      width={size * (w / h)}
      height={size}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}
