import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Nicholas Wariso-Elvis, web developer in Montréal';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Shared Open Graph image for every page in a locale. */
export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'hero' });
  const lines = t.raw('titleLines') as string[];

  // Faint chart line, echoing the living-data background
  const pts = Array.from({ length: 24 }, (_, i) => `${60 + i * 47},${470 - Math.sin(i * 0.55) * 40 - i * 4}`).join(' ');

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0a0a0b', color: '#ededE8', padding: 64, position: 'relative' }}>
        <svg width="1200" height="630" style={{ position: 'absolute', top: 0, left: 0 }}>
          <polyline points={pts} fill="none" stroke="#c6f36b" strokeOpacity="0.5" strokeWidth="2" />
        </svg>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#8a8a85', fontFamily: 'monospace' }}>
          <span>NICHOLAS WARISO-ELVIS</span>
          <span style={{ color: '#c6f36b' }}>MONTRÉAL · EN / FR</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 68, lineHeight: 1.02, letterSpacing: -2, fontFamily: 'serif' }}>
          {lines.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
        <div style={{ display: 'flex', fontSize: 22, color: '#8a8a85' }}>nicholaswariso.com</div>
      </div>
    ),
    size,
  );
}
