// The rules of a mission: objectives, triggers and conversations. Has no graphics, so the test script can play it too.
import type { Action, Condition, Dialog, Item, MapData, Objective, Playable, Prompt } from './types.ts';

export interface Save { act: number; done: number[]; finished: number[]; reached: number[]; prompts: string[]; played: number[] }
export interface Usable { text: string; kind: 'use' | 'talk' | 'fight' }

export class Game {
  data: Playable;
  act = 0;
  done = new Set<number>(); // objectives
  finished = new Set<number>(); // components used, defeated or talked through
  reached = new Set<number>(); // areas entered
  prompts = new Set<string>(); // dialog prompts seen
  played = new Set<number>(); // popups already shown
  queue: number[] = [];
  talking: { id: number; prompt: string } | null = null;
  notes: string[] = [];

  constructor(data: Playable, save?: Save) {
    this.data = data;
    if (save) {
      this.act = save.act;
      this.done = new Set(save.done); this.finished = new Set(save.finished); this.reached = new Set(save.reached);
      this.prompts = new Set(save.prompts); this.played = new Set(save.played);
    }
    this.update();
  }

  save(): Save {
    // A conversation that was interrupted is shown again next time.
    const pending = new Set([...this.queue, ...(this.talking ? [this.talking.id] : [])]);
    return { act: this.act, done: [...this.done], finished: [...this.finished], reached: [...this.reached], prompts: [...this.prompts], played: [...this.played].filter((id) => !pending.has(id)) };
  }

  get map(): MapData { return this.data.maps[this.data.acts[this.act].map]; }
  get complete(): boolean { return this.act === this.data.acts.length - 1 && this.canLeave; }
  /** Everything on this map is done and nobody is talking. */
  get canLeave(): boolean { return !this.talking && !this.queue.length && this.active().length === 0; }

  /** Objectives in progress right now. */
  active(): Objective[] {
    for (const step of this.data.acts[this.act].steps) {
      if ('branches' in step) {
        const open = step.branches.map((b) => b.find((o) => !this.done.has(o.id))).filter((o) => o !== undefined);
        if (open.length) return open;
      } else if (!this.done.has(step.id)) return [step];
    }
    return [];
  }

  /** Every objective on this map, for the tracker. */
  objectives(): Objective[] { return this.data.acts[this.act].steps.flatMap((s) => ('branches' in s ? s.branches.flat() : [s])); }

  private met(c: Condition, self: number): boolean {
    const [type, ids, prompts] = c;
    switch (type) {
      case 'MAP_START': case 'MISSION_START': return true;
      case 'OBJECTIVE_IN_PROGRESS': case 'OBJECTIVE_START': return this.active().some((o) => ids.includes(o.id));
      case 'OBJECTIVE_COMPLETE': return ids.some((id) => this.done.has(id));
      case 'COMPONENT_REACHED': return ids.some((id) => this.reached.has(id));
      case 'COMPONENT_COMPLETE': return ids.some((id) => this.finished.has(id));
      case 'CURRENT_COMPONENT_COMPLETE': return this.finished.has(self);
      case 'DIALOG_PROMPT_REACHED': return (prompts ?? []).some((p) => this.prompts.has(p));
      default: return false; // MANUAL
    }
  }

  /** Appearing and disappearing are permanent, so an objective that was in progress still counts once it is done. */
  private triggered(c: Condition, self: number): boolean { return this.met(c, self) || (/^OBJECTIVE_(IN_PROGRESS|START)$/.test(c[0]) && c[1].some((id) => this.done.has(id))); }
  visible(item: Item): boolean { return (!item.when || this.triggered(item.when, item.id)) && !(item.hide && this.triggered(item.hide, item.id)); }
  items(): Item[] { return this.map.items.filter((i) => this.visible(i) && !(i.type === 'KILL' && this.finished.has(i.id))); }

  /** The conversation this person would have now. */
  private dialogFor(actor: number): number | undefined {
    const open = this.active();
    const mine = Object.entries(this.data.dialogs).filter(([, d]) => d.actor === actor);
    return Number((mine.find(([id]) => open.some((o) => o.targets.includes(Number(id)))) ?? mine.find(([, d]) => d.isDefault))?.[0]) || undefined;
  }

  /** What the player can do with something, if anything. */
  usable(item: Item): Usable | null {
    if (item.type === 'KILL') return item.friendly || this.finished.has(item.id) ? null : { text: `Engage ${item.name || 'enemies'}`, kind: 'fight' };
    const examine = item.use && item.use !== 'Interact' ? item.use : item.name ? `Examine ${item.name}` : 'Interact';
    if (this.dialogFor(item.id)) return { text: item.type === 'CONTACT' ? `Talk to ${item.name || 'them'}` : examine, kind: 'talk' };
    if (this.finished.has(item.id)) return null;
    const objective = this.active().find((o) => o.kind === 'use' && o.targets.includes(item.id));
    if (objective) return { text: objective.use ?? 'Interact', kind: 'use' };
    return item.use ? { text: examine, kind: 'use' } : null;
  }

  /** The things that would complete an objective: people for conversations, otherwise its own targets. */
  targets(o: Objective): Item[] {
    const wanted = o.kind === 'talk' ? o.targets.map((t) => this.data.dialogs[t]?.actor) : o.targets.filter((t) => !this.finished.has(t));
    return this.items().filter((i) => wanted.includes(i.id));
  }

  use(item: Item): void {
    const what = this.usable(item);
    if (!what || this.talking) return;
    if (what.kind === 'talk') this.open(this.dialogFor(item.id)!);
    else this.finished.add(item.id);
    this.update();
  }

  reach(item: Item): void {
    if (this.reached.has(item.id)) return;
    this.reached.add(item.id);
    this.update();
  }

  private open(id: number, prompt = 'root'): void { this.talking = { id, prompt }; this.prompts.add(`${id}:${prompt}`); }
  get prompt(): Prompt | null { return this.talking && this.data.dialogs[this.talking.id].prompts[this.talking.prompt]; }
  choices(): Action[] {
    const { talking } = this;
    return talking ? this.prompt!.actions.filter((a) => (!a.when || this.met(a.when, talking.id)) && !(a.hide && this.met(a.hide, talking.id))) : [];
  }

  choose(action?: Action): void {
    const { talking } = this;
    if (!talking) return;
    if (action?.next && this.data.dialogs[talking.id].prompts[action.next]) this.open(talking.id, action.next);
    else { this.finished.add(talking.id); this.talking = null; }
    this.update();
  }

  leave(): void {
    if (!this.canLeave || this.act >= this.data.acts.length - 1) return;
    this.act++;
    this.update();
  }

  /** Applies everything that follows from the last change. */
  private update(): void {
    for (let changed = true; changed;) {
      changed = false;
      for (const o of this.active()) {
        const met = o.kind === 'arrive' || (o.kind === 'reach' ? o.targets.every((t) => this.reached.has(t)) : o.targets.every((t) => this.finished.has(t)));
        if (!met) continue;
        this.done.add(o.id);
        if (o.note) this.notes.push(o.note);
        changed = true;
      }
      for (const [key, d] of Object.entries(this.data.dialogs) as [string, Dialog][]) {
        const id = Number(key);
        if (d.actor || this.played.has(id) || (d.map && d.map !== this.data.acts[this.act].map)) continue;
        if (!this.met(d.when, id)) continue;
        this.played.add(id);
        this.queue.push(id);
        changed = true;
      }
    }
    if (!this.talking && this.queue.length) this.open(this.queue.shift()!);
  }
}
