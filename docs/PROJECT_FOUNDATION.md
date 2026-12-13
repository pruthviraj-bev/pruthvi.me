# Portfolio foundation

Status: Phase 1 implementation authorized. Astro and React were selected for the initial static homepage and isolated 3D experience. The website should reward curiosity about its owner through personal, exploratory content; do not invent biographical details. Hosting remains undecided.

## Product and architecture

Provisional destinations: Home (discovery), Workshop (projects, reverse engineering and decisions), Lab (experiments), Notebook (articles and rabbit holes), Museum (internet discoveries and website history), Personal (personality and timeline). These are working labels, not a finalized navigation system. Features include project internals, decision simulators, interconnected investigations, curated internet exhibits, a personal corner, interactive experiments and articles, a site archive and personal milestones.

Use stable identifiers, titles, slugs, descriptions, publication and update dates, tags, status, related identifiers, preview media and external links as candidate shared fields. Projects, articles, rabbit holes, experiments, exhibits, milestones and site versions can link across types. Start with files and explicit links; evaluate a CMS or database only when demonstrated needs justify it. Dates and public claims require owner-provided evidence.

## Creative direction

Explore futuristic minimalism, cinematic presentation, editorial readability, selected 3D and purposeful motion. Midnight, navy, electric blue, violet and off-white are candidates, not tokens. Preserve accessible contrast and legible typography. Avoid thoughtless repetition of bento grids, gradients, glass, neon, floating particles, fake terminals or metrics, skill bars, rounded cards, scroll hijacking, loading screens and generic marketing copy; a technique can be appropriate when it has a clear purpose.

Motion should guide, communicate or delight without delaying content. Prefer CSS for simple effects and a shared library for complex motion; justify GSAP and WebGL. Pause offscreen work, lazy-load 3D, offer reduced-motion and mobile alternatives, and never make essential information depend on 3D.

## Review workflow

Understand visitor value and read context; research references and propose a direction; evaluate dependencies and performance; implement only when authorized; inspect the rendered experience and interactions at desktop, tablet and mobile sizes; check accessibility, motion, performance and correctness; critique and refine; update documentation and report evidence. Source inspection alone is insufficient. Use Impeccable for critique, UI/UX Pro Max for focused research and Motion AI Kit for animation once installed and verified.

## Roadmap

0. Agent environment and research. 1. Creative identity. 2. Stack and application foundation. 3. Home and navigation. 4. Content and destinations. 5. Signature interactions. 6. Advanced 3D and motion. 7. Connected discovery. 8. Accessibility, performance and QA. 9. Deployment and evolution. Phases are provisional; Phase 1 has not begun.

## Preliminary technology questions

Astro with React islands is a promising content-first candidate if individual experiences can remain isolated; Next.js may fit a deeply interactive application with server features, while Vite React is simpler for an app but needs a deliberate publishing and SEO strategy. Compare actual prototypes before choosing. Markdown or MDX and file-based collections are initial candidates; MDX adds executable complexity. CSS variables and CSS Modules or Tailwind can support tokens; accessible primitives need evaluation. CSS first, Motion when justified; GSAP and Three.js/React Three Fiber/Drei or Spline only for specific needs. Consider Playwright, Vitest, automated accessibility checks and Lighthouse after an application exists. Compare Vercel, Cloudflare, Netlify and GitHub Pages against rendering needs and current limits before selecting hosting. No framework, hosting or runtime dependency is approved yet.
