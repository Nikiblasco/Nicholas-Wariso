import Image from 'next/image';
import type { MediaItem } from '@/content/projects/types';
import { l } from '@/content/projects';
import { DeviceFrame } from './DeviceFrame';
import { InViewVideo } from './InViewVideo';
import { PreviewArt } from './PreviewArt';

export function Media({ item, slug, previewLines, locale, url, priority = false }: { item: MediaItem; slug: string; previewLines: string[]; locale: string; url?: string; priority?: boolean }) {
  return (
    <figure>
      <DeviceFrame frame={item.frame} url={url}>
        {item.kind === 'image' && (
          <Image
            src={item.src}
            alt={l(item.alt, locale)}
            fill
            priority={priority}
            sizes={item.frame === 'phone' ? '300px' : '(min-width: 1024px) 66vw, 100vw'}
            className="object-cover object-top"
          />
        )}
        {item.kind === 'video' && <InViewVideo src={item.src} poster={item.poster} label={l(item.alt, locale)} />}
        {item.kind === 'placeholder' && (
          <div className="absolute inset-0">
            <PreviewArt slug={`${slug}-${l(item.label, 'en')}`} lines={previewLines} frame={item.frame} />
          </div>
        )}
      </DeviceFrame>
      <figcaption className="label-mono mt-3 text-faint">
        {item.kind === 'placeholder' ? l(item.label, locale) : l(item.alt, locale)}
      </figcaption>
    </figure>
  );
}
