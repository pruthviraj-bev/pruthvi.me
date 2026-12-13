# Childhood to present prototype

The connected prototype remains at `/prototype/brain-story/`. It now ends after the present-day software passage. The production homepage and the separate `/prototype/brain/` model inspector remain unchanged. The earlier childhood scene functions and geometry are preserved, with their progress sampled over the first 34 percent of the expanded timeline.

## Narrative and models

The radio briefly separates its casing/front, speaker, circuit board and tuning knob while its antenna tilts. The component box has an open interior, hinged lid, latches and salvaged batteries, wire, capacitor and small board. Five supporting groups drift into the box before the lid closes. The motor stays outside the collection and continues into the present.

A growing wire connects the carried motor to a modern embedded system. Camera position and target travel between fixed locations in one continuous scene. The system has an ESP32-style unbranded controller, a distinct motor-driver stage, a separate battery power source, an interface and the carried motor. A requested-speed slider advances from zero to 80 percent. A signal passes through the controller and driver; the motor's propeller then rotates. Power leads run to the driver and two output leads to the motor. This is an illustrative system, with simplified routing and component proportions. It is not a wiring guide or a completed personal project.

The application receives its own passage. A card titled Try a variation moves from Later to Now and changes from Ready to explore to In progress. The interface, interaction, state and data/service layers separate into a staggered spatial arrangement. A cursor approaches the action, an interaction node responds, a state token moves, a data record changes, and the interface updates. This original application is explicitly labeled illustrative. No random code, invented project, backend, database or authentication was introduced.

The present hardware inventory deliberately excludes a second microcontroller board and a cyberdeck. The controller, driver, power source and miniature interface communicate a complete system while leaving substantial space for software. The hardware/software passage starts near 58 percent and the dedicated software passage runs from approximately 71 percent to the end. Together they aim for the approved approximate 60/40 balance of attention, rather than counting objects.

## Animation and resource behavior

`src/lib/brain/expansion.ts` extends the existing absolute timeline. The original childhood progress is normalized into 0–0.34. Radio, box, connection, illustrative system and software follow. Camera and target keys interpolate through shared world positions. Software texture updates are quantized to one percent with the display mode included in the cache key, so identical progress restores identical pixels. All transform tracks sample saved bases or absolute positions.

The existing sticky viewport, native scroll input, caption system, first-render readiness, error boundary, graphics alternatives and Lite preference remain. No animation library or runtime dependency was added. The container is 1100svh on desktop and 900svh on mobile. Active travel is 1000svh and 800svh respectively. Timing is provisional and still controlled entirely by the visitor. There is no forced playback or scroll interception.

Completed scene groups are hidden. The original RC car stops rendering when the carried motor passes into the new memories. Radio, box and present-system groups each have bounded visibility intervals. Only the application remains in the final passage. CPU model objects are constructed once. GPU resources upload as encountered and remain resident until scene disposal to support immediate reverse scrolling. Hiding does not free those buffers. Scene exit, Lite selection or page departure disposes owned resources through the existing lifecycle.

## Mobile and accessible presentation

Ten new 800-pixel WebP renders total 133,922 bytes. They were rendered from the same original model factories, with tighter framing for individual memories and software layers. Mobile combines prepared states, CSS movement, a growing SVG connection and moving signal, native captions, and explicit before/after explanatory text. Hardware and software transitions use prepared poses. They do not provide continuous 3D articulation or continuous propeller motion in this mode.

Mobile, tablet, reduced-motion, Save-Data and graphics-failure paths retain the earlier adaptive behavior. The complete readable transcript now describes current interests, the driver/power distinction and the application's state change. New stills have text alternatives. Reduced motion and no JavaScript show the readable story without a pinned camera journey. Keyboard Skip story transfers focus to the transcript. The native captions and visual state changes remain understandable without sound. Sound, future ambitions and the adult portrait exit are deferred.

## Actual visual review

Portfolio Design Director and Impeccable craft guidance informed the rendered review. Desktop captures and the mobile contact sheet were inspected. The first pass made the carried motor compete with the new childhood objects, so its intermediate scale was reduced. Overlapping software layers were opened into a more legible arrangement. Camera clearance was increased around the radio antenna and box lid. Final personal copy was moved below the model constellation to avoid overlap. Phone renders were tightened because the first set left the objects too small.

