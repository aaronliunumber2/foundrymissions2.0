// The shape of public/play/<link>.json, written by scripts/build-playable.mjs.
/** [trigger, component or objective ids, dialog prompts as "dialog:prompt"] */
export type Condition = [string, number[], string[]?];
export interface Item {
  id: number; type: string; name: string; x: number; z: number; y: number; rot: number;
  when?: Condition; hide?: Condition; radius?: number; use?: string; friendly?: boolean; idle?: boolean; members?: [number, number][];
}
export interface Objective { id: number; text: string; kind: 'use' | 'reach' | 'fight' | 'talk' | 'arrive'; targets: number[]; use?: string; note?: string }
export type Step = Objective | { branches: Objective[][] };
export interface Action { text: string; next?: string; when?: Condition; hide?: Condition }
export interface Prompt { speaker: string; body: string; actions: Action[] }
export interface Dialog { map?: string; actor?: number; objective?: number; isDefault?: boolean; when: Condition; prompts: Record<string, Prompt> }
export interface Act { map: string; entry: { speaker: string; body: string; button: string }; steps: Step[] }
/** A 'place' is in the normal game world. It has people to talk to but no layout, so the player stands still. */
export interface MapData { name: string; style: 'space' | 'rooms' | 'cave' | 'place'; items: Item[] }
export interface Playable { id: number; link: string; name: string; version: number; intro: string; acts: Act[]; maps: Record<string, MapData>; dialogs: Record<string, Dialog> }
