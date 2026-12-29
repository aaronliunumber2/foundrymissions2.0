# STO Foundry exports: handoff

For whoever continues this work. Written 2026-12-28, updated 2026-12-29.

**The goal:** make the archived Star Trek Online Foundry missions playable in the browser, as far as the export files allow. The original game tool is gone, and these files are what's left of the missions.

**Where it stands:** all 74 missions on the site that have an export have a play button (the first 60 by the owner's decision, 2026-12-28; 14 by Gorgonops added 2026-12-29). "The Great Escape" came first and is the only one whose maps have been looked over by hand. The rest have only been tested automatically.

## Where things are

| What | Where |
|---|---|
| Export format reference | [FORMAT.md](FORMAT.md) |
| Stock squads: what each number is, and its side | [SQUADS.md](SQUADS.md). Corrections go in `src/data/squad-corrections.json` |
| Tool for reading and checking exports | [scripts/export.mjs](../scripts/export.mjs) |
| The exports | `../MissionExports/<mission id>/exports/export.zip` |
| Exports of missions that aren't on the site yet | `../MissionExports/not-on-site/<name>/exports/export.zip` (4 by Gorgonops) |
| The site and the game | This repository |
| Early map drawings and screenshots | `../mockups/playable-maps`, `../mockups/play*.png` |
| The old site and its parser | `../foundrymissions` (see FORMAT.md for its mistakes) |

Paths are from the root of this repository. Those starting with `../` are folders beside it on the owner's computer, and aren't part of this repository.

Pushing to `main` publishes the site at once, so ask the owner first.

## Read these first

The mistakes that are easiest to make with this format:

1. `MapLink` blocks are out of order in half the missions. Take the map order from the objectives.
2. A `When` with no trigger name means "objective in progress", not "complete".
3. `ObjectiveID -1` on a popup means the component's own `ObjectiveID`.
4. A missing `Position` means 0, 0, 0. It does not mean "not placed".
5. Keys repeat, so don't read blocks into a plain dictionary.
6. Friendly and enemy squads look the same. Their stock squad number (`ObjectID`) tells them apart.
7. The game's own walls and terrain are not in the file.
8. A character without a `VisibleName` goes by the `DisplayName` of their costume.
9. A stock map with "cave" in its name may hold a ship or station the author built inside it. Set those to `rooms` in `mapStyles`.

## How the game works

| File | Job |
|---|---|
| `src/data/playable.json` | Which missions can be played, and settings the export can't supply: map styles, corrections to which squads are friendly, and known problems |
| `scripts/build-playable.mjs` | Export to `public/play/<link>.json`. Run with `npm run playable` |
| `src/play/types.ts` | The shape of that JSON |
| `src/play/game.ts` | The rules: objectives, triggers, dialog, saving. No graphics |
| `src/play/layout.ts` | Works out a floor plan, and finds paths through it |
| `src/play/draw.ts`, `src/play/player.ts` | Drawing, and the screen, controls and feedback message |
| `src/components/Play.astro`, `src/styles/play.css` | Page markup and styles |
| `scripts/test-playable.mjs` | Plays every listed mission to the end. Run with `npm run test:play` |

**Map styles.** The owner has seen and accepted the first three, and agreed to the idea of the fourth:
- `space`: open star field, no walls.
- `rooms`: boxes joined by corridors with right-angle turns only. Things standing within 45 units share a room.
- `cave`: rough, winding tunnels joining whatever was placed.
- `place`: a stop in the normal game world, such as Qo'noS. The export has no layout for these, so the screen shows the name and the person, and the player chooses to talk. The converter finds them itself and takes the name from `PLACES`.

Outdoor ground maps have no style yet and come out as `rooms`.

**Decisions made so far**
- Combat is one button and always won. The story is what matters.
- Opposing squads near each other trade fire, for show only: just the player can defeat a squad. Only squads fight, never standalone characters. Crowds and squads playing an animation (`idle` in the JSON) stay out of it, and nothing fires if the player's device asks for reduced motion.
- The play button is in the right sidebar, and under the title on phones. The owner turned down a large banner.
- Feedback goes to the owner on Discord (username Zorbane). The end of the mission and the Feedback button both say so. An earlier form that opened a GitHub issue was removed at the owner's request.
- The default character (Captain Sam Reyes, U.S.S. Endeavour, NCC-93001) is invented. The owner was asked whether to change it and has not answered.

## How well the missions work

`npm run test:play` plays all 74. **73 play through.** A pass means the rules work and the player can get within reach of everything. It says nothing about whether a map looks right.

**The Mysteries of Pon Farr (48) can't be finished.** The prison has two floors. Height is ignored, so the force fields of both floors land in the same spot. Its `problem` setting in `playable.json` puts a warning under the play button, and the test reports it as "known".

**Friendly squads.** The converter works out sides from `src/data/squads.json` (see FORMAT.md). A squad stays hostile if defeating it is an objective or triggers something. 163 squads whose side isn't known are also hostile; `node scripts/build-playable.mjs --unknown` lists them. To correct one, add its id to `friendly`, `bystanders` (friendly, but never fights) or `hostile` for that mission in `playable.json`.

**Speed.** The biggest maps take one to two seconds to lay out on a desktop computer.

**Force fields.** They run at a right angle to the way they face. Fields side by side join up. A field with a `hide` condition is a gate: it divides rooms and is stretched to the walls, however far, so there is no way round. The others block only where they stand, even when they look like scenery. The owner wasn't sure about letting players through those, so they still block.

## Good next steps

1. Ask the owner what playtest feedback has come in on Discord.
2. Handle maps with several floors.
3. Go through the missions one at a time: look at every map and settle the squads whose side isn't known. Raise a mission's `version` whenever its data changes in a way that breaks old saves.
4. Consider combining what different missions placed on the same stock map. The 303 ready-made maps use only 121 different layouts, so this could give much better floor plans. Not tried.
5. Use asset names for better icons: `node scripts/export.mjs names` lists 458 of them.

Most missions were written by other people. If an author objects, remove their mission from `playable.json` and delete its file in `public/play`.

## Not tested

- A real phone, or any browser except Edge. Phone layout was only checked at phone size in Edge.
- Maps with several floors. Height is ignored on ground maps.
