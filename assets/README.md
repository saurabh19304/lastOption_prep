# Last Option Assets

This directory holds shared brand assets used by both the **main frontend** and **admin dashboard**.

```
assets/
├── wordmarks/   # LastOption wordmark SVGs
├── logos/       # Logo variants (SVG)
└── icons/       # UI icon assets (future)
```

## Wordmarks

| File | Usage |
|------|-------|
| `LastOption dark.svg` | Dark background wordmark (primary) |
| `italic-script.svg` | Italic script variant for editorial use |
| `stacked.svg` | Stacked wordmark layout |
| `v5-poppins.svg` | Poppins wordmark (alternate) |
| `v6-playfair-black.svg` | Playfair Black wordmark (premium headlines) |

## Logos

| File | Usage |
|------|-------|
| `1.svg` | Primary lastoption logo |
| `app-tile-coral.svg` | App tile — coral |
| `app-tile-dark.svg` | App tile — dark |
| `circle-coral-on-dark.svg` | Circle mark — coral on dark bg |
| `circle-dark-on-light.svg` | Circle mark — dark on light bg |
| `cobalt-blue.svg` | Cobalt blue variant |
| `coral-solid.svg` | Solid coral variant |
| `dark-charcoal.svg` | Dark charcoal variant |
| `deep-navy.svg` | Deep navy variant |
| `dot-grid-dark.svg` | Dot grid pattern — dark |
| `dot-grid-light.svg` | Dot grid pattern — light |
| `forest-green.svg` | Forest green variant |
| `light-original.svg` | Light original variant |
| `plum-pink.svg` | Plum pink variant |
| `pure-black.svg` | Pure black variant |
| `soft-peach.svg` | Soft peach variant |
| `sunshine-yellow.svg` | Sunshine yellow variant |

## Usage

For Next.js `next/image`, place assets in `public/` at build time. During development, import SVGs directly:

```tsx
import Logo from '@/assets/logos/1.svg'
import Wordmark from '@/assets/wordmarks/v6-playfair-black.svg'
```

Both `lastOption_frontend` and `lastOption_admin` reference this `assets/` directory for consistent branding.