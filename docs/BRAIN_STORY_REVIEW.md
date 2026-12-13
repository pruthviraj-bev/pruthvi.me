# Childhood story prototype review

This is the historical Visual Prototype 02 report. The connected prototype is now described in [Visual Prototype 03](BRAIN_PRESENT_REVIEW.md).

The childhood sequence is isolated at `/prototype/brain-story/`. The model inspector remains at `/prototype/brain/`. Neither route is linked from the main navigation. The current homepage page, styles and experience script passed SHA-256 comparison against the pre-milestone baseline.

## What is implemented

The off-white opening uses the owner's childhood photograph and locally hosted Manrope regular and bold. The image is translated and enlarged by at most 28 percent. A shaped SVG aperture aligned with the upper head reveals the actual scene through a shared clip path. It expands to the viewport without morphing facial features. This is a graphic photographic transition, with a genuine 3D scene on its other side. The aperture remains a visible artistic device requiring owner review. It is not a reconstructed volumetric head.

One persistent React Three Fiber scene renders the approved car, motor and propeller. The geometry is unchanged from the approved model study. Independent absolute tracks lift the shell, separate wheels and axles, advance the battery and board, release the motor, attach the propeller and rotate it through a short turn. The camera approaches the interior and then arcs around the assembly. Other components retreat into fog while the motor remains in the foreground. Directional light intensity, captions and seeded spatial particles follow the same progress.

Native scrolling drives a sticky viewport. Desktop has 580svh of active travel, or 5.8 viewport lengths, with a total container height of 680svh. Mobile uses a 520svh container and 420svh of active travel. There is no wheel interception, forced playback or automatic scroll. The sticky scene releases into readable story text and working links.

## Architecture and lifecycle

`src/lib/brain/timeline.ts` contains normalized phases, camera/target keys and per-component intervals. `src/components/brain/BrainScene.tsx` renders and samples the scene. `src/scripts/brain-story.ts` coordinates native scrolling, HTML composition, aperture, adaptive loading and prepared imagery. The model library and inspector remain reusable.

The master timeline is a small absolute keyframe sampler. It supports overlapping tracks without introducing GSAP, ScrollTrigger or a second animation system. Each transform is recomputed from its immutable assembled basis. Resizing changes framing without accumulating movement. React application state is not updated for each scroll frame. Rendering is demand-based. Particle variation follows camera progress, with no perpetual idle loop. Hidden and offscreen sessions do not request scene frames.

The first implementation used Three.js compileAsync. A rapid resize/reload test exposed a timer in the installed renderer polling a disposed shader program. Readiness now comes from the first actual rendered mesh frame, with cleanup guards, eliminating that polling race. Graphics initialization failures, React render errors and lost contexts expose the prepared alternative. Context restoration requests a render of the current sampled state. Actual context-loss recovery and background-tab behavior have not been independently verified on real hardware.

## Mobile and accessible alternatives

Mobile, reduced motion, Save-Data and persisted Lite preferences do not automatically import the desktop renderer. Mobile uses prepared car views, five explosion poses, scroll-linked transforms and aligned transparent motor/propeller layers. The motor layers were rendered from the original model. Their alpha preserves the background. A small 2D canvas samples 16 particles only on scroll. Mobile disassembly is a series of prepared poses, not continuous geometry animation. The layered propeller rotation is a 2D approximation.

Reduced motion presents an ordinary document with the photograph, complete story text and still images. The same readable text remains available without JavaScript. Skip story targets and focuses that text. Captions remain semantic HTML, with a separate accessible transcript for the animated visual copies. No essential meaning exists only inside the canvas. Sound is deferred.

The previously supplied no-gl inspector screenshot was produced by the explicit failure test in `scripts/brain/check.mjs`, which overrides WebGL initialization to return null. It did not demonstrate a normal desktop startup failure. The new sequence did expose the separate shader teardown race described above, which was fixed and retested.

## Actual review and tests

Desktop captures at 1440 × 900 were visually inspected at invitation, aperture transition, car discovery, exploded composition, motor approach and attached propeller. The initial pass had fallback imagery visible behind the canvas. CSS now removes that layer while graphics are active. The camera originally crossed close to the lifted shell and obscured copy. Its revised arc keeps the caption clear. The motor remains intentionally dominant at the ending, with the other parts secondary in depth.

Impeccable craft and critique guidance was applied to composition, text contrast, responsive framing and fallback behavior. Its changed-file detector retained the existing Arial warning in the separate model inspector stylesheet. The story uses Manrope. The Carter reference informed the requested editorial clarity, negative space and restraint. Its animated experience was not independently observed during this milestone. The result remains a prototype whose emotional quality requires owner review.

The production build generated eight pages. TypeScript passed. `scripts/brain/story-check.mjs` passed in Chromium with SwiftShader at 1440 × 900. It verified pixel-identical canvas restoration after a complete forward/reverse pass, unchanged drawing counts while idle, reconstruction after resize to 1280 × 720 and back, restored intermediate progress after reload, focus transfer through the skip link, offscreen idle behavior, Lite persistence, and no-JavaScript readable content. The final run reported no page errors or failed asset responses.

At 390 × 844, 360 × 800 and 768 × 1024, horizontal overflow and desktop renderer requests were both zero. The same held for reduced motion and simulated unavailable WebGL at 1440 × 900. Mobile sessions read approximately 340,826 bytes of encoded subresources while traversing the story on unthrottled localhost. The reduced-motion session read approximately 297,076 bytes. These totals exclude the main HTML response and are not measured compressed production transfer or Core Web Vitals. No real-device FPS, energy usage, screen-reader session or field performance is claimed.

The original portrait is retained in gallary. The optimized portrait is about 31 KB. Aligned motor and propeller WebPs total approximately 13 KB. Two Manrope TTF files total approximately 192 KB and retain the SIL OFL notice in public/fonts/Manrope-OFL.txt. No runtime dependencies, third-party models, paid assets or audio were added. Three.js, React Three Fiber and their existing licenses remain unchanged.

## Review and reproduction

Run `npm run dev` and open `/prototype/brain-story/` at the printed address. The inspector remains available separately. For a production check, run `npm run build` and serve dist on port 8765, then run `node scripts/brain/story-check.mjs`. Set CHROME_BIN to an installed Playwright Chromium binary if its expected version is absent. `scripts/brain/render-mobile.mjs` regenerates aligned transparent layers against an Astro dev server using DEV_ORIGIN.

Desktop and mobile screenshots, a storyboard contact sheet and `forward-reverse.webm` are in screenshots/brain-story. The recording covers the entire forward and reverse sequence, followed by regression interactions. It is an automated browser recording without sound. No full homepage replacement, radio, collection box, present-day story, future story or adult portrait ending was implemented. Stop for visual approval here.
