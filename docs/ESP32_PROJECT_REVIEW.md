# Actual ESP32-S3 project chapter

The `/prototype/brain-story/` present-day hardware passage now depicts a miniature recreation of the owner's supplied breadboard photograph. It replaces the illustrative motor controller in this chapter. The childhood motor assets remain in the earlier story and the separate illustrative software chapter remains after the hardware scene. This prototype does not claim that the software application shown is the owner's project.

## Model and choreography

`src/lib/models/esp32-project.ts` builds the breadboard carrier, ESP32-S3 board and RF shield, USB connectors, buttons, components, instanced breadboard sockets and header pins, circular LCD module, jumper leads and status LED. The independently transformable board, display, buttons and wires assemble from scroll progress. The LED lights and the display powers on near the end. The camera moves from an oblique assembly view to the display. The actual display video then fills the circular mask and expands to cover the viewport; it provides a visual match cut into the existing software passage. The assembly and camera remain deterministic and reversible. Video playback is independent, loops while visible, and pauses when the chapter is left, the document is hidden, Lite mode is selected, or reduced motion is requested.

The mobile path uses authored transparent renders and a smaller video texture overlay, with no desktop Three.js chunk. Reduced motion and graphics failure retain the still recreation and readable story. A no-JavaScript transcript includes a project photograph-derived miniature render. The model is an authored visual approximation, not CAD-accurate wiring. Wire routing and component details are simplified.

## Supplied media

The source photograph is `gallary/1797157653979.jpg`; the source recording is `gallary/VID-20261002-WA0008.mp4`. The extraction script `scripts/brain/prepare-cat.py` crops the display from the supplied video, tracks its changing position, normalizes it to a circular square, masks the surrounding recording, blends the loop seam, and removes source audio. It retains the embedded credit. The resulting approximately 2.08-second loop is 256 × 256. WebM is 72,688 bytes, MP4 is 78,941 bytes, and the WebP poster is 7,262 bytes. Only one video codec is loaded per browser. The display is soft and shows source-camera glare/moire, especially at close range; it is the supplied phone recording rather than a newly sourced or sharpened meme.

The clip's creator and reuse license were not identified. It is supplied by the owner for this local prototype and must not be published publicly until reuse permission is established. No external model or asset was used. The miniature renders are original project assets.

## Visual review

Actual WebGL screenshots are in `screenshots/brain-esp/`. `model-review.jpg` compares the partially assembled project with the powered display. Desktop states cover the assembly, cat reveal, display close-up, handoff and software scene. Mobile captures show the corresponding progression. Recordings include `assembly.webm`, `screen-to-software.webm`, `forward-reverse.webm`, `verification.webm`, and `mobile-assembly.webm`.

The assembly matches the supplied photo's recognizable component layout and colors. The close-up creates a clear humorous beat and the cat is aligned within the circular LCD. At full desktop close-up the source video is visibly soft. The screenshot of the software passage confirms the hardware chapter releases into the existing software composition; the software application remains explicitly labeled illustrative.

## Verification

- `npm run build` passed and produced all eight static routes. The existing bundler warning about a minified chunk over 500 kB remains because Three.js/R3F are still available to the other prototypes.
- `npx tsc --noEmit` passed.
- Playwright with local Chromium and SwiftShader verified desktop/mobile story states, video decoding (WebM and MP4), reversible deterministic assembly poses, independent video frame progression, pause on chapter exit and simulated hidden tab, resizing, refresh at intermediate progress, reduced motion, keyboard skip, Lite mode, WebGL initialization failure, no-JavaScript readable content, no mobile horizontal overflow and no console/page errors.
- At 390 × 844 the observed mobile resource total was 630,502 encoded bytes with no Three.js/R3F client chunks and no horizontal overflow. At reduced motion it was 397,316 bytes and the video was not requested. These are local Chromium measurements from this run, not real-user performance results.
- WebGL was exercised through SwiftShader, not a physical GPU. The hidden-tab event was simulated. Safari, real mobile devices, screen readers and battery use were not measured.
- Impeccable changed-file detection returned no findings; its visual detector reports the pre-existing Arial use in `brain-review.css`. Portfolio Design Director review used actual desktop/mobile renders. The main visual issue remains source-video softness at close range.

## Changed areas

The route, scene timeline, rendering input, styles, and reusable model library were updated. Cat extraction and browser verification scripts, optimized display assets, mobile renders, visual captures and this review were added. The production homepage, childhood car, and model inspector were verified unchanged.
