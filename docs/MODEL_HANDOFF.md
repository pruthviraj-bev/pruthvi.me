# 3D model handoff — for Codex (owner continues with Codex from here)

## Read this first (state as of latest owner review round)

All Phase 1 + Phase 2 model work is committed on `main`:
`7e88435` (full site + collection), `87aea72` (smooth scrolling),
`714cd1d` (regenerated check recordings), plus this handoff update.
Working tree clean except gitignored `screenshots/**/video/` dumps.
Owner continues development with Codex; OpenCode was 3D artist.

**Current story state (owner-approved revisions, all verified by
`story-check.mjs` + `esp-check.mjs` on the production build):**

- Phase 1 RC car/motor/propeller and Phase 2 ESP32/radio/box/embedded/
  software models, gallery (`/prototype/model-gallery/`) and regenerated
  mobile stills are as documented below.
- **No cuts:** the RC→radio handoff at global p=.34 is continuous. The
  expansion motor/propeller start at the exact transform BrainScene ends
  on (pos (.6,1.7,0), scale 1.55, rotY .28, blade angle .75π constant);
  the car shell/chassis (motor hidden) exits frame right/back until
  p=.385 while the radio flies in from back-left (−3.5,3.0,13 → 0,1.8,8,
  phase .34–.385) and settles. Camera pos/target/FOV matched at .34
  (expansion fov now 34+6·phase(p,.34,.76)).
- **Motor ends in the box:** salvaged motor+propeller travel to the
  collection box, descend inside (scale .48) and hide at p<.515 as the
  lid closes. No connection tubes and no travelling pulse sphere remain
  anywhere (deleted from `expansion.ts`).
- **Display is animated text, not video:** `esp32-project.ts` owns a
  deterministic 512² canvas texture ("HI," / "LOL" + drawn laughing face)
  redrawn from `assemble(t)` (letters bounce while powering on via
  phase(t,.86,.94), settle at t=1). The `<video>` element, quad match-cut
  overlay and BrainScene `setTexture` video path were removed from
  `brain-story.astro/.ts` and `BrainScene.tsx`; `StoryInput.video` is
  gone. `screenQuad()`/`setTexture()` remain on the model. The kid-dance
  loop prepared by `prepare-display-video.py` and the older cat loop are
  unreferenced files still on disk in `public/prototype/brain/esp/`
  (rights unresolved — do not publish). `esp-check.mjs` was updated
  (no-video-element, powered-display, idle assertions).
- **Breadboard entrance:** slides/rises in from below-left
  (−5,−4.5 → 0) over assemble phase 0–.22; board/LCD/buttons also drift
  from the box direction (−x). Final assembled transforms unchanged.
- **Pacing:** film is 2400svh desktop / 2000svh mobile
  (`brain-story.css`). Propeller attach window widened
  (phase .855–.955, spin .925–1 × .75π) in `BrainScene.tsx`.
- **Smooth wheel scrolling:** `brain-story.ts` exponentially eases
  progress toward the scroll target (small deltas glide ~120ms, settled
  snapped at <.0004; jumps >.02 — keyboard/seeks/restore — snap
  instantly; disabled under reduced motion). Deterministic checks
  unaffected (they seek, which snaps).

**Contracts Codex must not break** (unchanged since Phase 1/2 unless noted):
model return shapes and group names/bases/pivots in the sections below;
`esp32-project` `assemble()` windows + screenMaterial power behaviour;
`screenQuad()` constants. Cinematic files now shared-edit territory per
owner direction (expansion/BrainScene/brain-story were touched for the
revisions above) — keep edits surgical and re-run both check suites.

**To verify locally:** `npm run build`, serve `dist/` on 8765, then
`CHROME_BIN=$HOME/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome node scripts/brain/story-check.mjs`
and `... esp-check.mjs` (both pass at handoff). Dev server:
`npm run dev -- --host 127.0.0.1 --port 4321`, routes `/prototype/brain/`,
`/prototype/brain-story/`, `/prototype/model-gallery/`.

---

## Phase 1 detail (historical)

