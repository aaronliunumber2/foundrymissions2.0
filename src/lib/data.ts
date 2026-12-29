import missionsJson from '../data/missions.json';
import imagesJson from '../data/images.json';
import seriesJson from '../data/series.json';
import topImagesJson from '../data/top-images.json';
import creditsJson from '../data/credits.json';
import playableJson from '../data/playable.json';
import type { CardData } from './card';

export interface Mission {
  id: number; link: string; name: string; author: string; crypticId: string; faction: number; length: number;
  minLevel: number; description: string; tags: string[]; videos: string[]; images: string[];
}
export interface MissionImage { file: string; original: string; w: number; h: number; focus?: string }
export interface Series { slug: string; name: string; parts: string[]; related?: string[]; groups?: { name: string; count: number }[] }
/** Images from the STO Wiki have a source page. Images people sent in only have an uploader. */
interface Credit { source?: string; uploader: string; uploaderPage?: string; uploadedByAuthor?: boolean; files: string[] }

/** A to Z, ignoring brackets and other punctuation at the start of a name. */
const sortKey = (s: string) => s.replace(/^[^\p{L}\p{N}]+/u, '');
const byName = (a: string, b: string) => sortKey(a).localeCompare(sortKey(b), 'en', { sensitivity: 'base', numeric: true });

/** The Google Form for new missions. The About page links to it, or shows no button if this is empty. */
export const MISSION_FORM_URL: string = 'https://docs.google.com/forms/d/e/1FAIpQLSeQWCJzXbZl-DkZeeI41a-xX4VWtuLt4OuFRqcKBO0F1GCq3w/viewform';

export const missions = (missionsJson as Mission[]).slice().sort((a, b) => byName(a.name, b.name));
export const series = (seriesJson.series as Series[]).slice().sort((a, b) => byName(a.name, b.name));
export const collections = seriesJson.collections as Series[];
const factionVersions = seriesJson.factionVersions as string[][];
const images = imagesJson as Record<string, MissionImage[]>;
const credits = creditsJson as unknown as Record<string, Credit | Credit[]>;

const byLink = new Map(missions.map((m) => [m.link, m]));
export function getMission(link: string): Mission {
  const mission = byLink.get(link);
  if (!mission) throw new Error(`Unknown mission "${link}" in series.json or top-images.json`);
  return mission;
}

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const authorUrl = (author: string) => `/authors/${slugify(author)}/`;
export const missionUrl = (link: string) => `/missions/${link}/`;
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const imagesOf = (m: Mission) => images[m.id] ?? [];
export const imageUrl = (m: Mission, image: MissionImage, small = false) => `/images/missions/${m.id}/${image.file}${small ? '-640' : ''}.webp`;
/** Banners and posters would lose their titles if cropped, so they are shown whole. */
export const showWhole = (image: MissionImage) => image.w / image.h > 1.85 || (image.w / image.h < 0.9 && !image.focus);
export const creditsOf = (m: Mission) => [credits[m.id] ?? []].flat();

export function mainPicture(m: Mission): CardData['image'] {
  const image = imagesOf(m)[0];
  return image && { src: imageUrl(m, image, true), whole: showWhole(image), ...(image.focus ? { focus: image.focus } : {}) };
}
/** First available picture from a group of missions. */
export const groupPicture = (group: Mission[]) => group.map(mainPicture).find(Boolean);

/** The same picture at full size, for link previews. */
export const groupImage = (group: Mission[]) => {
  const mission = group.find((m) => imagesOf(m).length);
  return mission && imageUrl(mission, imagesOf(mission)[0]);
};

export const otherVersion = (m: Mission) => {
  const pair = factionVersions.find((v) => v.includes(m.link));
  return pair && getMission(pair.find((l) => l !== m.link)!);
};

/** The series a mission is in. Klingon versions of a mission share the series with their own versions of its parts. */
export function seriesOf(m: Mission) {
  const direct = series.find((s) => s.parts.includes(m.link));
  if (direct) return { series: direct, parts: direct.parts.map(getMission), index: direct.parts.indexOf(m.link) };
  const twin = otherVersion(m);
  const viaTwin = twin && series.find((s) => s.parts.includes(twin.link));
  if (!viaTwin) return undefined;
  return { series: viaTwin, parts: viaTwin.parts.map((l) => otherVersion(getMission(l)) ?? getMission(l)), index: viaTwin.parts.indexOf(twin.link) };
}
export const collectionsOf = (m: Mission) => collections.filter((c) => c.parts.includes(m.link));
export const relatedSeriesOf = (m: Mission) => series.find((s) => s.related?.includes(m.link));

export const isPlayable = (m: Mission) => String(m.id) in playableJson;

export function toCard(m: Mission): CardData {
  const s = seriesOf(m);
  return {
    link: m.link, name: m.name, author: m.author, crypticId: m.crypticId, faction: m.faction, length: m.length, minLevel: m.minLevel,
    video: m.videos.length > 0, playable: isPlayable(m), part: s && `${s.series.name}, part ${s.index + 1} of ${s.parts.length}`, image: mainPicture(m),
  };
}

export const authors = [...new Set(missions.map((m) => m.author))].sort(byName)
  .map((name) => ({ name, slug: slugify(name), missions: missions.filter((m) => m.author === name).sort((a, b) => byName(a.name, b.name)) }));

const tagCounts = new Map<string, number>();
for (const m of missions) for (const t of m.tags) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);
export const tags = [...tagCounts].map(([name, count]) => ({ name, count, icon: `/icons/tags/${slugify(name)}.jpg` })).sort((a, b) => b.count - a.count);

export const topImages = topImagesJson as { missions: string[]; image: string }[];
export const imageCount = missions.reduce((n, m) => n + imagesOf(m).length, 0);
export const videoCount = missions.reduce((n, m) => n + m.videos.length, 0);

/** Removes the game's [OOC] and [MissionInfo] colour markers, which mean nothing outside the game. */
export const cleanDescription = (s: string) => s.replace(/\[\/?(OOC|MissionInfo)\]/g, '');
export function excerpt(m: Mission, max: number): string {
  const lines = cleanDescription(m.description).split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const text = lines.find((l) => l.length > 90) ?? lines.join(' ');
  return text.length <= max ? text : text.slice(0, max).replace(/\s\S*$/, '').replace(/[,.;:]$/, '') + '…';
}
export const authorsLabel = (group: Mission[]) => {
  const names = [...new Set(group.map((m) => m.author))];
  return names.length > 1 ? `by ${names.length} authors` : `by ${names[0]}`;
};
