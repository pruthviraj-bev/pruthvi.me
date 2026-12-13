## Actual ESP32 project chapter

The present-day hardware passage now recreates the owner-supplied ESP32-S3 breadboard project and plays the supplied circular-display recording inside its modeled LCD. The assembly is scroll-controlled and reversible, followed by a visual handoff into the existing illustrative software chapter. Review media, measurements, verification, and the unresolved source-video reuse rights are recorded in [ESP32 project review](ESP32_PROJECT_REVIEW.md). Await visual approval before extending the story.

# Project status

## Connected childhood and present prototype

The isolated `/prototype/brain-story/` now continues through the radio, component collection, motor connection, illustrative embedded system and dedicated software passage. The homepage and inspector remain intact. See [present prototype review](BRAIN_PRESENT_REVIEW.md) for original model inventory, actual captures, recordings, resource measurements, verification and limitations. Await visual approval before future ambitions or the adult portrait exit.

## Childhood story prototype

The approved procedural objects now support a separate five-scene story at `/prototype/brain-story/`. The existing homepage and `/prototype/brain/` inspector remain intact. See [story review](BRAIN_STORY_REVIEW.md) for actual captures, lifecycle fixes, mobile strategy, provenance and measured verification. This milestone stops before the radio, collection box, present-day chapters and adult exit. Await owner visual approval before expanding it.

## Isolated brain model review

The approved autobiographical direction supersedes the cosmic homepage direction for future work. The current homepage remains intact. `/prototype/brain/` contains an isolated Three.js model study with car explosion, angle controls, motor and propeller. It is unlinked and marked noindex. See [model review](BRAIN_MODEL_REVIEW.md) for actual captures, verification, provenance and limitations. Stop at object review before adding the childhood portrait entrance or scroll story.

## Current homepage — desktop camera flight

The original wide WebP supplies both the first frame and the projected texture in `src/components/Landscape.tsx`. One perspective camera moves toward the sunrise through a hand-shaped terrain mesh. A separate sphere uses the painted planet's visible face, with slight rotation, directional shading and a warm rim. The shader blends back into the plate and constrains rotation near the limb. Shadows and mist remain painted. This is a constrained camera shot. Large lateral moves would stretch the cliffs and expose the limits of the single photograph-like source.

Native scroll controls camera position, lens, rotation and headings. Pointer movement damps toward an offset. React Three Fiber draws on demand. A separate canvas projects dust at varied depths. A fine pointer, wide desktop viewport, WebGL 2 probe and CPU concurrency check gate the graphics import. Lite, Save-Data and reduced motion keep the still image. Mobile retains the earlier lightweight motion treatment. No new dependencies or third-party artwork were added.

The production build generated six routes. TypeScript passed and Impeccable's changed-file detector returned an empty array. Headless Chromium with SwiftShader at 1280 × 720 showed the camera path reversing to zero. WebGL draw counts settled after pointer input. After Explore, Canvas clears and WebGL draws stayed at 61 and 28 respectively over a 450 ms sample. Reloading with pause enabled produced zero draws. A 390 × 844 phone viewport, 768 × 1024 tablet viewport, reduced motion and simulated WebGL failure each requested zero desktop graphics chunks and had zero horizontal overflow. The optional two chunks total 1,091,862 bytes raw, about 298 KB gzip. These are local bundle sizes. Real GPU speed, background-tab suspension and energy use remain unmeasured. See `screenshots/flight/` for captures.

For broader camera freedom, supply the following aligned assets from the original scene.

- A clean sky with the large planet removed, retaining the sun, stars and smaller moons. Match the 1672 × 941 camera framing, preferably at 3344 × 1882 or larger.
- Separate distant ranges, midground valley, near rocks and mist as 16-bit RGBA PNG or EXR layers, with hidden regions painted through and 15–25% overscan. Include the original composite, camera field of view and a linear 16-bit depth pass with documented near and far distances.
- For independent rotation and relighting, a seamless 4096 × 2048 equirectangular planet with unlit albedo, normal, roughness and cloud maps. Include the reference orientation and sun direction.

### Previous flat landscape baseline

