import {
  Bricolage_Grotesque,
  Instrument_Serif,
  Geist,
  JetBrains_Mono,
  Newsreader,
} from 'next/font/google'

/* Display — Bricolage Grotesque (headlines)
   Variable font: no `weight` so a single file covers 200–800. */
export const fontDisplay = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

/* Editorial — Instrument Serif (accents, pull quotes)
   Not a variable font, so the weight must be explicit. */
export const fontEditorial = Instrument_Serif({
  subsets: ['latin'],
  variable: '--font-editorial',
  display: 'swap',
  weight: '400',
  style: ['normal', 'italic'],
})

/* UI — Geist (body copy + default headings) */
export const fontUi = Geist({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
})

/* Mono — JetBrains Mono (subject codes, numbers, kickers)
   Variable font: single file covers the 400–600 range we use. */
export const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

/* Reading — Newsreader (long-form editorial prose on About & Legal pages)
   Variable font: single file covers the reading weights we use. */
export const fontReading = Newsreader({
  subsets: ['latin'],
  variable: '--font-reading',
  display: 'swap',
})

/* Applied on <html> so the CSS variables are available everywhere. */
export const fontVariables = [
  fontDisplay.variable,
  fontEditorial.variable,
  fontUi.variable,
  fontMono.variable,
  fontReading.variable,
].join(' ')
