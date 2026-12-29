# Foundry mission export format

This describes the text files the Star Trek Online Foundry produced when an author exported a mission. There is no official specification. Everything here was worked out from the exports in `MissionExports`, a folder that sits beside this repository and isn't part of it.

**How far to trust it.** A parser written from the grammar below reads all 69 exports and writes them back byte for byte. Counts are from the 63 distinct exports (six are duplicates). Where the meaning of a field is a deduction, the text says "inferred". Open questions are listed at the end.

To check or explore an export, use [scripts/export.mjs](../scripts/export.mjs). To pick up the project itself, start with [HANDOFF.md](HANDOFF.md).

## Files on disk

```
MissionExports/<mission id>/exports/export.zip   contains one file, export.txt
```

- `<mission id>` is the `id` in `src/data/missions.json`.
- Folders `1` and `45` also have a loose `export.txt`, identical to the zipped one. `1/export.zip` is a leftover that contains `export.txt` and another copy of the zip.
- Duplicate exports: 1066 = 7192, 7181 = 7182, 7183 = 7184, 7187 = 7188, 7189 = 7190, 7197 = 7198.
- Not in `missions.json`: 7181, 7183, 7187, 7189, 7192, 7197 (all duplicates of a mission that is listed), and 8195, 8196, 8197 (almost empty drafts).

## Syntax

UTF-8, no byte order mark, CRLF line endings, one tab per nesting level. Each line holds one item, and no value runs over several lines.

```
file    = "{"  item*  "}"            the contents of this outer pair are NOT indented
item    = field | block | endblock
field   = Key [" " value]
block   = Key [" " argument]  newline  "{"  item*  "}"
endblock= Key [" " argument]  newline  item*  "End"
```

