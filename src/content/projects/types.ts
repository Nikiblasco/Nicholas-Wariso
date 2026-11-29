import type { Locale } from '@/i18n/routing';

/** A string written in both languages. */
export type Localized = Record<Locale, string>;

export type MediaItem =
  | {
      kind: 'image';
      /** Path under /public, e.g. /work/luxarna-hotel/home.jpg */
      src: string;
      alt: Localized;
      width: number;
      height: number;
      frame: 'browser' | 'phone';
    }
  | {
      kind: 'video';
      /** MP4 path under /public. Add a .webm next to it with the same name for smaller files. */
      src: string;
      poster?: string;
      alt: Localized;
      width: number;
      height: number;
      frame: 'browser' | 'phone';
    }
  | {
      /** Tasteful placeholder until real media is dropped into /public/work/[slug]/ */
      kind: 'placeholder';
      label: Localized;
      frame: 'browser' | 'phone';
    };

export type Project = {
  slug: string;
  name: string;
  category: Localized;
  year: string;
  /** Shows an "In development" badge on the work list and case study */
  status?: 'live' | 'in-development';
  role: Localized;
  stack: string[];
  /** Public live URL, if the project is public. */
  liveUrl?: string;
  /** Public GitHub repo for this project. Falls back to the GitHub profile. */
  repoUrl?: string;
  summary: Localized;
  problem: Localized[];
  built: Localized[];
  features: { title: Localized; body: Localized }[];
  /** Results use [METRIC] placeholders until real figures exist. Never invent numbers. */
  results: { value: string; label: Localized }[];
  media: MediaItem[];
  /** Shows the interactive revenue dashboard on the case study page */
  hasLiveDemo?: boolean;
  /** Shows the interactive Niki calculator demo on the case study page */
  calculatorDemo?: boolean;
  /** Short words drawn inside the hover preview frame */
  previewLines: string[];
};
