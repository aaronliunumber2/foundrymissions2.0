import type { APIRoute } from 'astro';
import { FACTIONS, LENGTHS } from '../../lib/card';
import { authors, authorsLabel, collections, getMission, groupPicture, imagesOf, isPlayable, missions, plural, series } from '../../lib/data';
import { drawPreview, type Preview } from '../../lib/preview';

const page = (path: string, preview: Preview) => ({ params: { page: path }, props: { preview } });

/** One picture for each page without a screenshot. The path matches the page's own, which is how Base.astro finds it. */
export const getStaticPaths = () => [
  page('missions', { title: 'Missions', lines: [`Browse and search all ${missions.length} missions`, `${missions.filter(isPlayable).length} can be played in your browser`] }),
  page('series', { title: 'Series', lines: [`${series.length} stories told over several missions`] }),
  page('authors', { title: 'Authors', lines: [`The ${authors.length} authors whose missions are in the archive`] }),
  page('about', { title: 'About the archive', lines: ['What the Star Trek Online Foundry was,', 'and what this archive keeps'] }),
  ...missions.filter((m) => !imagesOf(m).length).map((m) => page(`missions/${m.link}`,
    { title: m.name, lines: [`by ${m.author}`, `${FACTIONS[m.faction]} mission, ${LENGTHS[m.length].toLowerCase()}`], faction: m.faction, playable: isPlayable(m) })),
  ...authors.filter((a) => !groupPicture(a.missions)).map((a) => page(`authors/${a.slug}`,
    { title: a.name, lines: [plural(a.missions.length, 'Foundry mission')], faction: a.missions.every((m) => m.faction === 1) ? 1 : 0 })),
  ...[...series, ...collections].map((s) => ({ ...s, missions: s.parts.map(getMission) })).filter((s) => !groupPicture(s.missions)).map((s) => page(`series/${s.slug}`,
    { title: s.name, lines: [`${plural(s.missions.length, 'mission')} ${authorsLabel(s.missions)}`], faction: s.missions.every((m) => m.faction === 1) ? 1 : 0 })),
];

export const GET: APIRoute = async ({ props }) => new Response(new Uint8Array(await drawPreview(props.preview)), { headers: { 'Content-Type': 'image/png' } });