Before/after captures: `screenshots/model-redesign/before/` vs
`screenshots/model-redesign/after3/` (hero, side, front, top, exploded 50/100,
orbit close-up, motor hero/side/front, motor+propeller). Same inspector,
angles and lighting for both sets, so differences are model-only.

## Files changed (artist-owned only)

| File | Change |
| --- | --- |
| `src/lib/models/rc-car.ts` | Full redesign of `createPropeller`, `createMotor`, `wheel`, chassis/shell/battery/receiver/bumpers interiors and details. Public API unchanged. |
| `src/lib/models/palette.ts` | Material standard (below). Existing keys/colours preserved; `metal` roughness .28→.34, `rubber` .84→.92, `glass` richer tint — ESP32/narrative models inherit these subtly. |
| `src/lib/models/geometry.ts` | New coachwork stations (span unchanged), `bodyPoint` exponents (.28/.40 → .34/.46), tube radialSegments 8→7, coachwork ring count 21. Only `rc-car.ts` uses `coachwork`/`bodyPoint`/`glazing`. |
| `screenshots/model-redesign/` | Before/after capture sets. `scripts/brain/check.mjs` + `story-check.mjs` also regenerated their own `screenshots/brain*` captures from the new models. |

Not touched: `BrainScene.tsx`, `ModelViewer.tsx`, `timeline.ts`, `expansion.ts`,
`brain-story.ts`, `esp32-project.ts`, `narrative.ts`, all pages/styles.

## Public interface (unchanged — no migration needed)

```ts
createRCCar(): { root, setExplosion(value:0..1, attach=0), dispose(),
                 materials, motor, propeller }   // motor/propeller = named groups in root
createMotor(materials): Group   // name 'motor', shaft axis local Z, shaft exits −Z, tip z≈−.80
createPropeller(materials): Group // name 'propeller', disc in XY, spins around local Z
```

`setExplosion` semantics unchanged: shell smoothstep(0,.55) with rotZ −.08·f;
all other parts smoothstep(.12,1); `propeller.visible = attach>0`,
`propeller.position.z -= .85·(1−attach)` on top of its base. BrainScene and
ModelViewer override transforms exactly as before (verified live, below).

## Stable component groups (root children, bases, explosion offsets)

| Name | Base position | Offset @1 | Notes |
| --- | --- | --- | --- |
| `chassis` | [0,0,0] | [0,0,0] | plate, belly pan, spine/drivetrain, towers, coil-over shocks, diffs |
| `shell` | [0,0,0] | [.15,1.75,0], rotZ −.08 | coachwork, glazing+trim, arches, fascia, wing, mirrors, stripe |
| `bumpers` | [0,0,0] | [−.15,−.10,0] | wrap-around plan-outline bumpers, chrome overriders |
| `battery` | [−.50,.91,0] | [−.48,.48,−.10] | cell tubes now visible on top |
| `receiver` | [.57,.91,0] | [.64,.72,−.12] | board, ESC fins, servo, crystal, antenna lead |
| `motor-mount` | [1.30,.94,0] | [.28,.20,.05] | plate, uprights, slots, screws |
| `motor` | [1.30,1.17,0] | [1.10,.88,1.35] | BrainScene repositions/scales in story |
| `connecting-wires` | [0,0,0] | [.05,.20,−.25] | battery→board→motor leads (endpoints unchanged) |
| `axle-front`/`axle-rear` | [∓1.4/1.32,.64,0] | [x·.14,−.12,0] | axle tube + hex hub adapters |
| `wheel-front-left` … `wheel-rear-right` | [x,.64,±1.09] | [x·.13,.08,±.67] | left wheels flipped π about Y (face −Z) |
| `propeller` | [1.30,1.17,−.79] | [1.10,.88,1.35] | attach offset −.79 from motor origin preserved |

Each group is still merged by material internally (`mergeGroup`), so
per-group draw calls = distinct materials used in that group.

## Attachment coordinates (unchanged)

