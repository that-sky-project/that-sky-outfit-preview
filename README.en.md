[中文](README.md) | English

# Sky Wardrobe · Sky: Children of the Light outfit studio — setup guide

## What this is
A fully static website: open the page in a browser to view a Sky character and
change between 121+ outfits (body / shoes / mask / face / neck / hair / hat /
headwear / cape / props — 10 categories, 1,335 items). All models and icons are
packaged with the site, so **visitors do not need to install an APK or import
any files**.

> Note: the current page hides the props/furniture category and shows 9 wearable
> categories.

## Quick deployment (1Panel)
1. Upload the entire `SkyWardrobe` directory (or the `SkyWardrobe` directory
   extracted from this zip) to the **static website** directory in 1Panel (for
   example `Websites → Create website → Static website → Upload directory`).
2. Point the site root to `SkyWardrobe/`; the entry file is `index.html`.
3. Open `https://your-domain/`. No Node, PHP or database is required.

## Local preview
```bash
cd SkyWardrobe
python -m http.server 8399
# Open http://127.0.0.1:8399/index.html in a browser
```

The optional Playwright tests require Node:

```bash
npm install
npm run test:e2e
```

## Features
- **Outfit swapping:** use the 10 categories on the right → click an item to wear
  it on the 3D character; the search box filters items; the grid scrolls through
  the full category. (The current page hides the props/furniture category and
  shows 9 wearable categories.)
- **Language:** switch between English / Deutsch / 中文 in the header. The choice
  is saved in `localStorage` and the `lang` URL parameter.
- **Environment lighting:** the top 🌗 button cycles Dawn / Day / Afternoon /
  Night in-game lighting.
- **Custom lighting:** the top ☀ button opens a panel for background colour,
  ambient light, key light (colour, intensity, azimuth, elevation) and fill
  light. Changes apply immediately; the panel can sync the current preset or
  reset.
- **Export:** the top `OBJ` button packs `model.obj` + `model.mtl` + textures
  (zip); `GLB` exports a texture-bearing glTF binary with the current pose baked
  (ready for Blender/3D tools); `PMX` exports an MMD PMX model with bones (zip).
- **View:** ⟳ toggles rotation, ◎ resets the view, ⛶ toggles portrait/landscape;
  drag to rotate, scroll to zoom, right-drag to pan.

## Data notes (updated 2026-09-09)
- All icons were re-cropped from the **official vithai.xyz atlas
  (UIPackedAtlas 1-41)** and match the online reference pixel-for-pixel; classic
  cape colour variants are tinted from game data (matching the worn model colours).
- The icons and models of the 1,335 items correspond one-to-one (same
  `OutfitDefs.json` data source).
- Data sources: Sky Steam client / official APK extraction + the vithai.xyz
  atlas.

## Directory structure
```text
SkyWardrobe/
├─ index.html          Entry point (layout/styles/buttons)
├─ README.en.md        English README
├─ js/
│  ├─ i18n.js          Language loading and static text replacement
│  ├─ wardrobe.js      Main logic (categories/grid/wearing/search)
│  ├─ mesh.js          Game .mesh decoder (LZ4 + skeleton)
│  ├─ sky-core.js      Character build/materials/lighting
│  ├─ exporter.js      OBJ/GLB/PMX export
│  ├─ features.js      Lighting panel/category rail scroll/export bindings
│  └─ three.min.js etc.
├─ data/
│  ├─ outfitdefs.min.json   1,335 item definitions (name/icon/mesh/dye)
│  ├─ locales/              en / de / zh-CN language files
│  └─ textures/             Character textures
├─ meshes/             1,029 model files (.mesh)
├─ icons/              1,252 item icons (PNG)
├─ tests/              Playwright end-to-end tests
└─ LICENSE             MIT license
```

## License and asset notice

The project code is MIT-licensed; see `LICENSE`. Sky: Children of the Light
game assets belong to thatgamecompany. This is an unofficial fan tool; public
hosting and redistribution must be assessed by the operator.