The owner supplied `public/images/a_cinematic_ultra_detailed_sci_fi_space_landscape.png` (1672 × 941). The original remains in place. The three horizon WebPs were encoded directly from that PNG at quality 90. Wide uses the whole frame (188,420 bytes). Tablet uses 1030 × 941 starting at x=510 (130,268 bytes). Phone uses 590 × 941 at x=890 (87,548 bytes). The portrait crop prioritizes sunrise over the smaller moons. The supplied resolution limits detail on ultrawide displays. Latin Instrument Serif regular and italic are from @fontsource/instrument-serif 5.3.1, licensed under OFL 1.1 in public/fonts/LICENSE.

The homepage no longer imports GatewayMount. The archived component and dependencies remain available for other work. One Canvas 2D layer draws up to 88, 40 or 16 particles by width with a 1.25 pixel ratio ceiling. The pause button remembers the previous Lite preference. Reduced motion and Save-Data stop automatic movement. CSS view timelines progressively enhance the destination list. The public contact URL and featured work still need owner-supplied details.

The six-page build and TypeScript check passed. Impeccable returned no detector findings. Production screenshots in screenshots/landscape cover 360, 390, 768, 1280, 1440, 1920 and 2560 px without page overflow. Chromium on unthrottled localhost at DPR 1 recorded 145–246 KB total transfer including HTML, 3,006 bytes inline JS, no external JS requests, LCP 40–80 ms and CLS below 0.002 in one run per size. These are local observations. The earlier desktop graphics and React chunks alone totaled 1,092,453 bytes. Keyboard skip, menu focus and Escape, Workshop and back, offscreen draw suspension, pause persistence, scroll reversal and reduced motion passed. Hidden-tab suspension is implemented but not independently measured. Real-device battery, assistive technology and field performance remain untested.

## Previous implementation history

## Milestone 2 refinement

The homepage now has a compact keyboard-operable mobile navigation disclosure, a generated lightweight WebP environment, and layered procedural stone/metal fragments with irregular edges and a closer camera passage. The desktop object remains stylized and is not a finished realistic architectural asset. A stronger result needs a purpose-authored model: export a GLB with separate named fragment nodes and origin/pivot positions at their assembled poses; preserve independent translation and rotation, layered structural depth, authored stone/metal PBR materials and restrained texture sizes. Keep the ring opening unobstructed, include intentional gaps, provide a low-poly/mobile-independent variant if needed, and integrate node transforms through the existing normalized scroll mapping. Record asset license and provenance, optimize geometry and textures, and validate the exported result on target GPUs before replacing the procedural scene.

The lightweight background `public/images/gateway-lightweight.webp` was generated for this project with OpenAI image generation and converted to a 1200px-wide WebP; it is not a supplied reference composition. The approved reference images were unavailable in this session, so visual comparison is limited to the written brief. Desktop and mobile screenshots are under `screenshots/milestone-2-before/` and `screenshots/milestone-2-after/`; the earlier 1920px baseline was captured before WebGL finished initializing and shows the fallback.

Impeccable doctor reports no findings after enabling its project hook. The current Codex session must reload and trust the hook; the manual detector returned no findings. Headless Chromium with SwiftShader confirmed no page overflow at the four requested viewports, menu open/Escape focus return, deterministic scroll reversal, Lite persistence, reduced-motion exclusion of the 3D module, simulated initialization/context-loss fallback, manual Lite-to-Full retry, a retained scroll position after reload and a desktop-to-mobile resize. Hidden-tab and offscreen GPU activity, screen-reader behavior, real devices, rapid scroll stress and browser-history restoration remain unverified.

Local unthrottled production measurements, on headless Chromium with SwiftShader and Python's uncompressed static server, are laboratory observations only: at 1440×900 LCP was 480 ms and CLS 0, with 873,311 bytes for the scene chunk and 219,142 bytes for its React client chunk; at 390×844 LCP was 104 ms and CLS 0, with 2,919 bytes of initial JS and a 49,700-byte background image. Reduced-motion desktop also omitted the scene chunks. These numbers do not represent field Core Web Vitals, INP, frame rate, network compression or device performance. The build still warns about the scene chunk size.

