# STO Foundry Archive

A static archive of player-made Star Trek Online Foundry missions, built with [Astro](https://astro.build) and published at https://stofoundry.zorbane.com.

## Working on the site

```
npm install
npm run dev      # local preview with live reload
npm run check    # type check
npm run build    # writes the finished site to dist/
npm run preview  # serves dist/
```

Pushing to `main` publishes the site through GitHub Pages (`.github/workflows/deploy.yml`).

## Content

Everything comes from files in `src/data`, so the old database isn't needed.

| File | What it holds |
|---|---|
| `missions.json` | The missions. This is the master copy, so edit it directly. |
| `series.json` | Series in story order, collections, and missions with a version for each faction. Uses mission links. |
| `top-images.json` | Images approved for the random picture at the top of the home page. |
| `image-overrides.json` | Main image and crop position for missions where the default doesn't work. |
| `images.json`, `credits.json` | Written by `npm run images`. Don't edit these. |

`npm run build` first runs `npm run check-data`, which stops the build if a field is missing, a link is used twice, an image file is missing, or similar.

## Adding a mission

1. Add an entry to `missions.json`, using the next free id from 10001 up. Lower ids belong to the old database.
   - `link`: the page address, such as `the-great-escape`
   - `crypticId`: the Foundry id without `ST-`, or `""` if unknown
   - `faction`: 0 Federation, 1 Klingon
   - `length`: 0 under 15 min, 1 15–30 min, 2 30 min – 1 hr, 3 1–2 hrs, 4 over 2 hrs
   - `minLevel`: 1 for any level
   - `videos`: YouTube video ids
   - `images`: `[]`, because new images go in `../AddedImages` (see below)
2. If it's part of a series, add its link to `series.json`.
3. Run `npm run check-data`, then commit and push.

`scripts/create-mission-form.gs` creates the Google Form authors can use. Its address goes in `MISSION_FORM_URL` in `src/lib/data.ts`.
## Playable missions

Every mission that has an export can be played in the browser from its page. `src/data/playable.json` lists them by id, with settings the export can't tell us, such as which squads are friendly. A `problem` is shown under the play button, for a mission that can't be finished.

```
npm run squads     # rebuild the list of stock squads, docs/SQUADS.md, after correcting it
npm run playable   # rebuild public/play/*.json from ../MissionExports
npm run test:play  # play each one from start to finish and report where it gets stuck
```

Raise a mission's `version` when its data changes, so that old saved games are not loaded. The game itself is in `src/play`, and the export format is described in [docs/FORMAT.md](docs/FORMAT.md). To continue this work, start with [docs/HANDOFF.md](docs/HANDOFF.md).

## Adding images to a mission

1. Put the files in `../AddedImages/<mission id>/`. The id is in `missions.json`.
2. If they need a credit, add an entry to `../AddedImages/credits.json`, such as `"10001": { "uploader": "Name", "files": ["bridge.png"] }`. Use a list of entries if several people sent images.
3. Run `npm run images`, then commit the changes.

The script reads originals from `../MissionImages` and `../AddedImages`, which aren't in this repository, and writes web-sized copies to `public/images`.
