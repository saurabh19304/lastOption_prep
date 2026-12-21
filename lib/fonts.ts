import {
  Bricolage_Grotesque,
  Instrument_Serif,
  Geist,
  Newsreader,
  JetBrains_Mono,
} from 'next/font/google'

export const fontDisplay = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['500', '600', '700', '800'],
})

export const fontEditorial = Instrument_Serif({
  subsets: ['latin'],
  variable: '--font-editorial',
  display: 'swap',
  weight: '400',
  style: ['normal', 'italic'],
})

export const fontUi = Geist({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
})

export const fontReading = Newsreader({
  subsets: ['latin'],
  variable: '--font-reading',
  display: 'swap',
  style: ['normal', 'italic'],
})

export const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500', '600'],
})

export const fontVariables = [
  fontDisplay.variable,
  fontEditorial.variable,
  fontUi.variable,
  fontReading.variable,
  fontMono.variable,
].join(' ')