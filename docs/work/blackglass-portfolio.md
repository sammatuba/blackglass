# Blackglass release checks

Blackglass runs at the root of https://blackglass.sammatuba.com on Cloudflare Workers. The GitHub Pages instructions in the older control center record describe an earlier deployment.

Run `npm test`, `WORKERS_CI=true npm run build` and `npm run assets:budget`. The tests include a small asset fixture, so they also run before the first build.

Use Wrangler to serve the local build. Set `STORY_URL` to the local origin with a trailing slash and run `node scripts/check-offline.mjs` and `npm run check:story`. Check both desktop and phone playthroughs. The offline check exercises the hub policy, the six embedded games and access to fonts, credits and license terms after a disconnect.

Run `wrangler deploy --dry-run` from the project root to check the upload. After an approved release, repeat the story check with the public origin.
