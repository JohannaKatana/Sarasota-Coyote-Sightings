const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export function PawLogo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <ellipse cx="12" cy="16" rx="4.6" ry="3.9" />
      <ellipse cx="5.6" cy="10.4" rx="1.9" ry="2.4" />
      <ellipse cx="9.4" cy="6.3" rx="1.9" ry="2.5" />
      <ellipse cx="14.6" cy="6.3" rx="1.9" ry="2.5" />
      <ellipse cx="18.4" cy="10.4" rx="1.9" ry="2.4" />
    </svg>
  );
}

export const ArrowRight = (p) => (
  <svg {...base} width={18} height={18} strokeWidth={2.2} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const ArrowLeft = (p) => (
  <svg {...base} width={20} height={20} {...p}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
export const MapPin = (p) => (
  <svg {...base} {...p}>
    <path d="M12 21s7-7.5 7-12a7 7 0 0 0-14 0c0 4.5 7 12 7 12z" />
    <circle cx="12" cy="9" r="2.5" />
  </svg>
);
export const Calendar = (p) => (
  <svg {...base} {...p}>
    <path d="M4 5h16v15H4zM4 10h16M9 3v4M15 3v4" />
  </svg>
);
export const Home = (p) => (
  <svg {...base} {...p}>
    <path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6" />
  </svg>
);
export const Clock = (p) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
export const Camera = (p) => (
  <svg {...base} width={30} height={30} strokeWidth={1.8} {...p}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);
export const Crosshair = (p) => (
  <svg {...base} width={18} height={18} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  </svg>
);
export const Share = (p) => (
  <svg {...base} width={20} height={20} {...p}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </svg>
);
export const Menu = (p) => (
  <svg {...base} width={26} height={26} {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const Close = (p) => (
  <svg {...base} width={26} height={26} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const ImageIcon = (p) => (
  <svg {...base} width={28} height={28} strokeWidth={1.6} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <circle cx="9" cy="10" r="2" />
    <path d="M21 16l-5-5-9 8" />
  </svg>
);
