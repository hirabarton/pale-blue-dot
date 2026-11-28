# Pale Blue Dot

An Earth drawn in dots. A single-page, interactive globe that renders Natural
Earth land as a stipple of points on a canvas and rotates it with D3's
orthographic projection.

**Live demo:** https://hirabarton.github.io/pale-blue-dot/

This is a lean repackaging of an archived Next.js/v0 experiment
(`wireframe_dot_matrix_globe`). The original shadcn/Tailwind scaffolding was
removed, the land data was vendored, and the renderer was tightened up so it
runs as a static site.

## Features

- **Dot-matrix Earth** — land sampled into ~13k points, projected every frame.
- **Real rotation** — drag to spin; the globe keeps its momentum for a moment
  and then resumes a slow auto-rotation.
- **Zoom** — scroll over the globe to scale the projection.
- **Graticule and coastlines** — faint reference lines behind the stipple.
- **Far-side culling** — only dots on the visible hemisphere are drawn.
- **Responsive** — the canvas resizes with its container and respects
  `prefers-reduced-motion` (no auto-rotation).
- **No network calls at runtime** — land data is bundled at build time.

## Stack

- Next.js App Router (static export)
- D3 geo (`geoOrthographic`, `geoPath`, `geoContains`)
- HTML canvas

## Run locally

```sh
npm install
npm run dev
```

Open <http://localhost:3000>.

## Build

```sh
npm run build
```

The static site is written to `out/`. For GitHub Pages the build is run with
`NEXT_PUBLIC_BASE_PATH=/pale-blue-dot` so asset paths line up with the project
site; see `.github/workflows/pages.yml`.

## Data

Land outlines come from [Natural Earth](https://www.naturalearthdata.com/)
1:110m land (public domain), via the
[martynafford/natural-earth-geojson](https://github.com/martynafford/natural-earth-geojson)
mirror. The file is vendored in `data/land-110m.json`.

## License

MIT — see [LICENSE](LICENSE).