- Motor shaft tip local z −.80 enters propeller hub (hub spans z −.13…+.085,
  backplate at +.082) when propeller group sits at motor-origin + z −.79·scale.
  Story close-up verified in `screenshots/brain-story/desktop-0.32.png`.
- Motor terminals at local (±.16, 0, .44…+.62); car wiring endpoints
  [1.25/1.41, 1.17, .57] still land on them.
- Wheel local origin = hub centre; tyre radius .575 (tread to ≈.59), width
  z −.215…+.29 on the face side. Wheel centres y .64 → tyre bottom y≈.065.

## What changed artistically

- **Body:** finer station loft, arch flare lips at all four wheels, inset
  glazing with polished edge trim, mirrors, front fascia (round headlights,
  indicators, grille slats), rear panel with tail lights + exhaust, painted
  coachlines solved onto the body surface, aerofoil rear wing on swan-neck
  mounts. Clearcoat cream paint instead of flat matte.
- **Chassis/interior:** recessed belly pan + skid plates (underside is
  finished), centre spine with shaft-drive tube, diff housings, shock towers
  with real coil-over dampers (body, chrome rod, red spring), battery cells,
  servo + finned ESC, hex wheel adapters.
- **Wheels:** lathed tyre with shoulder + sidewall rings, chevron tread with
  centre rib, recessed rim with polished lip, contrast spokes over dark
  centre, brake disc + vermilion calliper behind spokes, 5 lug nuts.
- **Motor:** brushed-steel can with rolled seams, dark front endbell, brass
  bush + bearing ring, grooved shaft, 8 inset vent slots, brush caps,
  domed rear endbell with soldered spade terminals. No chrome.
- **Propeller:** twisted (≈35°→11°), tapered, smooth-shaded blades from an
  aerofoil planform; spun hub with backplate and hex bolt. Spins about Z.

## Materials (`palette.ts` — shared standard for Phase 2)

Existing: `cream`, `blue`, `red`, `rubber`, `dark`, `glass`, `metal`, `copper`, `pcb`.
New: `paintCream`/`paintRed` (clearcoat physical paint), `brushedSteel`,
`steelDark`, `chromeTrim`, `brass`, `lensCream`, `amberLens`.
Environment #191A1C and palette hexes unchanged.

## Measured cost (inspector, production build, gl.info)

| Scene | Before | After |
| --- | --- | --- |
| Car assembled/exploded | 67,700 tris / 49 calls | **93,578 tris / 69 calls** |
| Motor only | — | 6,840 tris / 8 calls |
| Motor + propeller | — | 15,056 tris / 11 calls (propeller ≈8.2k) |

Within the ~100k-tri / <80-call scene budget, but calls have little headroom
for Phase 2 additions in the same frame — Codex: prefer reusing existing
material keys in new models (each new key per group = +1 call/group).

## Verification (all against current source, production build)

- `tsc --noEmit` ✓ · `npm run build` ✓ (8 pages)
- `scripts/brain/check.mjs` ✓ — explosion bit-reversible, idle draws stop,
  remount works, mobile/reduced/no-GL load zero graphics chunks, no errors.
- `scripts/brain/story-check.mjs` ✓ — full story reversibility/resize/idle
  assertions pass; mobile/reduced/no-GL `heavy: 0`; no errors. New models
  confirmed visually in the motor close-up chapter.
- Rendered before/after from hero/side/front/top/exploded/orbit/motor angles
  in `screenshots/model-redesign/` (SwiftShader software GL — real-GPU
  shading/energy still unmeasured, as before).

## Breaking changes & integration notes for Codex

- **APIs, group names, bases, offsets, axes, attach offsets: unchanged.**
  No migration required.
- Envelope grew slightly: front bumper to x≈−2.29 (was −2.17), mirrors to
  z≈±.99 (inside wheel track ±1.38). Inspector/story framing verified fine.
- `palette.ts`: `metal`/`rubber`/`glass` values retuned (see above) — ESP32
  and narrative models pick up the subtler metal/glass. Check their next
  captures against this when Phase 2 starts.
