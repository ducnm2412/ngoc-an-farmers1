import type { ReactNode, SVGProps } from 'react'
import type { OccasionId } from '@/types'

type P = SVGProps<SVGSVGElement>

const base = (p: P) => ({
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...p,
})

export const IconCart = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 4h2l2.2 10.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6" />
    <circle cx="9.5" cy="19.5" r="1.3" />
    <circle cx="17" cy="19.5" r="1.3" />
  </svg>
)

export const IconSearch = (p: P) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
)

export const IconPhone = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 4h3.2l1.6 4-2 1.3a10.5 10.5 0 0 0 4.9 4.9l1.3-2 4 1.6V17a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
)

export const IconArrowRight = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const IconChevronDown = (p: P) => (
  <svg {...base(p)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
)

export const IconChevronLeft = (p: P) => (
  <svg {...base(p)}>
    <path d="m15 6-6 6 6 6" />
  </svg>
)

export const IconChevronRight = (p: P) => (
  <svg {...base(p)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export const IconMenu = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
)

export const IconClose = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const IconPin = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

export const IconClock = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)

export const IconPlus = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const IconMinus = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12h14" />
  </svg>
)

export const IconTrash = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h16M9 7V4.8A.8.8 0 0 1 9.8 4h4.4a.8.8 0 0 1 .8.8V7M6.5 7l.9 12a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5l.9-12" />
  </svg>
)

export const IconCheck = (p: P) => (
  <svg {...base(p)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

export const IconLeaf = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" />
    <path d="M5 19 13 11" />
  </svg>
)

export const IconHeart = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" />
  </svg>
)

export const IconHome = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1v-7.5Z" />
  </svg>
)

export const IconCalendar = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
)

export const IconCard = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 6h16v12H4z" />
    <path d="m4 6 8 6 8-6" />
  </svg>
)

export const IconShield = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

/* ───── Mạng xã hội (fill) ───── */
export const IconZalo = (p: P) => (
  <svg viewBox="0 0 48 48" width={24} height={24} aria-hidden {...p}>
    <path
      fill="currentColor"
      d="M24 4C12.4 4 3 12.2 3 22.3c0 5.8 3.1 11 7.9 14.3-.3 2.3-1.4 4.8-3.3 6.5 3.9.2 7.6-1.2 10.2-3.1 2 .5 4 .7 6.2.7 11.6 0 21-8.2 21-18.4S35.6 4 24 4Z"
    />
    <text
      x="24"
      y="27.5"
      textAnchor="middle"
      fontSize="11.5"
      fontWeight="800"
      fontFamily="Arial, sans-serif"
      style={{ fill: 'var(--zalo-text, #fff)' }}
    >
      Zalo
    </text>
  </svg>
)

export const IconFacebook = (p: P) => (
  <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden {...p}>
    <path
      fill="currentColor"
      d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"
    />
  </svg>
)

export const IconTiktok = (p: P) => (
  <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden {...p}>
    <path
      fill="currentColor"
      d="M16.6 3h-3v12.2a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V9.5a5.8 5.8 0 1 0 4.9 5.7V9a7 7 0 0 0 4 1.3V7.2A4 4 0 0 1 16.6 3Z"
    />
  </svg>
)

/* ───── Icon dịp lễ ───── */
const occasionPaths: Record<OccasionId, ReactNode> = {
  'sinh-nhat': (
    <>
      <path d="M4 20h16M5 20v-6.5a1.5 1.5 0 0 1 1.5-1.5h11a1.5 1.5 0 0 1 1.5 1.5V20" />
      <path d="M5 15.5c1.2 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0M12 12V9M12 6.5c.8-.9.8-1.8 0-2.5-.8.7-.8 1.6 0 2.5Z" />
    </>
  ),
  'chuc-mung': (
    <>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
      <circle cx="12" cy="12" r="2.2" />
    </>
  ),
  // Bao lì xì
  tet: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <path d="M6 7.5c2 1.6 4 2.4 6 2.4s4-.8 6-2.4" />
      <circle cx="12" cy="12.5" r="1.8" />
    </>
  ),
  'cung-le': (
    <>
      <path d="M8 21h8M9 21l.8-5h4.4l.8 5M7 16h10" />
      <path d="M10 13V6M12 13V4M14 13V6" />
    </>
  ),
  'dam-gio': (
    <>
      <path d="M12 20c-4.5 0-7-2.6-7-5.5 2 0 4 .8 5 2-1-3.5 0-7 2-9.5 2 2.5 3 6 2 9.5 1-1.2 3-2 5-2 0 2.9-2.5 5.5-7 5.5Z" />
    </>
  ),
  '20-11': (
    <>
      <path d="M4 6.5C6.5 5 9.5 5 12 6.5V19c-2.5-1.5-5.5-1.5-8 0V6.5ZM20 6.5C17.5 5 14.5 5 12 6.5V19c2.5-1.5 5.5-1.5 8 0V6.5Z" />
    </>
  ),
  '8-3': (
    <>
      <path d="M12 21v-7M12 14c-3.5 0-5-2.5-5-5.5 1.8 0 3.5.7 5 2 1.5-1.3 3.2-2 5-2 0 3-1.5 5.5-5 5.5Z" />
      <path d="M12 10.5C11 8 11 5.5 12 3c1 2.5 1 5 0 7.5ZM9 18c-1.5 0-3-.8-3.5-2.2M15 18c1.5 0 3-.8 3.5-2.2" />
    </>
  ),
  '14-2': (
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" />
  ),
  'tot-nghiep': (
    <>
      <path d="m2.5 9 9.5-4.5L21.5 9 12 13.5 2.5 9Z" />
      <path d="M6.5 11v4.5c1.5 1.4 3.4 2 5.5 2s4-.6 5.5-2V11M21.5 9v5" />
    </>
  ),
  'khai-giang': (
    <>
      <path d="M7 8V6.5A2.5 2.5 0 0 1 9.5 4h5A2.5 2.5 0 0 1 17 6.5V8" />
      <rect x="5" y="8" width="14" height="12" rx="3" />
      <path d="M9 13h6M5 13h1.5M17.5 13H19" />
    </>
  ),
}

export const OccasionIcon = ({ id, ...p }: P & { id: OccasionId }) => (
  <svg {...base(p)}>{occasionPaths[id]}</svg>
)
