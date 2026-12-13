# Technology evaluation

## Phase 1 decision

Astro with React was selected for the initial static homepage: it delivers HTML for the content and routes while a separately imported React Three Fiber scene can be omitted on mobile and reduced-motion devices. Next.js would add application/server conventions without a current server requirement; Vite React would require additional work for static content and SEO. Three.js and React Three Fiber implement the prototype; direct scroll progress drives the scene without a second animation library. MDX, a CMS and hosting remain undecided. The production build is the initial compatibility test, not proof of runtime performance.

Research snapshot: December 2026. This is a recommendation for later validation, not a framework decision or authorization to scaffold. Requirements come from [project foundation](PROJECT_FOUNDATION.md).

## Recommendation to test in Phase 2

Prototype **Astro with React islands**, static output, file-based Markdown content collections and MDX only where a real interactive article needs components. This supports a readable, indexable notebook and museum with interactive workshop and lab islands without making every page a hydrated React app. It is a hypothesis: prototype one interactive article, one route transition and one lazy 3D experiment, and measure mobile bytes, responsiveness, keyboard behavior, reduced motion and content workflow before approval. Islands must coordinate lifecycle and state, especially during client navigation; intensive persistent cross-page experiences may favor Next.js. No database, CMS, animation package, 3D engine or hosting vendor is essential to establish content fundamentals.

| Requirement | Astro + React | Next.js | React + Vite |
| --- | --- | --- | --- |
| Blog, MDX and relationships | Content collections, schema validation and references support structured linked content. [MDX integration](https://docs.astro.build/en/guides/integrations-guide/mdx/) and React islands can embed interactive demos. | MDX integration supports components and route content, but frontmatter parsing/collections require additional configuration. Relationships need a content layer. | MDX, routing, content schemas and relationship tooling must be chosen and assembled. Straightforward for an app, more work for an editorial site. |
| 3D and interactive articles | React Three Fiber is possible inside a hydrated island; isolate and lazy-load. Cross-island state needs deliberate design. | React components, dynamic loading and R3F fit complex client experiences; server/client boundaries add constraints. | Direct React integration and client state are straightforward; same WebGL budget concerns. |
| Transitions | [View transitions](https://docs.astro.build/en/guides/view-transitions/) and optional client router, subject to browser and lifecycle constraints; offer ordinary navigation fallback. | Client navigation and React animation options; test shared-element behavior and browser support. | Client router and transition behavior require selection and implementation. |
| SEO and static hosting | Prerendered HTML by default suits articles; per-route metadata, semantic structure and sitemap still require care. | Metadata APIs and prerendering are available; [static export](https://nextjs.org/docs/app/guides/static-exports) omits server-dependent features. | A basic client-only SPA needs extra prerender/SSR work for reliable initial HTML and metadata. Vite's [SSR API](https://vite.dev/guide/ssr) is low-level. |
| Bundle and maintenance | Islands can avoid site-wide hydration, but React and heavy 3D still cost bytes where used; added framework and island boundaries require learning. | Server components and code splitting can reduce client work, but not automatically; framework conventions and server/deployment behavior add complexity. | Simple dev server/build tool, but a content-first site needs more assembled infrastructure. All three require measurement rather than presumed bundle superiority. |

References: [Astro islands](https://docs.astro.build/en/concepts/islands/), [content collections](https://docs.astro.build/en/guides/content-collections/), [Next MDX](https://nextjs.org/docs/app/guides/mdx), [Next metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images), [Vite static deploy](https://vite.dev/guide/static-deploy.html).

## Content and styling

Begin with version-controlled Markdown and stable IDs, explicit related-content references and build-time validation. MDX is executable code: use trusted authored content only and review imports. Astro collections are a strong candidate, not a requirement; a headless CMS is optional if nontechnical editing, multi-author workflows or remote publishing actually become necessary. No recommendation engine is needed for curated links.

CSS custom properties are suitable for eventual design tokens; compare CSS Modules with Tailwind after a small prototype. Neither is necessary to settle the identity today. Use semantic HTML and only add accessible primitives where custom interaction complexity justifies them; verify keyboard and screen-reader behavior rather than assuming a component library guarantees accessibility.

## Motion and 3D

Use native CSS for small transitions and test the [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) with graceful fallback. [Motion](https://motion.dev/docs/react) is a candidate shared library for gestures, springs and layout motion when CSS is insufficient. [GSAP](https://gsap.com/docs/v3/) is an optional timeline/scroll tool when requirements warrant a second system; check current license terms for each use. Respect reduced motion and do not delay navigation. Introduce [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/) and [Drei](https://github.com/pmndrs/drei) only for a justified interactive 3D feature, with low-power alternatives and visibility-based pausing. [Spline](https://spline.design/) trades code control for an authoring tool and service dependency; review pricing, output, loading and licensing before choosing it. Avoid shipping these tools merely for decoration.

## Hosting and costs

Static output preserves portability. [Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/), [Netlify](https://docs.netlify.com/build/frameworks/) and [Vercel](https://vercel.com/docs/frameworks) can host static deployments and offer framework-specific capabilities, each with changing free-tier usage limits, deployment constraints and pricing. Compare actual builds, bandwidth, image optimization and server needs at launch; do not assume a free tier will remain sufficient. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) is a simple static-only option, with published use and size limits; it cannot run server-side features. Dynamic rendering would require evaluating a compatible host adapter or server and its operational cost.

## Testing

Use a single browser automation stack where practical: Playwright can cover interaction, multiple viewport sizes, screenshots and console assertions. Its [accessibility guidance](https://playwright.dev/docs/accessibility-testing) supports automated scans, but manual keyboard, screen-reader and reduced-motion checks remain necessary. Vitest is a candidate for meaningful pure logic tests; use [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) plus browser performance profiling on representative devices and networks. Browser tooling should be selected from actually available integrations, and verified separately; this document does not claim an installation.

## Open decisions

Choose visual direction first; then compare the prototype's content workflow, interaction persistence, hosting needs and measured performance. Confirm owner preferences for authoring, search, dynamic features, hosting and maintenance before an architecture decision. No dependencies were installed as part of this evaluation.
