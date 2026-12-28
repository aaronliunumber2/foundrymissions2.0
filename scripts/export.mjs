// Reads the Foundry exports in ../MissionExports exactly, for research. Nothing here changes an export.
// The format is described in docs/FORMAT.md.
//   node scripts/export.mjs verify          parse every export and check that writing it back gives identical bytes
//   node scripts/export.mjs show 1 137      print component 137 of mission 1 as it appears in the file
//   node scripts/export.mjs names           list asset numbers whose names can be worked out from labels
// Or import { load, parse, serialize, ids, child, all, value } from another script.
import { readdirSync, readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const folder = new URL('../../MissionExports/', import.meta.url);
export const ids = readdirSync(folder).filter((f) => /^\d+$/.test(f)).sort((a, b) => a - b);

export function load(id) {
  const zip = readFileSync(new URL(`${id}/exports/export.zip`, folder));
  let at = zip.readUInt32LE(zip.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1')) + 16);
  while (zip.readUInt32LE(at) === 0x02014b50) {
    const nameLength = zip.readUInt16LE(at + 28), start = zip.readUInt32LE(at + 42);
    if (zip.toString('utf8', at + 46, at + 46 + nameLength) === 'export.txt') {
      const from = start + 30 + zip.readUInt16LE(start + 26) + zip.readUInt16LE(start + 28), data = zip.subarray(from, from + zip.readUInt32LE(at + 20));
      return (zip.readUInt16LE(at + 10) === 8 ? inflateRawSync(data) : data).toString('utf8');
    }
    at += 46 + nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  throw new Error(`${id}: no export.txt in the zip`);
}

const END_BLOCKS = new Set(['SkyGroup', 'ExternVar', 'SpecificValue']);
/** Nodes are { key, value, close, children, blank, line }. value is the raw text after the key; close is '}', 'End' or null for a plain field. */
export function parse(text) {
  const lines = text.split('\r\n');
  let i = 1;
  if (lines[0] !== '{') throw new Error('Expected { on line 1');
  // The contents of the outermost braces are not indented, so depth starts at 0 there.
  const body = (depth, close) => {
    const nodes = [];
    for (let blank = false; ;) {
      if (i >= lines.length) throw new Error('Unexpected end of file');
      const line = lines[i];
      if (line === '') { if (blank) throw new Error(`Two blank lines at ${i + 1}`); blank = true; i++; continue; }
      const indent = line.match(/^\t*/)[0].length, content = line.slice(indent);
      if (content === close && indent === Math.max(0, depth - 1)) { if (blank) throw new Error(`Blank line before the end of a block at ${i + 1}`); i++; return nodes; }
      if (indent !== depth) throw new Error(`Unexpected indent on line ${i + 1}`);
      const [, key, value] = /^(\S+)(?: (.*))?$/.exec(content);
      const node = { key, value: value ?? null, close: null, children: [], blank, line: i + 1 };
      blank = false; i++;
      if (END_BLOCKS.has(key)) { node.close = 'End'; node.children = body(depth + 1, 'End'); }
      else if (lines[i] === `${'\t'.repeat(depth)}{`) { i++; node.close = '}'; node.children = body(depth + 1, '}'); }
      nodes.push(node);
    }
  };
  const children = body(0, '}');
  return { children, rest: lines.slice(i) };
}
export function write(node, depth = 0) {
  const tabs = '\t'.repeat(depth), out = node.blank ? [''] : [];
  out.push(tabs + node.key + (node.value === null ? '' : ` ${node.value}`));
  if (node.close === '}') out.push(`${tabs}{`);
  return node.close ? out.concat(node.children.flatMap((c) => write(c, depth + 1)), tabs + node.close) : out;
}
export const serialize = (tree) => ['{', ...tree.children.flatMap((c) => write(c)), '}', ...tree.rest].join('\r\n');
export const child = (node, key) => node?.children.find((c) => c.key === key);
export const all = (node, key) => node.children.filter((c) => c.key === key);
export const value = (node, key) => child(node, key)?.value?.trim();

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [command, id, component] = process.argv.slice(2);
  if (command === 'verify') {
    let same = 0;
    for (const x of ids) { const text = load(x); if (serialize(parse(text)) === text) same++; else console.log(`${x}: written back differently`); }
    console.log(`${same} of ${ids.length} exports are identical when written back`);
    if (same !== ids.length) process.exitCode = 1;
  } else if (command === 'show' && component) {
    const found = all(child(parse(load(id)), 'Components'), 'Component').find((c) => c.value.split(' ')[0] === component);
    console.log(found ? write(found).join('\n') : 'No such component');
  } else if (command === 'names') {
    const names = new Map(), seen = new Set();
    for (const x of ids) {
      const text = load(x);
      if (seen.has(text)) continue;
      seen.add(text);
      for (const c of child(parse(text), 'Components').children) {
        const asset = ['OBJECT', 'BUILDING', 'PLANET'].includes(value(c, 'Type')) && value(c, 'ObjectID'), label = /^"(.+ - .+) #\d+"$/.exec(value(c, 'VisibleName') ?? '')?.[1];
        if (!asset || !label) continue;
        const labels = names.get(asset) ?? new Map();
        labels.set(label, (labels.get(label) ?? new Set()).add(x));
        names.set(asset, labels);
      }
    }
    for (const [asset, labels] of [...names].sort((a, b) => a[0] - b[0])) { const [name, where] = [...labels].sort((a, b) => b[1].size - a[1].size)[0]; console.log(`${asset}\t${name}\t${where.size} mission(s)${labels.size > 1 ? `\t${labels.size} different labels` : ''}`); }
  } else console.log('Usage: node scripts/export.mjs verify | show <mission> <component> | names');
}
