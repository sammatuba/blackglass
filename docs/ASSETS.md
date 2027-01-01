# Asset Sources

Where visual assets come from, what each source is good for, and the rules for using them.

## 1. Kitbitz illustration catalog — scene & decor art

*Not used by anything that ships since December 2026, when the hub and Scam Radar were retired. Kept as a source for later.*

- **What:** 2,043 hand-drawn illustrations in 13 themed kits (interior, city, cyberpunk, space, medieval, nature, pirate, western, winter, halloween, dungeon, ruins, barbieland). Editable **SVG** with PNG fallbacks.
- **License:** CC0 1.0 (public domain) — no attribution required, safe to ship.
- **Access:** MCP server at `https://mcp.kitbitz.art` (Streamable HTTP, no auth, read-only). Tools: `search_illustrations`, `get_illustration`, `find_related_illustrations`, `curate_scene`, `prepare_asset_pack`. Catalog docs: https://kitbitz.art/docs/mcp
- **Download flow:** `search_illustrations` → pick `assetId` → `prepare_asset_pack` with the IDs → fetch each file's `sourceUrl` (e.g. `https://assets.kitbitz.art/kits/interior-kit/ArmchairBack-Textile-V-M-Pink700.svg` — note: no `@2x` suffix on SVG URLs). Store in `src/assets/kitbitz/` keeping the catalog `assetId` in the filename or an index file.
- **Best fits for us:**
  - `interior-kit` (281 assets): home furniture, lamps, plants, books, kitchen — family-home scene vignettes for Scam Radar case files (the sala, the bedroom desk).
  - `city-kit` (115): streets, storefronts, bus stops, signs — "outside world" backdrops (courier/customs case, bank-establishment moments).
  - `cyberpunk-kit` (157): tech panels, neon accents — decorative touches on the TRAIN pillar cards.
- **Not a fit:** modern device vocabulary (no phones, laptops, envelopes, chat bubbles) — the feed/case UI stays CSS-built; and diegetic scam artifacts (news thumbnails, deepfakes) must come from the Gemini pipeline so they read as *synthetic media*, not illustration.

## 2. Gemini image pipeline — diegetic artifacts (authoring-time only)

- **What:** the "convincing-but-flawed" AI images characters are fooled by (clickbait thumbnails, AI "proof" photos, deepfake stills), each with planted flaws a careful player can find.
- **Where:** `play/blackglass-phones/gen-images.mjs` + `assets/manifest.json`. Prompts can be run two keyless ways: through the ChatGPT UI from the worksheet (`play/blackglass-phones/GENERATE-VIA-CHATGPT.md` — how the 7 were made) or locally with open models (`research/ai-visual-workflows-2026.md` §6). After files land in `assets/`: `node gen-images.mjs --emit` then `node scripts/sync-artifacts.mjs`. The runtime keeps CSS fallbacks either way.
- **Status:** all 7 anthology artifacts generated 2026-09-06 via the ChatGPT worksheet, tells verified, committed. Next register upgrade when wanted: AI-video artifacts (research note §2.1).

## 3. Typography & chrome

- Fonts are **self-hosted** via @fontsource packages (no Google Fonts CDN — PWA offline requirement).
- The three hands in Turnover's logbook are pen strokes traced from **Reenie Beanie**, **Covered By Your Grace** and **Patrick Hand** (all SIL Open Font License) with `scripts/hands/`. The fonts themselves aren't shipped.
- Iconography: inline SVG in-repo (stroke icons, currentColor) — no icon-font dependency.
- App icons/PWA art: generated locally by `scripts/make-icons.mjs` (zero-dep PNG writer).

## 4. The building: drawn in code

Every window, room and person in the eight stories is an SVG drawn in the project: `src/tower/scenes.tsx` for the windows, and each story's own folder for what's behind them. No picture files, so there's nothing to license and they stay sharp on any screen.

Voices, room tone and small sounds are listed take by take in `craft/night-voices/PROVENANCE.md`, and Dead Air's in `play/blackglass-phones/voice/PROVENANCE.md`. All of them are AI-generated. Nobody real was recorded or cloned.

## 5. Dead Air paper illustrations (off the screen since January 2027)

