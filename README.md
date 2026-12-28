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
| `missions.json` | The missions. Exported by `scripts/export-data.ps1`. |
| `series.json` | Series in story order, collections, and missions with a version for each faction. Uses mission links. |
| `top-images.json` | Images approved for the random picture at the top of the home page. |
| `image-overrides.json` | Main image and crop position for missions where the default doesn't work. |
| `deleted-videos.json` | YouTube videos that no longer exist, left out by the export script. |
| `images.json`, `credits.json` | Written by `npm run images`. Don't edit these. |

## Adding images to a mission

1. Put the files in `../AddedImages/<mission id>/`. The id is in `missions.json`.
2. If they need a credit, add an entry to `../AddedImages/credits.json`.
3. Run `npm run images`, then commit the changes.

The script reads originals from `../MissionImages` and `../AddedImages`, which aren't in this repository, and writes web-sized copies to `public/images`.
