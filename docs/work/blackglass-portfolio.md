# Blackglass release checks

Blackglass runs at the root of https://blackglass.sammatuba.com on Cloudflare Workers, and under `/blackglass/` on GitHub Pages. Each needs its own build. The README says how to make both.

Run `npm test`, `WORKERS_CI=true npm run build` and `npm run assets:budget`. The tests include a small asset fixture, so they also run before the first build.

Serve that build with `npx wrangler dev --local --port 8787`. Run `node scripts/check-offline.mjs`, which opens every window under the real headers, online and offline, and the six older games. Then set `STORY_URL=http://127.0.0.1:8787/` and run `npm run check:story` and `npm run check:family`. They play on a phone and a desktop.

Run `npx wrangler deploy --dry-run` from the project root to check the upload. After an approved release, run `LIVE=1 STORY_URL=https://blackglass.sammatuba.com/ node scripts/check-offline.mjs`.