*Dead Air is drawn like the rest of the building now, so these aren't shown in it and nobody downloads them. The files are kept in `craft/dead-air/paper/`, and the paper version of its screens is in git before January 2027.*

The requested paper style for Dead Air uses a limited exception to the catalog rule below, under the project owner's grant of creative freedom. The illustrations were generated for this episode with OpenAI image generation. They carry no claim of CC0 licensing. The family snapshot and the court image in the club post share the same visual language as the rest of the fiction. Neither is a test of whether a player can spot synthetic imagery. The existing synthetic voice, evidence and teaching materials retain their own provenance.

| File | Subject and source |
| --- | --- |
| `paper-street.webp` | Original text prompt for the aunt in Manila at night. Establishes the character and palette. The cover. |
| `paper-merly.webp` | The bottom scene of a second generation using the street illustration as reference. The background of the photo Merly sends from her shop. |
| `paper-morning.webp` | Breakfast, from a third generation using the first two outputs as references. Always cropped so Renz and Tita aren't side by side: they're nephew and aunt, and the whole picture makes them look like a couple. |
| `paper-pandesal-day.webp`, `paper-pandesal-dawn.webp` | The same window by day and at dawn, made from the picture below with `scripts/light-pictures.mjs`. The same script burnt the pandesal in `paper-morning.webp`. No credits spent. |
| `paper-pandesal.webp` | The aunt's wallpaper: burnt pandesal and coffee on a windowsill. Made with `gpt-image-2.5-sunburst` through ElevenLabs on 2026-12-22, with `paper-morning.webp` as the style reference. |
| `craft/dead-air/paper/` | The old paper-cut pictures, texture and masks, made for the project. Retired on 2027-01-01 and not shipped. |

The WebP assets are local exports at quality 87. No outside reference photos were supplied. The image tool did not expose a model version or seed. See [desktop](work/dead-air-papercut/cover.webp), [mobile](work/dead-air-papercut/mobile.webp), [phone](work/dead-air-papercut/phone.webp) and [breakfast](work/dead-air-papercut/breakfast.webp) previews.

The six exercises are drawn in code too. The one exception is `/look`, whose pictures are the generated artifacts from section 2, plus one real clip (`blazer.webm`: public-domain VOA footage, cut down to the jacket, with no face, name or sound).

## Rules

1. Every third-party asset ships with its license noted in an `ASSETS.md`-style manifest next to the files.
2. Kitbitz SVGs may be recolored/scaled freely (CC0) — keep the original catalog `assetId` in metadata for provenance.
3. Diegetic artifacts stay on the open-generation pipeline (hosted UI/API, agy CLI with Google AI Pro OAuth, or open local models — the distinction in `research/ai-visual-workflows-2026.md` is about register, not vendor); scene/decor art is drawn in code or comes from Kitbitz/CC0, except for the original Dead Air artwork listed in section 5. Never swap them — the distinction *is* the pedagogy.
4. Every regenerated diegetic artifact records `model` + `seed` on its manifest entry (the 2026-09-06 chat-UI batch is recorded once, in the manifest's top-level `provenance` note — exact per-image model unrecorded).
5. Tell survival is audited, not assumed: every regen ends with an E1 pass (`docs/tell-survival-baseline.md` method) before `npm run assets:sync`.

## CREDITS — synthetic-media disclosure

**The synthetic media in BLACKGLASS is synthetic, and that is the lesson.** All
diegetic artifacts (the clickbait thumbnails, the "Dr. Anita" presenter, the accident
"proof photo", the Tito Ador deepfake (its file is still `tito-mike-deepfake`), the voice notes) were generated with AI at
authoring time. Every depicted person, voice, journal, agency, and URL is fictional;
every artifact carries deliberately planted flaws. The game never lists them on
screen: a player finds them by looking, or somebody in the story mentions one.
The Dead Air voices are the exception: they carry no planted flaw, because a good clone
doesn't have one. Calling back is what catches it.
No real person's likeness or voice is used or imitated; cloned voices in the fiction
are synthesized from synthetic references only. This disclosure ships with the game —
mirroring the 2026 AI-disclosure norm — because a media-literacy game that hid its own
synthetic media would fail its own exam.
