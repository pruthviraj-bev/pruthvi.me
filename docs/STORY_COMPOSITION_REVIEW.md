# Story composition and transition review

The owner identified the radio crossing its caption and the carton appearing abruptly during the radio chapter. The review covered the entire current prototype through the software passage, without adding future chapters or changing model geometry.

## Corrections

- Radio framing is wider, with its body and antenna beside the caption. The caption waits until the radio settles. The radio arrives from the distance and recedes below the scene into opaque fog before being hidden, instead of disappearing while still visible.
- The car background now recedes beyond the fog before rendering is stopped. Its carried motor remains at the continuous handoff transform.
- The carton enters from below, holds through collection/closure, and drops away continuously. The motor follows a separate deeper route around the radio; supporting parts are staged lower to clear the collection caption.
- The motor close-up caption has a reserved upper-left area to avoid the propeller sweep.
- Removed the old near-instant camera reposition at .728–.729. The camera now travels continuously from the display past the receding hardware toward the software scene. The application enters from below and turns toward the camera, then settles into its existing layered interaction. Software framing is wider and offset to leave room for the caption.
- Mobile chapter artwork now uses two semantic-free visual layers with deterministic scroll-linked crossfades, rather than replacing a visible image abruptly. The next image is warmed one stage ahead; an unloaded incoming image does not prematurely replace its predecessor. Removed the obsolete connection-path SVG and signal marker inherited from the discarded illustrative motor controller. The last carton still remains until the ESP entrance.

## Review evidence

`composition-review.mjs` captured the current story at 29 desktop positions, including the intervals between chapter endpoints. Additional captures cover 1920×1080, 1280×720 and 390×844. Actual rendered desktop and mobile montages were inspected. Files are under `screenshots/brain-composition/`, including `wide-review.jpg` and `mobile-review.jpg`. They show intermediate states, so a mobile crossfade can intentionally contain both images.

`visibility-check.mjs` checks actors at their entrance/exit boundaries using their actual bounds, camera frustum and fog depth. Radio, carton, breadboard, hardware exit and application entrance passed. Radio geometry at its hide boundary was entirely beyond fog depth 27; the carton and other checked actors were outside the frustum at their boundaries. The motor handoff remains protected by its separate matrix/reversal check.

The production build and TypeScript passed. Story and hardware regression assertions passed during review, including forward/reverse restoration, resize, intermediate refresh, keyboard skip, idle rendering, Lite persistence, reduced motion, graphics failure and readable no-JavaScript content. Desktop/mobile checks reported no page errors or horizontal overflow and no automatic mobile graphics download. The final production story regression also passed after removal of the stale mobile connection effect.

## Limits

This is a review of the current childhood-to-software prototype. Sound, future ambitions and adult exit remain outside this polish. Entering and exiting objects can be intentionally cropped by the viewport edges while travelling; the review aims to eliminate discontinuous visibility changes and primary text obstruction, not to keep every transitional object fully on screen. Testing used Chromium and SwiftShader; real-device GPU performance, Safari and subjective motion comfort still need owner review. The mobile experience remains authored imagery, not real-time 3D. No application framework, model contract, inspector or production homepage was replaced.
