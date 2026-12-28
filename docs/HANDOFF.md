# STO Foundry exports: handoff

For whoever continues this work. Written 2026-12-28.

**The goal:** make the archived Star Trek Online Foundry missions playable in the browser, as far as the export files allow. The original game tool is gone, and these files are what's left of the missions.

**Where it stands:** "The Great Escape" (mission 1) is live and playable at https://stofoundry.zorbane.com/missions/the-great-escape/. The owner wants the play button on **that mission only** for now, so that people can test it and send feedback.

## Where things are

| What | Where |
|---|---|
| Export format reference | [FORMAT.md](FORMAT.md) |
| Tool for reading and checking exports | [scripts/export.mjs](../scripts/export.mjs) |
| The exports | `../MissionExports/<mission id>/exports/export.zip` |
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
6. Friendly and enemy squads look the same.
7. The game's own walls and terrain are not in the file.

## How the game works

| File | Job |
|---|---|
| `src/data/playable.json` | Which missions can be played, and settings the export can't supply: friendly squads and map styles |
| `scripts/build-playable.mjs` | Export to `public/play/<link>.json`. Run with `npm run playable` |
| `src/play/types.ts` | The shape of that JSON |
| `src/play/game.ts` | The rules: objectives, triggers, dialog, saving. No graphics |
| `src/play/layout.ts` | Works out a floor plan, and finds paths through it |
| `src/play/draw.ts`, `src/play/player.ts` | Drawing, and the screen, controls and feedback message |
| `src/components/Play.astro`, `src/styles/play.css` | Page markup and styles |
| `scripts/test-playable.mjs` | Plays every listed mission to the end. Run with `npm run test:play` |

**Map styles.** The owner has seen and accepted these:
- `space`: open star field, no walls.
- `rooms`: boxes joined by corridors with right-angle turns only. Things standing within 45 units share a room.
- `cave`: rough, winding tunnels joining whatever was placed.

Outdoor ground maps have no style yet and come out as `rooms`.

**Decisions made so far**
- Combat is one button and always won. The story is what matters.
- The play button is in the right sidebar, and under the title on phones. The owner turned down a large banner.
- Feedback goes to the owner on Discord (username Zorbane). The end of the mission and the Feedback button both say so. An earlier form that opened a GitHub issue was removed at the owner's request.
- The default character (Captain Sam Reyes, U.S.S. Endeavour, NCC-93001) is invented. The owner was asked whether to change it and has not answered.

## Trying the other missions

On 2026-12-28 the converter and the playthrough test were run on a scratch copy with all 60 missions that are in both `missions.json` and `MissionExports`.

| Version | Play through | Fail | Don't convert |
|---|---|---|---|
| As committed | 21 | 34 | 5 |
| With fix 1 | 38 | 17 | 5 |
| With fixes 1 and 2 | 43 | 12 | 5 |

A pass means the rules work and everything can be reached. It says nothing about whether a map looks right, and no friendly squads had been marked.

**Fixes 1 and 2 are not in the repo.** Neither affects finishing "The Great Escape".

1. **Test:** `test-playable.mjs` saves and reloads every 10 steps, which restarts any long conversation forever. Change the condition to `if (steps % 10 === 0 && !game.talking)`.
2. **Converter:** `build-playable.mjs` skips components with no `Position`. Remove `!raw(place, 'Position') ||` from the check, and read the position as `(raw(place, 'Position') ?? '0,0,0')`.

**Still failing after both**

| Problem | Missions |
|---|---|
| Don't convert: the first objective is in the normal game world, so it has no map | 10, 42, 43, 47, 48. Mission 2138 also has such objectives |
| "Forcefield can be walked around": the layout doesn't close off the gap. The first three can still be finished | Ghosts of the Polmar Ree, Starfleet Experimentation, The Galaxy's Fair, Duritanium Man |
| Can't get to an objective, probably because of a force field | AA: Adrift, Duritanium Man, Shore Leave Under Siege, The Improbable Bulk |
| The target never appears. In Honor of Ferasa the person isn't on that map; the others weren't looked into | Honor of Ferasa, The Anger in the Sky, Wibbly Wobbly Timey Wimey |
| The test goes round in circles; not looked into | Valley of the Shadow 1 |
| Took over 20 seconds; not looked into | [AEI] Lightning in a Bottle |

## Good next steps

1. Ask the owner what playtest feedback has come in on Discord.
2. Apply fixes 1 and 2, then handle objectives in the normal game world.
3. Before enabling a mission: mark its friendly squads, look at every map, and run the test. Raise its `version` whenever its data changes, so old saves aren't loaded.
4. Consider combining what different missions placed on the same stock map. The 303 ready-made maps use only 121 different layouts, so this could give much better floor plans. Not tried.
5. Use asset names for better icons: `node scripts/export.mjs names` lists 458 of them.

Most missions were written by other people, so consider asking the authors who can be reached before making theirs playable.

## Not tested

- A real phone, or any browser except Edge. Phone layout was only checked at phone size in Edge.
- Maps with several floors. Height is ignored on ground maps.
