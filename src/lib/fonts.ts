import { Instrument_Serif, Inter, JetBrains_Mono } from 'next/font/google';

// Only the 'latin' subset: it already covers French (é, è, à, ç, œ, « »).
// Fewer font files = faster first paint on mobile.

export const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display-face',
  display: 'swap',
});

export const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans-face',
  display: 'swap',
});

export const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono-face',
  display: 'swap',
  // Small labels only: not worth competing with the headline font for bandwidth
  preload: false,
});
