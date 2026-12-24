import { ImageResponse } from 'next/og'

/* Shared 1200x630 Open Graph / Twitter card renderer.
   Kept dependency-free (no remote font fetches) so social crawlers always get
   a fast, deterministic PNG in dev, build and runtime. */

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const
export const OG_IMAGE_CONTENT_TYPE = 'image/png'

const SOFT_HAIRLINE = '1px solid rgba(245, 242, 235, 0.16)'
const CHIP_BORDER = '1px solid rgba(245, 242, 235, 0.14)'

export interface RenderOgImageOptions {
  eyebrow: string
  title: string
  highlight?: string
  subtitle: string
  chips?: readonly string[]
}

function dotGrid() {
  const rows = 4
  const cols = 7
  const dots = []
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      dots.push(
        <div
          key={`${row}-${col}`}
          style={{
            width: 7,
            height: 7,
            borderRadius: 7,
            marginRight: 14,
            marginBottom: 14,
            background: '#FF5A36',
            opacity: 0.18 + (row + col) * 0.035,
            display: 'flex',
          }}
        />,
      )
    }
  }
  return dots
}

export function renderOgImage({
  eyebrow,
  title,
  highlight,
  subtitle,
  chips = [],
}: RenderOgImageOptions) {
  const longestLine = Math.max(
    title.length,
    highlight ? highlight.length : 0,
  )
  const titleSize = longestLine > 34 ? 50 : longestLine > 24 ? 60 : 76

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          padding: '56px 68px 50px',
          backgroundImage:
            'linear-gradient(135deg, #19130F 0%, #0B0A09 48%, #1C0E09 100%)',
          color: '#F5F2EB',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Decorative halftone field, tucked into the right edge */}
        <div
          style={{
            position: 'absolute',
            right: 34,
            bottom: 116,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {dotGrid()}
        </div>

        {/* Top brand row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 13,
                background: '#FF5A36',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 16,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 14,
                  background: '#FFFFFF',
                  display: 'flex',
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: 32,
                fontWeight: 700,
                letterSpacing: -0.8,
                color: '#F5F2EB',
              }}
            >
              lastoption
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '10px 18px',
              borderRadius: 999,
              border: '1px solid rgba(245, 242, 235, 0.22)',
              fontSize: 18,
              letterSpacing: 2.2,
              color: '#D8D1C9',
            }}
          >
            {eyebrow}
          </div>
        </div>

        {/* Headline block */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            maxWidth: 900,
            marginTop: 8,
                    marginBottom: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: -2,
              color: '#F5F2EB',
            }}
          >
            <span>{title}</span>
            {highlight ? (
              <span style={{ color: '#FF5A36' }}>{highlight}</span>
            ) : null}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 22,
              maxWidth: 820,
              fontSize: 27,
              lineHeight: 1.38,
              color: '#C7BFB7',
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom chips + domain */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            borderTop: SOFT_HAIRLINE,
            paddingTop: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {chips.map((chip) => (
              <div
                key={chip}
                style={{
                  display: 'flex',
                  marginRight: 12,
                  padding: '8px 16px',
                  borderRadius: 999,
                  background: 'rgba(245, 242, 235, 0.07)',
                  border: CHIP_BORDER,
                  fontSize: 19,
                  color: '#EDE7E0',
                }}
              >
                {chip}
              </div>
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 20,
              letterSpacing: 0.5,
              color: '#A6A09A',
            }}
          >
            lastoption.in
          </div>
        </div>
      </div>
    ),
    { ...OG_IMAGE_SIZE },
  )
}
