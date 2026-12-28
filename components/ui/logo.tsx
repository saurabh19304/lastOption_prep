import { cn } from '@/lib/utils'

type LogoVariant = 'tile' | 'auto' | 'mark-on-dark' | 'mark-on-light'

/**
 * Inline brand mark. The source SVGs in `/public/logos` are auto-traced
 * (~175 KB each) and turn into a flat coral square at 28 px, so the app tile
 * is redrawn here as a crisp, tiny vector that matches the original artwork
 * (coral tile, clock ticks, white fanned hands).
 */
const LOGO_SRC: Record<Exclude<LogoVariant, 'tile' | 'auto'>, string> = {
  'mark-on-dark': '/logos/circle-coral-on-dark.png',
  'mark-on-light': '/logos/circle-dark-on-light.png',
}

const round = (value: number) => Math.round(value * 1000) / 1000

const TICKS = Array.from({ length: 12 }, (_, index) => {
  const angle = ((index * 30 - 90) * Math.PI) / 180
  const inner = 12.7
  const outer = 15
  return {
    // Rounded so server (Node) and browser trig produce identical markup.
    x1: round(20 + Math.cos(angle) * inner),
    y1: round(20 + Math.sin(angle) * inner),
    x2: round(20 + Math.cos(angle) * outer),
    y2: round(20 + Math.sin(angle) * outer),
    light: index === 0 || index === 1 || index === 9 || index === 10 || index === 11,
  }
})

const HANDS = [
  { x2: 20, y2: 7.6 },
  { x2: 30.4, y2: 9.6 },
  { x2: 32.2, y2: 12.8 },
  { x2: 33.2, y2: 15.8 },
  { x2: 33.6, y2: 18.4 },
  { x2: 33.8, y2: 20 },
]

export interface LogoProps {
  variant?: LogoVariant
  width?: number
  height?: number
  className?: string
  alt?: string
}

export function Logo({
  variant = 'tile',
  width = 32,
  height = 32,
  className,
  alt = 'lastoption logo',
}: LogoProps) {
  if (variant === 'tile') {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 40 40"
        fill="none"
        role="img"
        aria-label={alt}
        className={cn('shrink-0 select-none', className)}
      >
        <rect width="40" height="40" rx="9.5" fill="#FF5757" />
        <g strokeLinecap="round" strokeWidth="1.25">
          {TICKS.map((tick, index) => (
            <line
              key={index}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke={tick.light ? '#FFFFFF' : '#231A16'}
            />
          ))}
        </g>
        <g stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round">
          {HANDS.map((hand, index) => (
            <line
              key={index}
              x1="20"
              y1="20"
              x2={hand.x2}
              y2={hand.y2}
              strokeWidth={index === 0 ? 2 : 1.5}
            />
          ))}
        </g>
      </svg>
    )
  }

  if (variant === 'auto') {
    return (
      <span
        style={{ width, height }}
        className={cn(
          'relative inline-flex shrink-0 overflow-hidden rounded-full select-none',
          className,
        )}
      >
        <img
          src={LOGO_SRC['mark-on-dark']}
          alt={alt}
          width={width}
          height={height}
          draggable={false}
          className="lo-logo-dark h-full w-full scale-[1.06] object-cover"
        />
        <img
          src={LOGO_SRC['mark-on-light']}
          alt={alt}
          width={width}
          height={height}
          draggable={false}
          className="lo-logo-light h-full w-full scale-[1.06] object-cover"
        />
      </span>
    )
  }

  return (
    <img
      src={LOGO_SRC[variant]}
      alt={alt}
      width={width}
      height={height}
      draggable={false}
      className={cn('shrink-0 select-none object-contain', className)}
    />
  )
}