- **Only three keys use `End`:** `SkyGroup`, `ExternVar` and `SpecificValue`. They have no braces.
- **Some keys can be a field or a block.** `When MAP_START` stands alone, but `When COMPONENT_REACHED` is followed by braces. Look at the next line to tell which it is.
- **Keys repeat.** `Component`, `Action`, `Prompt`, `ScaleValues`, `RegionCategory`, `Sky` and others occur many times in one block, so a plain dictionary loses data.
- Key order within each block type never varies. Fields with a default value are usually left out (see [Defaults](#defaults)).
- When writing: put one blank line before every item whose key is a block type, even when it has no body (such as `When MAP_START`). Plain fields never have one.

### Values

| Form | Example | Notes |
|---|---|---|
| Bare | `Factory`, `N'vagh`, `Fire!` | Text without spaces. A few space-free strings are quoted anyway |
| Quoted | `"Hail the Duthie"` | Text with spaces but no line break or double quote |
| Angle | `<&Line one\nLine "two"&>` | Used when the text contains `\n`, `"` or an escape |
| Number | `390872515`, `90.000000` | Very small numbers can use exponents: `3.14731e-06` |
| List | ` 794.748413,  0,  929.000000` | Every element is preceded by a space, so the key is followed by two spaces |

`ObjectiveID`, `ComponentID` (in triggers), `ChildIDs`, `PatrolPoint` and `ExtraComponentID` are lists even when they hold one number.

Inside angle strings, `\n` is a line break. `\&`, `\>` and `\\` also appear and are read as escapes for `&`, `>` and `\` (inferred: they stop the text from closing the string early). In bare and quoted strings, a backslash can be literal, as in `\o/`.

### Text markup

Player-facing text uses square-bracket tags:

- Styling pairs: `[OOC]…[/OOC]`, `[MissionInfo]…[/MissionInfo]`.
- Player substitutions: `[Rank]`, `[FirstName]`, `[LastName]`, `[Nickname]`, `[ShipName]`, `[ShipFullName]`, `[ShipRegistry]`.

Case varies (`[ooc]`, `[RANK]`). Many other bracketed words, such as `[whispering]`, are just the author's own text.

## Overall layout

```
{
NameSpace Holodeck_ugc_65811_11c8590e
Project     { … }      1
Map         { … }      1 or more
Mission     { … }      1: the story, as objectives and map transitions
Components  { … }      1: everything placed in the world, plus dialogs
Costume     { … }      0 or more
}
```

### Names and ids

- The namespace prefixes every named thing: `Holodeck_Ugc_65811_11c8590e:<local name>`. Capitalisation differs between `NameSpace` and the other names, so compare without case.
- Local names are fixed for `Mission` (`:Mission`) and `Components` (`:Default`). Maps and costumes use a number.
- `creationTime` is seconds since 2000-01-01 UTC. Add 946684800 for a Unix timestamp (inferred: it gives dates from 2011 to 2018). Map and costume numbers look like the same kind of timestamp.
- Other blocks refer to a map by its number alone: `MapName 390912003`.
- Component ids are unique within a file and ascending, with gaps. Objective ids are unique including nested ones, but are not in story order.

## Project

| Field | Meaning |
|---|---|
| `Name` | `namespace:namespace` |
| `AccountName` | Author's account name |
| `creationTime` | See above |
| `FromContainer` | Always `1` |
| `PublicName` | Mission title. Can be bare, as in `Mirrorball` |
| `Description` | Public description |
| `Notes` | Author's own notes (22 of 63) |
| `Language` | Always `ENGLISH` |
| `RestrictionProperties` | Block with `MinLevel` (optional) and `Faction`: `Allegiance_Starfleet` or `Allegiance_Klingon` |
| `uLifetimeTipsReceived` | Total tips. Missing from the three drafts |
| `AverageRating` | 0 to 1. Missing from the three drafts |

## Map

`Name`, `DisplayName`, then exactly one of:

- **`Prefab`** (303): a ready-made map. Has `Backdrop`, an optional `UGCBackdrop`, and `MapName` (the stock map).
- **`Space`** (95): an empty space map. Has `Backdrop` and an optional `UGCBackdrop`.

`UGCBackdrop` is a customised sky:

| Item | Contents |
|---|---|
| `SkyGroup … End` | One or more `Sky <name>`. Four have two extra numbers |
| `AmbSound` | Ambient sound name |
| `Sun` (up to 2) | `LightParams`, `ObjectID`, `Position` (two numbers, probably angles), `Distance` |
| `Sun` > `LightParams` | `LightDiffuseHSV`, `LightSecondaryDiffuseHSV`, `LightSpecularHSV`, `LightAmbientHSV` (three numbers each), `CastShadows` |
| `Fog` | `FogNearDist`, `FogFarDist` |

## Mission

`Name`, then `GrantBlock`, `Objective` blocks and `MapLink` blocks.

### GrantBlock

The dialog that offers the mission: `PromptBody`, `PromptCostume`, `PromptStyle`, `PromptPetCostume` (see [Dialog fields](#dialog-fields)).

### Objective

`Objective <id>` blocks appear in story order.

| Field | Meaning |
|---|---|
| `UIString` | Text in the mission tracker |
| `WaypointMode` | `Automatic` or absent |
| `ComponentMapName` | Number of the map it takes place on. Absent in 9 objectives set in the normal game world, such as talking to a contact on Qo'noS (missions 10, 42, 43, 47, 48 and 2138) |
| `ComponentID` | The component that completes it |
| `ExtraComponentID` | More components for the same objective |
| `InteractText`, `InteractAnim`, `InteractDuration` | Prompt, animation and length when the player interacts |
| `SuccessFloaterText` | Text shown on completion |

The type of the target component shows what kind of objective it is:

| Target type | Objective (inferred) | Count |
|---|---|---|
| `OBJECT` | Interact with something | 1036 |
| `ROOM_MARKER` | Reach a place | 697 |
| `KILL` | Defeat a group | 386 |
| `DIALOG_TREE` | Talk to someone | 338 |
| `WHOLE_MAP` | Go to the map | 272 |
| `BUILDING` | Interact with a building | 1 |

**Parallel objectives.** An objective with `Type ALL_OF` has no target of its own. It holds `Children <id>` blocks of `Type IN_ORDER`, each a sequence of `Children <id>` blocks that are the real objectives. The nesting is always exactly this deep:

```
Objective 43            Type ALL_OF       every branch must be finished, in any order
    Children 44         Type IN_ORDER     one branch, its steps done in order
        Children 17     (ordinary objective fields)
```

### MapLink

One per transition onto a map.

| Field | Meaning |
|---|---|
| `DoorComponent` | Component the player leaves from. Usually the previous map's `WHOLE_MAP`, or an `EXTERNAL_DOOR` |
| `SpawnComponent` | Spawn point on the new map. Often absent |
| `SpawnInternalMapName` | Number of the destination map |
| `DialogBlock` | Transition dialog: `PromptBody`, a single `Action <button text>` with no braces, and dialog fields |
| `OpenMissionName` | Text shown for the transition, usually a map or mission name |

**`MapLink` blocks are not reliably in story order.** In 30 of 60 missions they are shuffled. For the real map sequence, list the `ComponentMapName` of every objective in order and collapse consecutive repeats. That sequence matches the set of links in every mission. In that order the first door is always external, and every later door is on the previous map.

## Components

`Name`, then `Component <id>` blocks. Dialog trees have a second argument, always `-1`: `Component 135 -1`.

### Types

| `Type` | Count | What it is |
|---|---|---|
| `OBJECT` | 31316 | Scenery or an interactive object |
| `ACTOR` | 19227 | One member of a `KILL` group |
| `KILL` | 3206 | An enemy or friendly NPC group |
| `DIALOG_TREE` | 2943 | A conversation |
| `CONTACT` | 2410 | A single NPC |
| `PATROL_POINT` | 2338 | A waypoint for a `KILL` group |
| `BUILDING` | 1372 | A building |
| `ROOM_MARKER` | 1228 | An invisible trigger volume |
| `WHOLE_MAP` | 463 | A map as a whole |
| *(no `Type`)* | 461 | The map's player spawn: exactly one per map, plus one `MISSION_RETURN` per file |
| `RESPAWN` | 236 | A respawn point |
| `PLANET` | 222 | A planet |
| `EXTERNAL_DOOR` | 57 | A door in the normal game world |

### Fields on every component

| Field | Meaning |
|---|---|
| `VisibleName` | Label (optional). Either typed by the author, or apparently filled in by the editor as `<asset name> #<n>`, such as `Asteroid - Rock XL 01 #1`. A character without one goes by the `DisplayName` of their costume |
| `Placement` | Where it is |
| `MapType` | `PREFAB_GROUND`, `PREFAB_INTERIOR`, `PREFAB_SPACE`, `SPACE`, `GROUND`, `INTERIOR`. Absent when not on a custom map |
| `When`, `HideWhen` | When it appears and disappears. Dialog trees have no `HideWhen` |
| `DisplayNameWasFixed` | Always `1` |
| `RoomDoor` | `-1` or absent |

### Fields by type

| Type | Fields |
|---|---|
| `OBJECT`, `BUILDING`, `PLANET`, `KILL` | `ObjectID`: stock asset number, usually negative |
| `PLANET` | `RingID` |
| `OBJECT` | `SoundEvent`: makes it a sound source |
| `ROOM_MARKER` | `VolumeRadius` |
| `KILL` | `ChildIDs`: its `ACTOR`s. `PatrolPoint`: its `PATROL_POINT`s, in order |
| `ACTOR` | `ParentID`: its `KILL` group |
| `PATROL_POINT` | `PatrolParentID`: its `KILL` group |
| `CONTACT`, `ACTOR` | `CostumeName`: a stock name, or `namespace:number` for a `Costume` in this file |
| `CONTACT`, `KILL` | `FSMRef` and `ExternVar`: behaviour |
| `OBJECT`, `KILL`, `ROOM_MARKER`, `DIALOG_TREE`, `BUILDING` | `InteractTriggerGroup`: `InteractText`, `InteractAnim`, `InteractDuration` |

The links between groups and their members agree in both directions in every file.

**A `KILL` group's side comes from its stock squad.** `ObjectID` is the number of the ready-made squad the author started from, and the mission's own side is `Faction` in `Project/RestrictionProperties`. Starfleet squads are friendly in Starfleet missions and Klingon squads in Klingon missions, whatever name or costumes they were given. The site's owner remembers it this way, and the exports agree: no known Starfleet squad is a kill target in a Starfleet mission, and no known Klingon squad in a Klingon one. The export never names the number. `scripts/build-squads.mjs` works out what it can from default names, authors' labels (`frn`, `hst`, `ext`) and kill targets, and writes `src/data/squads.json` and the readable [SQUADS.md](SQUADS.md).

Members of a group usually stand close together. When they are spread far apart, the group seems to be walking around the map.

`InteractDuration` is `UGC.DurationInstant`, `UGC.DurationShort` or `UGC.DurationLong`.

### Placement

**On a custom map:**

| Field | Meaning |
|---|---|
| `MapName` | Map number |
| `RoomID` | `-4370` on a map, `-1` for a dialog tree that isn't placed |
| `Position` | `x, y, z` with `y` as height. Absolute, including for group members. **If absent, it is 0, 0, 0** (inferred: some objectives target such components) |
| `Rotation` | Degrees around the vertical axis: 0 faces +z and 90 faces +x (inferred from people facing the consoles and tables next to them). One value looks like radians |
| `Snap` | `ABSOLUTE`, `TERRAIN`, `UNSPECIFIED`, `WORLDGEO`, `ROOM_ABSOLUTE`, `GEOMETRY`, or absent |
| `RoomLevel` | `-1` or absent |

Distances are probably in feet: the commonest `VolumeRadius` values, 16.4042, 13.12336 and 32.8084, are exactly 5, 4 and 10 metres.

Drawn from above with +x to the right and +z up, maps are probably the right way round. This can't be proved from the files; the author of "The Great Escape" looked at a map drawn that way and thought it was fine.

The game's own walls, rooms and terrain are not in the file. Only what the author added is.

**In the normal game world:** `ExternalPlacement 1`, `ExternalMap` (such as `Beta_Quadrant_001_Sector`) and `ExternalObject` (a door name, `WHOLE_MAP` or `MISSION_RETURN`).

### Triggers: When, HideWhen, ShowWhen

`When` and `HideWhen` are used on components, `ShowWhen` and `HideWhen` on dialog actions.

On components both are permanent once triggered. Something that appears or disappears while an objective is in progress stays that way after the objective is done (confirmed by the site's owner, a Foundry author).

| Trigger | Body | Fires |
|---|---|---|
| `MAP_START` | | Always there. The default for `When` and `ShowWhen` |
| `MANUAL` | | Never automatically. The default for `HideWhen` |
| *(none)* | `ObjectiveID` | While the objective is **in progress** (inferred, see below) |
| `OBJECTIVE_COMPLETE` | `ObjectiveID` | After the objective is complete |
| `OBJECTIVE_START` | `ObjectiveID` | When the objective starts (dialog trees only) |
| `MISSION_START` | | When the mission starts (dialog trees only) |
| `COMPONENT_REACHED` | `ComponentID` | When a `ROOM_MARKER` is entered |
| `COMPONENT_COMPLETE` | `ComponentID` | When a `KILL`, `OBJECT`, `BUILDING` or `DIALOG_TREE` is finished |
| `CURRENT_COMPONENT_COMPLETE` | | When this component is itself finished (`HideWhen` only) |
| `DIALOG_PROMPT_REACHED` | `DialogPrompt` blocks | When a dialog reaches a given prompt |

`DialogPrompt` contains `DialogID` (absent means this component) and `PromptID` (absent means the opening prompt). A trigger can have up to four.

**Why no trigger name means "in progress".** `OBJECTIVE_COMPLETE` is written out in full elsewhere, so the unnamed trigger must be something else. Components with the unnamed trigger are the target of that same objective 762 times. For `OBJECTIVE_COMPLETE` it happens 0 times in 2653, as you would expect, since a target that only appeared after its objective was complete could never be used.

For popups, a trigger on the same map fires once. A `DIALOG_TREE` placed on a map (it has a `MapName`) only applies on that map.

Some triggers carry a leftover body that doesn't match their name, such as `When MAP_START` with a `DialogPrompt`. Go by the name.

### Dialog trees

The opening prompt is written directly on the component. Later prompts are `Prompt <n>` blocks.

```
Component 135 -1
{
	Type DIALOG_TREE
	Placement { … }
	When { ObjectiveID  2 }
	PromptBody <&Thank you for coming [Rank]. …&>       opening prompt
	Action Continue
	{
		NextPromptID 1                                  go to Prompt 1
		ShowWhen MAP_START
		HideWhen MANUAL
	}
	PromptStyle Headshotstyle_Default_Military
	Prompt 1
	{
		PromptBody …
		Action "Accept the mission" { … }
	}
	ActorID 113                                         who is speaking
	ObjectiveID  2
}
```

(Shortened. Real files put each brace on its own line.)

An `Action` is a button, and its argument is the button text. With no argument, the game's default text is used (inferred).

- `NextPromptID n` goes to `Prompt n`. `-1` returns to the opening prompt (inferred). If absent, the dialog ends.
- `DismissAction 1` appears on some actions, probably a button that closes the dialog without completing it.
- 12 actions point to a prompt that doesn't exist, so handle that case.

Trees fall into these kinds:

| Kind | How to recognise it | Count |
|---|---|---|
| Objective conversation | Unnamed `When`, `ActorID`, `ObjectiveID` | 338 |
| Default conversation with an NPC | `IsDefault 1`, `ActorID`, unnamed `When` with `ObjectiveID -1` | 125 |
| Popup after an objective | `When OBJECTIVE_COMPLETE` | 1464 |
| Popup when an objective starts | `When OBJECTIVE_START` | 218 |
| Popup from something else | Any other `When` | 798 |

**The `-1` trap.** In the two objective popup kinds, the trigger always says `ObjectiveID -1`. The real id is in the component's own `ObjectiveID` field.

#### Dialog fields

| Field | Meaning |
|---|---|
| `PromptTitle` | Speaker name |
| `PromptBody` | Text |
| `PromptCostume` | Portrait, using a stock or custom costume |
| `PromptPetCostume` | Uses the player's bridge officer: `Tactical`, `Science` or `Engineering` + `_Space` or `_Ground` |
| `PromptStyle` | Portrait pose: `Headshotstyle_Default`, optionally with `_Military`, `_Happy`, `_Scared`, `_Angry`, `_Arrogant`, `_Sad` or `_Robotic` |

### Behaviour: FSMRef and ExternVar

`FSMRef` names the AI behaviour. Case varies, so `CombatUGC` and `Combatugc` are the same.

| `FSMRef` | Used by |
|---|---|
| `Ugc_Combat`, `CombatUGC`, `Ugc_Patrol`, `Ugc_Animate`, `Ugc_Timid`, `Ugc_Chat` | `KILL` |
| `NonCombatUGC`, `Ugc_Contact` | `CONTACT` |

Its settings are `ExternVar` items:

```
ExternVar Amb_Idleanim
	Type ANIMATION

	SpecificValue
		Type ANIMATION
		StringVal Scan_Object
	End
End
```

| Variable | Type |
|---|---|
| `Amb_Wanderactive`, `Amb_Chatactive`, `Amb_Jobactive`, `Amb_Maxwanderpath` | `INT` |
| `Amb_Wanderspeed`, `…duration`, `…weight`, `…distance`, `…idletime` | `FLOAT` |
| `Amb_Chatduration`, `Amb_Chatweight`, `Amb_Idleduration`, `Amb_Idleweight`, `Amb_Jobduration`, `Amb_Jobweight` | `FLOAT` |
| `Amb_Chatanim`, `Amb_Idleanim`, `Animation`, `Bubble_Animation` | `ANIMATION` |
| `Amb_Chattext`, `Bubble_Text`, `Overridecombat_Attack_Saytext` | `MESSAGE` |
| `Patrol_Speed` | `STRING` |

Read `IntVal` for `INT`, `FloatVal` for `FLOAT` and `StringVal` for the rest. Some items also carry a second value field; ignore it. An `ExternVar` with no `Type` is unset.

An export can contain several variable sets left from behaviours the author tried earlier, so a variable being present doesn't mean the current `FSMRef` uses it.

## Costume

| Field | Meaning |
|---|---|
| `Name` | `namespace:number`, the target of `CostumeName` and `PromptCostume` |
| `DisplayName`, `Description` | Author's labels. `Description` is optional |
| `CachedPlayerCostume <name>` | Block with the full appearance |
| `PlayerCostume [source]` | Almost the same block again |
| `Region` | `1` or `2` |
| `Allegiance` | `Allegiance_Starfleet`, `Allegiance_Klingon` or `Allegiance_Romulan` |

Both costume blocks contain `Skeleton`, `Species`, `CostumeType`, `BodyScale`, `Height`, `Muscle`, `Stance`, `ColorSkin` (red, green, blue, alpha), and:

- `ScaleValues <name> <amount>`, repeated, one per body slider. A missing amount means 0.
- `RegionCategory <region> <category>`, repeated.
- `Part { … }`, repeated, one per body slot: `Bone`, `Geometry`, `Material`, four textures, `Color_0` to `Color_3`, `ColorLink`, `MaterialLink`, and the blocks `Movable` (scars and tattoos), `TextureValues` and `CustomColors` (always empty). Most slots are `None`.

Ships are costumes too, with a `Ship_…` skeleton.

Costumes are 64% of all the text in these exports. If you only want the story or the maps, skip these blocks.

## Defaults

Left-out fields generally hold their default. These matter most:

| Missing | Means |
|---|---|
| `IntVal` or `FloatVal` with a `Type` | 0 |
| `Rotation` | 0 |
| `Position`, when there is a `MapName` | 0, 0, 0 |
| Component `Type` | Player spawn, or `MISSION_RETURN` |
| `When` trigger name | Objective in progress |
| `NextPromptID` | End of dialog |
| `DialogID` | This component |
| `PromptID` | Opening prompt |
| `MinLevel` | No minimum |

## Names worth recognising

The format has no fields for these, but the names give them away.

| Look for | Tells you |
|---|---|
| Stock map name | `Ugc_Interior_Caves_02` is a cave; `Space`, `System` or `Sector` is a space map. Not reliable: `Ugc_Kfr_Korvat_Ground` is a building interior |
| `Forcefield - …` | A barrier, usually removed by a `HideWhen` once a console is used |
| `Invisible Wall - …`, or "invisible" in the label | A hidden blocker, or an unseen object for the player to interact with |
| `<Room> Wall 1`, `<Room> Wall 2` | Author-made room edges, with a gap between them for a door. Beware of props like `Console - Klingon Ship Wall M 01`, which are not walls |
| Several objects with one name and position | One thing in different states, swapped by triggers. In "The Great Escape" the USS Duthie is three objects |
| `Fog`, `Gas Cloud`, `Energy Cloud`, `Bug Swarm`, `Mound` | Scenery and effects |

## Differences from the old site's parser

The old site's `StarbaseUGC.Foundry.Engine` (not in this repository) reads enough for the mission pages, but these results shouldn't be relied on. They come from reading its code, not from running it.

1. **Unnamed triggers are treated as `OBJECTIVE_COMPLETE`.** The evidence above says "in progress", so it reports those components as appearing one step late.
2. **Repeated fields are dropped after the first.** This loses `ScaleValues`, `RegionCategory` and `Sky` entries.
3. **`ExternVar` data is lost.** The code looks for `ExternalVar`, which never occurs, and the branch for it is empty. The contents are read as loose fields on the component.
4. **`Children` objectives have no type of their own**, so parallel objectives come out as generic objects.
5. **`MapLink` order is used as is**, though it is shuffled in half the missions.
6. **Escapes** other than `\n` are left in the text. Separately, `FormatDescription` in `MissionExportHelper.cs` leaves a trailing `"` on quoted descriptions.

## Open questions

- What `Region`, `RoomDoor`, `RoomLevel` and the `Snap` modes do exactly.
- `Block` (an empty block on most kinds of component, but never dialog trees, in 9 missions) and `BlockIndex` (a number from 1 to 9 on 169 dialog trees). These may be leftovers from an older version.
- What a `DialogPrompt` means when its `DialogID` isn't a dialog tree (110 cases).
- Which asset many `ObjectID`s and all `RingID`s refer to. Labels of the form `<asset name> #<n>` name 458 of the 1,993 ids used by objects, buildings and planets, covering 35% of those placed. Of the 164 ids labelled this way in two or more missions, 161 have the same name in all of them.
- Whether a trigger with several ids needs all of them or any one. The browser game assumes any.
- 175 components use a costume from another project's namespace, and those costumes aren't in the file.
- The third `BodyScale` number and the two extra `Sky` numbers.
