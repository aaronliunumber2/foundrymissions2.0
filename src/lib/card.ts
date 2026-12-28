// Shared by the server-rendered pages and the browser script for random missions.
export interface CardData {
  link: string;
  name: string;
  author: string;
  crypticId: string;
  faction: number;
  length: number;
  minLevel: number;
  video: boolean;
  part?: string;
  image?: { src: string; whole: boolean; focus?: string };
}

export const FACTIONS = ['Federation', 'Klingon'];
export const LENGTHS = ['Under 15 min', '15–30 min', '30 min – 1 hr', '1–2 hrs', 'Over 2 hrs'];
export const levelLabel = (level: number) => (level <= 1 ? 'Any level' : `Level ${level}+`);

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const EMBLEMS = [
  '<svg viewBox="0 0 100 130" aria-hidden="true"><path d="M50 2C66 40 84 86 94 126 78 104 64 92 50 92 36 92 18 106 6 128 14 84 32 38 50 2Z"/></svg>',
  '<svg viewBox="0 0 120 130" aria-hidden="true"><path d="M60 0C68 28 72 46 73 62 88 72 106 90 118 118 98 102 80 92 62 88 42 92 22 104 2 124 12 94 30 74 48 62 49 44 53 26 60 0Z"/></svg>',
];
export const emblem = (faction: number) => EMBLEMS[faction];
export const playIcon = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7 4l13 8-13 8z"/></svg>';

/** Fills its container; banners and posters are shown whole over a blurred copy. */
export function pictureHtml(image: CardData['image'], faction: number, label = ''): string {
  if (!image) return `<div class="cover">${emblem(faction)}${label ? `<span>${escapeHtml(label)}</span>` : ''}</div>`;
  const src = escapeHtml(image.src);
  const focus = image.focus ? ` style="object-position:${escapeHtml(image.focus)}"` : '';
  const blur = image.whole ? `<img class="blur" src="${src}" alt="" loading="lazy" decoding="async">` : '';
  return `${blur}<img class="art${image.whole ? ' whole' : ''}" src="${src}" alt="" loading="lazy" decoding="async"${focus}>`;
}

export function metaHtml(m: Pick<CardData, 'faction' | 'length' | 'minLevel' | 'video'>): string {
  const faction = FACTIONS[m.faction];
  return `<p class="meta"><img class="faction-icon" src="/icons/${faction.toLowerCase()}.png" alt="${faction}" width="20" height="20">` +
    `<span>${LENGTHS[m.length]}</span><span>${levelLabel(m.minLevel)}</span>${m.video ? `<span class="has-video">${playIcon}Video</span>` : ''}</p>`;
}

export function cardHtml(m: CardData, showAuthor = true): string {
  return `<a class="card f${m.faction}" href="/missions/${m.link}/"><div class="pic">${pictureHtml(m.image, m.faction, m.crypticId && `ST-${m.crypticId}`)}</div>` +
    `<i class="bar"></i><h3>${escapeHtml(m.name)}</h3>${showAuthor ? `<p class="author">${escapeHtml(m.author)}</p>` : ''}` +
    `${metaHtml(m)}${m.part ? `<p class="part">${escapeHtml(m.part)}</p>` : ''}</a>`;
}