- Mobile stills were regenerated in Phase 2 (see below); the earlier
  staleness warning no longer applies.

## Phase 2 — ESP32, childhood models, software, gallery, mobile assets

Files: `src/lib/models/esp32-project.ts`, `src/lib/models/narrative.ts`
(radio/collectionBox/embeddedSystem/application), new
`src/components/brain/ModelGallery.tsx` + `src/pages/prototype/model-gallery.astro`.
No cinematic/timeline/page files modified (`expansion.ts`, `BrainScene.tsx`,
`ModelViewer.tsx`, story scripts untouched). Before/after:
`screenshots/model-redesign/{esp-before,esp-after,story-before,story-after,gallery}`.

### ESP32-S3 project (`createESP32Project(materials, texture)`)
Rebuilt from `gallary/1797157653979.jpg`: moulded breadboard (792 instanced
sockets, channel, interlock tabs), silkscreened black PCB, etched RF shield
(text + QR-style matrix), copper-meander antenna keep-out, twin USB-C with
tongues/contacts, BOOT/RST tacts, RGB/status LEDs, crystal/QFN/caps,
teal LCD module with smooth round profile, matte bezel + retaining ring,
brass pin header, domed tactile buttons, and jumper wires re-routed to land
in holes/pins. **Contract preserved exactly:** return shape
`{root,breadboard,board,lcd,buttons,jumpers,screen,screenMaterial,assemble,setTexture,screenQuad,dispose}`,
group bases, `assemble(t)` windows/LED/screen power behaviour, screen centre
(0,1.60,−.132) r=1.135 and `screenQuad()` maths, jumper draw-range growth.
The cat VideoTexture path in BrainScene is untouched and verified playing.
42,346 tris / 35 meshes (gallery count).

### Radio (`radio(m)`) and collection box (`collectionBox(m)`)
Same returns/group pivots as before. Radio: seam plate, strap handle, top
vents, battery cover, layered faceplate, printed tuning dial under glass
with needle, concentric-ring speaker grille, knurled tuning + volume knobs,
3-section telescopic antenna, denser board (coil, transformer, crystal).
**Fix:** board slab moved z −.31→−.38 (internal only) so expansion's
`board.position.z=+.18·e` reveals it in front of the casing instead of
sliding inside it. Box: liner walls, rolled rim, corner protectors, hasp +
loop, grip/side handles, lined lid with badge; salvage rebuilt as two toy
motors, PCB fragment, capacitor pair + LED, wire coil (group names/origins
`salvage-0..4` and lid pivot unchanged). Radio 23,734 tris/27 meshes;
box 16,872/30.

### Software models (`embeddedSystem(m)`, `application(m)`)
Embedded: etched shield can, finned driver with caps/bus bar, ribbed power
brick; signal curve shortened to controller→driver and `links` group named
`links` (previously dangling to x=−3; embeddedSystem is not used by the
story, only the gallery). Application: bezelled handset UI with richer
canvas screens (window dots, chart, avatar), chip/coil/crystal logic board,
ringed state core, database-stack data layer, corner eyelets on every layer.
**Fix:** `gate`/`token` are now added after batching (like `record` always
was) so expansion's scale/position animations actually reach visible
meshes. Return shapes and expansion-driven positions unchanged.
Embedded 22,566 tris/21; application 16,002/27.

### Model gallery (`/prototype/model-gallery/`, noindex, dev-only)
`ModelGallery.tsx` mount(host,state) mirrors the inspector pattern
(demand rendering, OrbitControls, `gallerystats` events, failure fallback).
Seven models, per-model camera poses (hero/side/front/top), explosion/
assemble slider (mirrors each model's story choreography; ESP slider is
assemble progress, defaults assembled), propeller attach for car/motor,
Studio/Cinematic lighting rigs, wireframe toggle, live + static triangle/
mesh stats. Car defaults attach=0 (propeller hidden) to match the inspector.