Remaining limitations include small labels within the complete hardware system on phones, the intentionally simplified radio interior, sparse contents in the box, and software panels whose functional relationship still benefits from captions. Some components pass near frame edges during camera travel. The requested aperture and final-motion polish remain future work. No claim of finished cinematic polish or photorealistic assets is made.

Impeccable's changed-file detector reported the previously known Arial body-font warning in the separate model inspector stylesheet. No new detector warning was returned for this story. No new reference-site animation analysis is claimed.

## Verification and measurements

The production build generated eight routes and TypeScript passed. SHA-256 checks confirmed the production homepage page, its stylesheet and experience script, and the inspector route are unchanged from this milestone's baseline.

`scripts/brain/present-check.mjs` passed in Chromium with SwiftShader at 1440 × 900. It verified pixel-identical reverse restoration at childhood, collection box, hardware and software positions; resize to 1280 × 720 and back; intermediate reload restoration; idle drawing suspension; keyboard skip focus; offscreen drawing suspension; Lite persistence; and readable content with JavaScript disabled. The final run had no page errors or failed asset responses. The test also saved complete forward/reverse and two passage recordings.

At 390 × 844, 360 × 800 and 768 × 1024, horizontal overflow and desktop renderer requests were zero. Reduced motion and simulated unavailable WebGL at 1440 × 900 also requested no desktop graphics chunks. Traversing the sampled mobile positions read 442,151 bytes of encoded subresources on unthrottled localhost. Tablet read 443,009 bytes, and reduced motion read 347,073 bytes. These figures exclude the HTML response and are not compressed production transfer, Core Web Vitals or real-user measurements.

| Sampled scene | Visible triangles | Draw calls |
| --- | ---: | ---: |
| Original assembled car | 67,700 | 50 |
| Radio and carried motor | 19,362 | 24 |
| Collection box and contents | 10,172 | 23 |
| Connection transition | 26,330 | 30 |
| Embedded system and interface | 31,192 | 43 |
| Dedicated software | 7,382 | 18 |

The maximum among these sampled frames remains the original car. This is not an exhaustive maximum over every progress value. By the final software passage, the renderer reported 144 resident geometries and 14 textures after traversing the chapters. Byte-level GPU memory, real-device FPS, battery use, field performance and a screen-reader session remain unmeasured. Background-tab and context-restoration behavior retain the previous implementation and were not independently retested here.

## Changed files and provenance

- Added `src/lib/models/narrative.ts` with original radio, collection box, controller/driver/power and application factories. Exported these through `src/lib/models/index.ts`.
- Added `src/lib/brain/expansion.ts` and extended `src/components/brain/BrainScene.tsx`.
- Extended `src/scripts/brain-story.ts`, `src/pages/prototype/brain-story.astro` and `src/styles/brain-story.css`.
- Added `scripts/brain/render-present.mjs` and `scripts/brain/present-check.mjs`.
- Added source PNG renders under `assets/brain/renders`, WebPs under `public/prototype/brain/story` and review artifacts under `screenshots/brain-present`.
- Updated this review and project status. Earlier milestone reports remain historical records.

All new geometry, application artwork and textures are original repository-authored procedural work. No external models, paid assets, audio or packages were added. Existing Three.js, React Three Fiber and font licenses remain in force. No commit or push was made.

## Review locally

Run `npm run dev` and visit the printed address with `/prototype/brain-story/` appended. The existing local preview uses port 4322. The inspector remains at `/prototype/brain/`.

For production verification, run `npm run build`, serve dist on port 8765 and run `node scripts/brain/present-check.mjs`. Set CHROME_BIN if Playwright's expected Chromium is absent. To regenerate source mobile renders, run `scripts/brain/render-present.mjs` against an Astro dev server using DEV_ORIGIN. The supplied WebPs are derived from those PNGs with tighter framing and quality 90 encoding.

Review `storyboard.jpg`, `mobile-storyboard.jpg`, `childhood-to-present.webm`, `hardware-and-software.webm` and `full-forward-reverse.webm` in screenshots/brain-present. Stop at this chapter for visual approval before adding future ambitions or an adult portrait exit.