The four moderate npm audit entries follow `astro@7.5.1 → svgo@4.1.0 → css-select@6.0.0 / css-what@7.0.0`. The three direct css-what advisories concern malformed or deeply nested CSS selectors; they arise in SVG optimization/build tooling, rather than the shipped client bundle in this static site. The project currently does not process untrusted user-submitted SVG at runtime. The patched css-what 8.1.0 is outside the `^7.0.0` ranges declared by both SVGO and css-select; no compatible upstream fix was found in their latest versions checked. An override would cross a major version and needs compatibility testing. Do not force an Astro downgrade merely to silence the audit.

Phase 1: an initial Astro and React homepage and minimal destination routes have been implemented. Hosting remains undecided. The gateway is a procedural prototype and needs visual refinement and further device testing before the milestone can be considered complete.

## Homepage implementation and verification

The static homepage uses a dynamically imported React Three Fiber / Three.js scene on desktop, and a CSS composition on mobile, reduced-motion and Lite settings. Native scroll maps deterministically to individual wedge transforms and camera position. Navigation and all content remain HTML. Desktop scene assets are a separate chunk; the build warns that it exceeds 500 kB. The scene uses demand rendering, capped pixel ratio, and no external textures or animation library. Device performance, context-loss recovery and representative Core Web Vitals have not been established.

Astro 7, React 19, Three.js and React Three Fiber were installed from npm; their package licenses are MIT. Playwright is a development dependency. The procedural artwork is original, and the current system fonts add no downloaded font assets. `npm audit` reports four moderate advisories in the Astro/SVGO selector dependency chain after upgrading from Astro 5; review before deployment. The initial Astro 5 installation reported more severe advisories and was replaced.

The production build generated six pages. Headless Chromium with SwiftShader was used at 1920×1080, 1440×900, 1280×720, 768×1024, 390×844 and 360×800: no horizontal page overflow or page errors were reported. Desktop scene pixels changed with scroll and returned to the initial state on reverse scroll; Lite persisted after reload, Workshop navigation worked, and reduced motion and mobile did not load the scene module in the observed sessions. Desktop and mobile screenshots are in `screenshots/`; the 1440 and 390 captures were visually inspected. This software-rendered test is not a GPU performance measurement, and no comparison with the requested reference images was possible because they were not available in the session. Keyboard navigation, context loss, refresh at intermediate positions and real-device performance require additional testing.

## Environment and permissions

Fedora Linux, fish 4.9.3; Node 22.23.4, npm 10.9.9, Python 3.15.2, Git 2.56.1, Codex 0.175.0. The session mounts `.agents` read-only despite normal ownership; scoped elevated copy commands were approved. The project `.codex` directory was absent outside the session mount and was created with scoped approval. No ownership, global permissions or system settings changed.

## Skills and configuration

- Impeccable 4.13.8: `.agents/skills/impeccable`, official Codex build copied from upstream commit `d5d8b7526ed8818e8715ae446ed60dc3d949c900`. Manifest validator passed and 49 reference files exist. The official manual copy omits hooks and native subagents; no hook enabled. Init captured the owner's answers in `PRODUCT.md` and saved comp-first in `.impeccable/config.json`. The initial context launcher failed because its user cache was not writable in the sandbox, so project context was read directly. Engine 0.1.42 was downloaded from the official release, verified against the skill's bundled SHA-256 checksum, installed in the standard user cache and passed its version probe; detector help also ran. The engine's online command list failed under sandbox network restrictions. Context loading, rendered screenshots and complete visual review workflows remain unverified; no UI exists to review.
- UI/UX Pro Max: `.agents/skills/ui-ux-pro-max`, generated with the official npm Codex installer in temporary staging, then copied into the project. The npm version was not captured; it may differ from the inspected upstream repository revision `d638695a5f42a9ccf347025b6703872183d86f1d`. Manifest passed. Python 3.15.2 successfully ran `scripts/search.py 'editorial portfolio' --design-system`. Output is research, not a design decision.
- Motion AI Kit: official source commit `293de53a125d2f1626a5a315fe33d99b0b5349a6`, package 14.5.0. Router and eight generated local stubs are under `.agents/skills/motion*`; `.codex/config.toml` points to the free server. Motion documentation search responded during Phase 1. Direct progress mapping was chosen for the current scene; no Motion or GSAP runtime was added. No Motion+ subscription or credentials configured.
- `portfolio-design-director` lives under `.agents/skills/portfolio-design-director`; validation passed. Restart Codex for discovery. It references the project context rather than duplicating third-party skills.
- Anthropic Frontend Design was not installed: its general distinctive frontend design guidance substantially overlaps Impeccable; revisit only for a demonstrated gap.

