// Filters, search and sorting for the Missions page. The state lives in the URL so any view can be shared.
const PAGE = 24;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const form = $<HTMLFormElement>('filters');
const grid = $('missions');
const cells = [...grid.children] as HTMLElement[];
const original = $('count').textContent!;
const wide = matchMedia('(min-width: 901px)');
let limit = PAGE;

const list = (value?: string) => (value ? value.split('|') : []);
const compareName = (a: HTMLElement, b: HTMLElement) => a.dataset.name!.localeCompare(b.dataset.name!, 'en', { numeric: true, sensitivity: 'base' });

function readForm(): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of new FormData(form)) if (typeof value === 'string' && value.trim()) params.append(key, value.trim());
  return params;
}

function writeForm(params: URLSearchParams) {
  for (const el of form.elements) {
    if (el instanceof HTMLInputElement && el.type === 'checkbox') el.checked = params.getAll(el.name).includes(el.value);
    else if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) el.value = params.get(el.name) ?? '';
  }
  const hidden = [...form.querySelectorAll<HTMLInputElement>('.chip.extra input')].some((i) => i.checked);
  if (hidden) showAllTags();
}

function render(params: URLSearchParams) {
  const words = (params.get('q') ?? '').toLowerCase().replace(/[’‘]/g, "'").split(/\s+/).filter(Boolean);
  const factions = params.getAll('faction');
  const lengths = params.getAll('length');
  const tags = params.getAll('tag');
  const has = params.getAll('has');
  const level = Number(params.get('level')) || Infinity;
  const author = params.get('author');

  const matches = cells.filter(({ dataset: d }) =>
    (!factions.length || factions.includes(d.faction!)) &&
    (!lengths.length || lengths.includes(d.length!)) &&
    Number(d.level) <= level &&
    (!author || d.author === author) &&
    tags.every((t) => list(d.tags).includes(t)) &&
    has.every((h) => list(d.has).includes(h)) &&
    words.every((w) => d.text!.includes(w)));

  const sort = params.get('sort');
  if (sort === 'name') matches.sort(compareName);
  if (sort === 'short') matches.sort((a, b) => Number(a.dataset.length) - Number(b.dataset.length) || compareName(a, b));

  for (const cell of cells) cell.hidden = true;
  matches.slice(0, limit).forEach((cell) => { cell.hidden = false; });
  grid.append(...matches);

  const filtered = matches.length !== cells.length;
  $('count').textContent = filtered ? `${matches.length} of ${cells.length} missions` : original;
  $('empty').hidden = matches.length > 0;
  $('more').hidden = matches.length <= limit;
  $('apply').textContent = `Show ${matches.length} mission${matches.length === 1 ? '' : 's'}`;
}

function update() {
  limit = PAGE;
  const params = readForm();
  const query = params.toString();
  history.replaceState(null, '', query ? `?${query}` : location.pathname);
  render(params);
}

function showAllTags() {
  $('tag-chips').classList.add('all');
}

function toggleFilters(open: boolean) {
  document.body.classList.toggle('filters-open', open);
  $('open-filters').setAttribute('aria-expanded', String(open));
  if (open) form.querySelector<HTMLInputElement>('input')?.focus();
  else if (!wide.matches) $('open-filters').focus();
  scrollTo(0, 0);
}

form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
form.addEventListener('change', update);
$('q').addEventListener('input', update);
$('sort').addEventListener('change', update);
$('clear').addEventListener('click', (e) => { e.preventDefault(); writeForm(new URLSearchParams()); update(); });
$('more').addEventListener('click', () => {
  const firstNew = [...grid.children].filter((c) => !(c as HTMLElement).hidden).length;
  limit += PAGE;
  render(readForm());
  grid.children[firstNew]?.querySelector('a')?.focus({ preventScroll: true });
});
$('more-tags').addEventListener('click', showAllTags);
$('open-filters').addEventListener('click', () => toggleFilters(true));
$('apply').addEventListener('click', () => toggleFilters(false));
wide.addEventListener('change', () => document.body.classList.remove('filters-open'));

const start = new URLSearchParams(location.search);
writeForm(start);
render(readForm());
