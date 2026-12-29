// Draws the picture shown in link previews (Discord and so on) for pages that have no screenshot.
import { readFileSync } from 'node:fs';
import { create, type Font } from 'fontkitten';
import sharp from 'sharp';
import { emblem } from './card';

export interface Preview { title: string; lines: string[]; faction?: number; playable?: boolean }

// Letters are drawn as shapes, so the result doesn't depend on the fonts installed where the site is built.
const font = create(readFileSync('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2')) as Font;
const glyphs = (text: string) => [...text].map((c) => font.glyphForCodePoint(c.codePointAt(0)!));
const widthOf = (text: string, size: number) => glyphs(text).reduce((w, g) => w + g.advanceWidth, 0) * size / font.unitsPerEm;

function draw(text: string, x: number, y: number, size: number, color: string): string {
  let at = 0;
  const shapes = glyphs(text).map((g) => { const s = `<path transform="translate(${at})" d="${g.path.toSVG()}"/>`; at += g.advanceWidth; return s; });
  const scale = size / font.unitsPerEm;
  return `<g fill="${color}" transform="translate(${x} ${y}) scale(${scale} ${-scale})">${shapes.join('')}</g>`;
}

function wrap(text: string, size: number, width: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const joined = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && widthOf(joined, size) <= width) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}

const LEFT = 84;
const TEXT_WIDTH = 1040;

export function drawPreview({ title, lines, faction = 0, playable }: Preview): Promise<Buffer> {
  // The largest size at which the title fits on two lines, or three for the longest.
  let size = 132;
  let rows = wrap(title, size, TEXT_WIDTH);
  while (size > 60 && (rows.length > (size > 96 ? 2 : 3) || rows.some((r) => widthOf(r, size) > TEXT_WIDTH))) rows = wrap(title, size -= 4, TEXT_WIDTH);

  const small = lines.flatMap((l) => wrap(l, 44, TEXT_WIDTH));
  const height = rows.length * size + 20 + small.length * 56;
  let y = 104 + (526 - height) / 2 + size * 0.8;
  const text = rows.map((r) => { const s = draw(r, LEFT, y, size, '#e4e8ef'); y += size; return s; });
  y += 20 - size * 0.8 + 36;
  text.push(...small.map((l) => { const s = draw(l, LEFT, y, 44, '#a3afc1'); y += 56; return s; }));

  const [accent, shade] = faction === 1 ? ['#d8503f', '#451713'] : ['#5ba7e0', '#12304a'];
  const mark = emblem(faction).replace('<svg', `<svg x="700" y="130" width="470" height="560" fill="${accent}" opacity="0.2"`);
  const label = playable ? 'Playable' : '';
  const labelWidth = label ? widthOf(label, 40) + 72 : 0;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#0a0d13"/><rect x="28" y="104" width="1172" height="526" fill="${shade}" opacity="0.55"/>${mark}
    <path fill="${accent}" d="M0 630V56A56 56 0 0 1 56 0H520V92H28V630Z"/>
    <rect x="532" width="${1200 - 532 - (label ? labelWidth + 12 : 0)}" height="92" fill="#161c28"/>
    ${label && `<rect x="${1200 - labelWidth}" width="${labelWidth}" height="92" fill="#e2b678"/>${draw(label, 1200 - labelWidth + 36, 60, 40, '#1d1406')}`}
    ${draw('STO Foundry Archive', 56, 64, 52, '#07121c')}${text.join('')}</svg>`;
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}
