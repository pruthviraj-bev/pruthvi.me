# Brain prototype model review

This review implements the owner's revised Three.js asset strategy. The current homepage is preserved. The isolated route is `/prototype/brain/`, with no public navigation link and a noindex directive. The approved full storyboard remains future work. This checkpoint ends at assembled and exploded object review, before the childhood portrait entrance or scroll narrative.

## Source and architecture

Original model source lives in `src/lib/models/`. The library exports `createRCCar`, `createMotor`, `createPropeller` and `createMaterials`. `createRCCar` returns the scene root, component references, `setExplosion(value, attachment)` and `dispose()`. Values run from zero to one. Component origins are local to their assembly points. Transforms are sampled from saved bases rather than accumulated.

The hollow coachwork uses custom indexed geometry with a second inner skin and closed rims. Window surfaces follow the same cross-section function. Shaped chassis and propeller blades use beveled extrusions. Motor and tire profiles use lathed geometry. Rounded tread blocks, six-spoke rims, spring coils, terminal tabs, battery straps, board pins and routed leads provide mechanical detail. The motor's shaft runs along local negative Z. Geometry is merged by material within each controllable group. Groups remain independent.

`ModelViewer.tsx` supplies one React Three Fiber canvas with demand rendering, procedural studio environment lighting and bounded orbit controls. No continuous animation loop or runtime animation library was added. Wheel input remains available for document scrolling. React graphics errors and context loss have still-view alternatives.

## Review findings

Actual browser captures were inspected for assembly, explosion, side, front, above, motor and propeller. The first pass hid much of the glazing under the body. Sampling the same body surface corrected that defect. Lighting intensity was reduced to preserve cream color. The motor camera was moved to the shaft side so both propeller blades can be inspected. Tread geometry was reduced from the first pass without removing its visible edge detail. Mobile stills were cropped for a larger object presentation.

The model now has a coherent toy silhouette, restrained color relationships and readable internal parts. It remains an art prototype requiring owner review. The body has a deliberately simplified cabin, the underside and hidden mechanics are incomplete, the springs are illustrative, and the front lighting and surface details could receive further art direction. Studio reflections are generated from Three.js RoomEnvironment. There are no simulated soft shadows, ambient occlusion, physical drivetrain simulation or transparent window refraction. The number 07 is an original decorative livery choice and makes no biographical claim.

The camera angle controls, slider and model tabs are review UI. They are not proposed as the future visitor experience. No portrait entrance, pinned story, atmospheric particles or sound was added at this narrower model checkpoint.

## Mobile and accessibility

Widths at or below 900 px, reduced motion and Save-Data receive rendered WebP views by default. There are five explosion poses for each of four review angles. Motor and attached-propeller views are also supplied. Source PNG renders live in `assets/brain/renders/`. Smaller 640 px WebPs are selected through responsive images. These are discrete snapshots, so dragging the mobile slider does not provide continuous 3D interpolation. Interactive 3D requires an explicit action in these modes.

Controls use native buttons, fieldsets and range inputs with labels, keyboard support and visible focus. A skip link reaches the controls. Text and still imagery remain available independently of WebGL. The model description follows the selected subject. Essential meaning is outside the canvas.

## Verification

Production build and TypeScript passed. The seven routes include the isolated prototype. SHA-256 checks verified that the homepage page, homepage styles and homepage experience script are unchanged from the implementation baseline.

Headless Chromium using SwiftShader, at 1440 × 1000, reproduced identical canvas pixels after explosion forward and reverse. An idle sample recorded 23 WebGL draw calls before and after a 400 ms interval. Keyboard arrow input changed the range value. Resize to 1280 × 720 produced no horizontal overflow. Switching to stills and remounting the renderer worked without page errors.

At 390 × 844, 360 × 800 and 768 × 1024, no desktop renderer chunks were requested. Reduced motion at 1440 × 900 and simulated unavailable WebGL also requested zero renderer chunks. These sessions had no page overflow. Browser checks reported no failed asset requests or page errors. The reproducible check is `scripts/brain/check.mjs`.

The assembled model reported approximately 67,700 visible triangles and 49 draw calls. Graphics dependencies add approximately 308 KB gzip across the model/viewer, R3F/Three and React client chunks, excluding small bootstrap helpers. The original model/viewer chunk is approximately 38 KB raw. These are local production artifact observations. They are not measured real-user network transfer, real-GPU frame rate, battery usage or Core Web Vitals. No real-device GPU measurements or screen-reader session were performed.

Impeccable's detector reported an overused-font warning on Arial body text. Instrument Serif gives the review its display voice. System sans-serif is retained for the small review controls. This is not a finalized typography system.

## Provenance

All car, motor, propeller geometry and livery were authored in this repository using Three.js. No external model, commercial asset or texture was downloaded. Three.js and React Three Fiber retain their existing MIT licenses. RoomEnvironment, OrbitControls, RoundedBoxGeometry and BufferGeometryUtils are installed Three.js examples modules. Existing Instrument Serif font files retain their OFL notice in public/fonts/LICENSE. No new dependencies were installed.

The portable Blender download was stopped when the owner changed the production strategy. Blender was not installed or used. The editable deliverable is the TypeScript model library. There is no Blender source or exported GLB at this checkpoint.

## Local review

Run `npm run dev` from the repository and visit the printed local URL with `/prototype/brain/` appended. Desktop loads the model automatically. On mobile, inspect the rendered alternatives or choose Load interactive 3D. Use the range to separate and reconstruct the car, then choose Motor & propeller to inspect attachment. Dragging rotates the active model. Angle buttons reset its framing.

For production checks run `npm run build`, then `npm run preview -- --host 127.0.0.1 --port 8765`. In a second terminal run `node scripts/brain/check.mjs`. If Playwright's expected Chromium is absent, set `CHROME_BIN` to an installed Playwright Chromium executable. Browser installation is environment-specific and was not changed during this checkpoint.

Review screenshots and `model-review.webm` are in `screenshots/brain/`. The video demonstrates model controls, rather than the deferred scroll narrative. Stop for visual approval before adding the portrait entry or full choreography.