### Mobile assets regenerated (`public/prototype/brain/**`)
Regenerated with the project's own scripts against the dev server, then
encoded PNG→WebP (ffmpeg libwebp q82): `render-present.mjs` (story chapter
stills 960×700), `render-esp.mjs` (esp stills 800×700 + fresh
`screen-layout.json` from the new screen transform), `render-mobile.mjs`
(motor/propeller alpha layers 730×560 RGBA — bay paths unchanged:
`story/motor-body.webp`, `story/propeller.webp`), plus a car-stills pass
at the inspector's poses (730×560 + 640×491 smalls) since no retained
generator existed for those. Source PNGs live in `assets/brain/renders/`.
`childhood.webp`, cat video/poster assets untouched.

### Verification (production build, SwiftShader)
- `tsc --noEmit` ✓ · `npm run build` ✓ (9 pages incl. gallery)
- `scripts/brain/check.mjs` ✓ · `story-check.mjs` ✓ · `esp-check.mjs` ✓
  (reversibility hashes, cat video play/pause, resize pose equality,
  idle-draw stops, mobile/reduced/no-GL/lite zero-heavy-chunk fallbacks)
- Live story-scene stats from esp-check: car chapter 93,578 tris/70 calls;
  radio+motor 38,790/39; box+motor 31,928/42; ESP wired 41,786/36; cat
  close-up 41,854/33; software 16,002/28 — all within the ~100k/<80 budget.
- Gallery stats (static traverse): car 101,794 incl. hidden propeller
  (93,578 live at attach=0), motor+propeller 15,056/11, ESP32 42,346/35,
  radio 23,734/27, box 16,872/30, embedded 22,566/21, software 16,002/27.

### Post-review story revision (owner feedback)

- **Motor into the box:** in `expansion.ts` the salvaged motor+propeller now
  descend into the open collection box (centre y 1.05, scale .48) and hide
  as the lid closes (visible p<.515), instead of flying onward past the ESP
  chapter. Propeller still follows the motor transform.
- **No string, no sphere:** the box→ESP and ESP→app connection tubes were
  removed first, then the travelling pulse sphere too (owner: a lone tiny
  sphere read as a stray ball). The ESP chapter dropped to 12,120 tris /
  6 calls at p=.55. ESP assembly parts stream in from the box direction
  (−x drift added in `esp32-project.ts` `assemble()`; windows/finals
  unchanged).
- **Display video removed → animated text:** the owner first supplied
  `gallary/esp32-displaymodule-video.mp4` (854×480 dancing-kid clip),
  processed by `scripts/brain/prepare-display-video.py` into the loop
  assets, then directed that the video "not look good" and be removed in
  favour of animated text reading "HI, LOL" with a laughing emoji. Final
  implementation: `esp32-project.ts` owns a deterministic 512² canvas
  texture drawing HI, / LOL + a drawn laughing face, animated by the
  existing assemble phase (letters bounce while powering on, settle at
  t=1; reversibility preserved). The `<video>` element, quad match-cut
  overlay, playback sync and BrainScene `setTexture` video path were
  removed (`brain-story.astro/.ts`, `BrainScene.tsx`); `screenQuad()` and
  the `setTexture()` API remain on the model. `esp-check.mjs` assertions
  updated (no video element/requests, display powered, idle draws stop).
  The prepared kid loop files remain on disk unreferenced; clip rights
  caveat from the previous bullet still applies if they are ever reused.
  `ESP32_PROJECT_REVIEW.md` is now historical for display content.
- Verified after the revision: `build`, `story-check.mjs`, `esp-check.mjs`
  all pass (reversibility, video play/pause, idle, fallbacks); captures in
  `screenshots/model-redesign/story-fix/`.

## Known limitations

- Propeller reads fairly flat in a dead-front view (inherent); pitch/twist
  reads clearly from side/three-quarter, as in the story close-up.
- Arch flares are proud mouldings on a straight-sided body (no true cut-out);
  from dead-low angles the lip ends show below the body edge.
- Interior is readable, not a working drivetrain: no pinion/gear mesh,
  springs are static coil-overs, underside detail is suggestion-level.
- SwiftShader only; no real-GPU frame-rate, thermal, or battery data.
