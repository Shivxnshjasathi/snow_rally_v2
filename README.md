# POLAR DRIFT — Open-world winter rally

A browser rally game built with three.js (WebGL 2), with three maps: Snow & Ice, Dirt & Mud, and City. It's a static site: there is no backend and no build step. Host the folder on any static host or CDN and it scales to any number of players.

## Run locally

```bash
cd endless_snow_rally
python3 -m http.server 8765
# open http://localhost:8765
```

Opening `index.html` directly (`file://`) also works because it uses `models/assets.js`, but a local server is recommended.

Useful URL flags:

- `?q=low|medium|high|ultra` forces a quality preset.
- `?touch` forces the mobile controls.
- `?nosw` skips the service worker.
- `?debug` exposes `window.__rally`.

## What gets deployed

| Path | Purpose |
|---|---|
| `index.html` | The whole game: code, shaders, UI |
| `models/` | 3D models (GLB, Draco) and the Draco decoder |
| `icons/`, `manifest.webmanifest` | Install-to-home-screen (PWA) icons and metadata |
| `sw.js` | Service worker: caches models and engine files so repeat visits load instantly and work offline |
| `og-image.jpg` | Preview image for social media and chat links |
| `_headers`, `netlify.toml`, `vercel.json`, `nginx.conf`, `Dockerfile` | Hosting configs: caching and security headers |

`models/assets.js` is only used for `file://` play. Web players never download it, and the Docker image removes it.

The engine (three.js, EZ-Tree, three-pinata) loads from the jsDelivr CDN at pinned versions.

## Hosting (pick one)

### Option A — Cloudflare Pages (recommended: free, unlimited bandwidth, global CDN)

1. Push this folder to a GitHub repo.
2. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Connect to Git** and pick the repo.
3. Use framework preset **None**, leave the build command empty, and set the output directory to `/` (or the folder name if the repo contains more than the game).
4. Deploy. `_headers` is applied automatically.
5. Optional: add your own domain under **Custom domains**.

No Git? Run `npx wrangler pages deploy . --project-name polar-drift`.

### Option B — Netlify

- Drag and drop the folder at <https://app.netlify.com/drop>, or
- run `npx netlify-cli deploy --dir . --prod`.

`netlify.toml` and `_headers` are picked up automatically.

### Option C — Vercel

Run `npx vercel --prod` in this folder. `vercel.json` sets the cache headers.

### Option D — GitHub Pages

Push to GitHub, then go to **Settings → Pages → Deploy from branch → main / root**. GitHub Pages ignores `_headers`, but the game works the same.

### Option E — Your own server (Docker + nginx)

```bash
docker build -t polar-drift .
docker run -d -p 8080:80 --restart unless-stopped polar-drift
```

Put it behind a CDN (for example Cloudflare's free plan) for heavy traffic.

## Handling load

- Everything is static. Each visit downloads about 8–10 MB of models plus about 1 MB of engine code from the CDN once.
- With the service worker and cache headers, repeat visits download almost nothing.
- A CDN host (options A–C) serves this from edge caches worldwide, so 10 players or 100,000 players cost the same effort.
- `index.html`, `sw.js` and the manifest are `no-cache`, so a new deploy reaches players on their next visit.
- Models and icons are cached for 7 days. **If you change a model, also bump `VERSION` in `sw.js`.**

## Performance and mobile

- The **Auto** quality preset picks Low or Medium on phones and High on desktop, based on device memory and CPU cores. Players can override it in **Settings → Graphics**.
- **Dynamic resolution** lowers the render scale when FPS drops below about 48 and raises it again when there is headroom.
- On touch screens the game shows on-screen controls, goes fullscreen and locks to landscape on Android, and shows a "rotate your phone" prompt in portrait.
- On iPhone, use **Share → Add to Home Screen** for fullscreen play.

## After deploying

1. Replace the relative `og-image.jpg` in `index.html` (`<meta property="og:image">`) with the full URL, for example `https://your-domain/og-image.jpg`. Social sites need an absolute URL.
2. Test in [PageSpeed Insights](https://pagespeed.web.dev/) and on a real phone.

## Credits

- Ferrari 458 model: vicent091036 (three.js examples).
- Trees, rocks and some vehicles: Kenney.nl (CC0).
- Procedural trees: EZ-Tree, and fracturing: three-pinata, both by Dan Greenheck (MIT).
- Photoscanned rocks, fire hydrant, trash can and bench: [Poly Haven](https://polyhaven.com) (CC0), optimised with gltf-transform (`models/ph/`).
- Pedestrian character: three.js example model `Soldier.glb` (originally from Adobe Mixamo, `models/people/`).
- Player and traffic cars (CC BY 4.0, modified; see `models/real/`):
  - Fiat Uno 1994 by Elite engineer
  - Peugeot 206 by Alvier
  - 2022 Peugeot 308 by kevin (ケビン)
  - VinFast VF3 by Hoàng Huy