## Browser tooling (pre-implementation record)

The Codex computer-use browser host reported unavailable. Playwright and a temporary Chromium download were used for the checks above; no browser MCP is installed. See [Playwright](https://playwright.dev/docs/intro).

## Codex + OpenCode collaboration (13 Dec 2026)

Multi-agent setup is documented in [COLLABORATION.md](COLLABORATION.md): Codex leads implementation, OpenCode reviews read-only (`reviewer` agent in `opencode.jsonc`, invoked via `scripts/collab/review.sh`) and implements only in assigned worktrees (`scripts/collab/implement.sh`). A real test ran end-to-end for the host-side path: the OpenCode reviewer produced an evidence-backed homepage review, both the OpenCode lead and Codex independently verified it (agree on the mid-flight heading and ~1.09 MB chunk findings; the “invisible tab stops” severity was overstated), and homepage sources were hash-verified unchanged. Nested delegation from sandboxed `codex exec` does **not** work (EROFS log, server-spawn failure, localhost EPERM) — run `review.sh` from the host shell and let Codex read the capture. Parallel worktree use is blocked until the owner commits a baseline: only `README.md` is tracked and the whole site is untracked, so `worktree-new.sh` refuses. Homepage review findings (heading visibility ramp first) await owner-approved fixes; no website changes or commits were made for the setup.

## 3D model redesign — Phase 1 (RC car, motor, propeller)

OpenCode (3D artist role) redesigned the RC car, DC motor and propeller in `src/lib/models/rc-car.ts`, `palette.ts` (shared material standard) and `geometry.ts` (coachwork stations), preserving every public interface, group name, base, explosion offset, axis and attach point — no cinematic/timeline/page files were touched. Before/after browser captures are in `screenshots/model-redesign/`; full contract, stats (car 93,578 tris / 69 calls, was 67,700 / 49; motor+propeller 15,056 / 11) and integration notes are in [MODEL_HANDOFF.md](MODEL_HANDOFF.md). Production build, `scripts/brain/check.mjs` and `story-check.mjs` all pass against the new models. Phase 1 was provisionally approved by the owner.

## 3D model redesign — Phase 2 (ESP32, radio, box, software, gallery, mobile assets)

Phase 2 redesigned the ESP32-S3 project (`esp32-project.ts`, rebuilt from the owner's photograph with silkscreen/etch textures, refined LCD/USB/buttons/wiring; cat-screen contract and `assemble()` windows unchanged), the vintage radio and collection box, and the software models (`narrative.ts`), and added the dev-only `/prototype/model-gallery/` inspector plus regenerated all mobile stills/layers (`render-present.mjs`, `render-esp.mjs`, `render-mobile.mjs`, car-stills pass encoded to `public/prototype/brain/**`). Production build (9 pages), `check.mjs`, `story-check.mjs` and `esp-check.mjs` all pass; per-chapter scene stats peak at 93,578 tris / 70 calls. Full contracts and stats are in [MODEL_HANDOFF.md](MODEL_HANDOFF.md). Owner review rounds since then (motor into box, no connection string/pulse, display video replaced by animated "HI, LOL" canvas text, seamless RC→radio transition, breadboard entrance, 2400svh pacing, smooth wheel scrolling) are implemented, verified (`story-check.mjs`, `esp-check.mjs` pass) and committed (`7e88435`, `87aea72`, `714cd1d`). Owner continues with Codex from the handoff's "Read this first" section.

## Outstanding

Verify Motion MCP access and the router's compatibility in a fresh session and review any project trust prompt. Verify Impeccable context loading in a future session and exercise rendered review workflows when a UI exists. Re-enable the browser host and perform a harmless screenshot and interaction test, then assess responsive, console, accessibility and performance capabilities. Recheck component-specific dependencies and licenses before reuse. A complete external URL and privacy audit is still needed. No commit or push has been made.
