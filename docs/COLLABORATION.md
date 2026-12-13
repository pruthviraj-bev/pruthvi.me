# Codex + OpenCode collaboration

Two agents, one shared brief, no uncontrolled loops. Codex leads implementation
and integration. OpenCode reviews independently and implements only when
explicitly delegated a scoped task in its own worktree.

```text
Owner ── approves scope, commits, merges, paid models
  │
Codex (lead) ── plans, implements, integrates; evaluates OpenCode findings
  │  human runs (or Codex TUI, see Limitations)
  ▼
scripts/collab/review.sh ──► opencode run --agent reviewer (read-only)
  │                              captures .collab/reviews/<stamp>-<task>.md
  ▼
Codex reads capture, verifies each finding against source, fixes what is
justified, then requests at most one final verification pass (deadline cap)
```

## Environment audit (13 Dec 2026)

| Item | Finding |
| --- | --- |
| Codex | `codex-cli 0.177.3` standalone (`~/.local/bin/codex`); 0.177.4 available. `codex login status`: Logged in using ChatGPT. Default model `gpt-6.1-sol`, reasoning low. `codex doctor`: config/auth/git OK; warnings for optional MCP env, thread inventory duplicates; project trust_level `trusted`. |
| OpenCode | `v2.5.1` (`~/.opencode/bin/opencode`), shared background service running. `opencode auth list`: OpenAI, OpenCode Personal, OpenCode Console stored. `opencode models`: 858 entries incl. `opencode/*-free` (current session model `opencode/muse-ember-1.1-free`) and a local `omniroute` provider. **No MCP servers configured in OpenCode.** |
| Project config before setup | `.codex/config.toml` (Motion MCP only) + `.codex/hooks.json` (Impeccable hook, trusted hash present). No `opencode.json`, no `.opencode/`. Because `codex exec` has no `-a` flag, Codex's non-interactive forms are `codex exec -s <sandbox>` and `codex review`. |
| Git state | `main` tracks `origin/main`, but only `README.md` is tracked (commit `85a4704`). The entire site — `src/`, `docs/`, `public/`, `AGENTS.md`, `PRODUCT.md` — is untracked. A worktree from HEAD would be an empty shell. **No commit was made during setup.** |

Credentials were never printed or copied into the repository. The global
OpenCode config contains a provider API key outside the repo; treat
`~/.config/opencode/` and `~/.codex/auth.json` as private, never commit them.

## Shared context

Both agents read `AGENTS.md` automatically. `opencode.jsonc` additionally
loads `PRODUCT.md`, `docs/PROJECT_FOUNDATION.md`, `docs/DESIGN_GUIDELINES.md`,
`docs/TECHNOLOGY_EVALUATION.md`, `docs/PROJECT_STATUS.md`, and this file.
Codex relies on `AGENTS.md` links to the same documents. Project truth lives
in those docs, not in either agent's memory.

| Skill (`/.agents/skills/`) | Codex | OpenCode | Notes |
| --- | --- | --- | --- |
| `portfolio-design-director` | Project-local skill | Discovered via `.agents/skills` compatibility source | Single copy, no duplication. Both sessions list it. |
| `impeccable` | Hook configured (`.codex/hooks.json`) | Discovered; loaded successfully in reviewer test | Detector/engine behaviour still partially unverified per PROJECT_STATUS. |
| `ui-ux-pro-max` | Discovered | Discovered | Python search script runs under both; verify Python env per session. |
| `motion*` (8 stubs) | Skills + Motion MCP in `.codex/config.toml` (enabled, **not logged in**) | Skills discovered; **no MCP server configured** | Motion MCP is Codex-only today. Add it to OpenCode separately if needed (`opencode mcp add`). Motion+ not configured anywhere. |

Do not copy these skills into `.opencode/skills/` — OpenCode already finds
`.agents/skills`, and duplicates would shadow unpredictably.

## Roles and permissions

Codex owns: planning, implementation in the main checkout, integration,
final verification, documentation updates, and evaluating OpenCode findings
before acting on them (findings are hypotheses until Codex checks the code).

OpenCode (`reviewer` agent, `opencode.jsonc`): code/UI/UX/Three.js/animation/
performance/accessibility review and research. Hard denies: all edits,
all subagents, and every shell command except `git status|diff|log|show`,
`ls`. 50-step cap. This matters because non-interactive runs use `--auto`,
which approves anything not explicitly denied — for `reviewer`, mutation is
denied, not merely discouraged.

OpenCode (`implementer` agent): only via `scripts/collab/implement.sh` in an
assigned worktree. Denies subagents, commits, pushes, merges, and invoking
either CLI. The script refuses the main checkout and non-worktree dirs.

## Delegation workflow

```bash
# Review (host shell; see Limitations for the Codex-sandbox constraint)
COLLAB_MODEL=opencode/muse-ember-1.1-free \
  ./scripts/collab/review.sh homepage-review "<scoped prompt>"

# Codex then reads .collab/reviews/<stamp>-<task>.md, verifies findings,
# implements justified fixes, and may run ONE more pass when approved:
COLLAB_ALLOW_EXTRA=1 ./scripts/collab/review.sh homepage-review "<recheck prompt>"
```

Guards in `review.sh`: nested-delegation env check (refuses agent loops),
per-task iteration cap (default 2), git-status drift report, stderr capture.
`experimental.subagent_depth: 1` plus reviewer/implementer subagent denies
make recursive agent-spawning structurally impossible inside OpenCode.

Equivalent Codex-side invocation (interactive TUI, owner-supervised):

```text
Run exactly once: COLLAB_MODEL=opencode/muse-ember-1.1-free ./scripts/collab/review.sh <task> "<prompt>"
Then read the capture, verify findings against source, edit nothing else.
```

## Parallel development (worktrees)

```bash
scripts/collab/worktree-new.sh <task-id>     # ../pruthvi.me-<task-id>, branch collab/<task-id>
scripts/collab/implement.sh <task-id> <worktree-dir> "<prompt>"
```

Rules: one task = one worktree = one file-ownership list in the task prompt.
Neither agent edits the main checkout while the other works. Merge/commit
only with explicit owner approval after Codex reviews the captured diff.

**Current blocker:** `worktree-new.sh` correctly refuses today (exit 3,
proven) because the main checkout is almost entirely untracked. Owner must
commit a baseline first. Codex's own `--worktree` mode has the same limit.

## Coordination state

| Task | Owner | Status |
| --- | --- | --- |
| Collaboration setup | OpenCode (this session) | Done, pending owner review. No website changes, no commits. |
| Homepage review findings | OpenCode reviewer → verified by OpenCode lead + Codex | Awaiting owner decision on fix order. No fixes implemented. |
| Baseline commit / branch hygiene | Owner | **Blocker** for all worktree workflows. Decide before next feature work. |
| Playwright browser | — | `chromium-1259` full build present; use `executablePath` (headless-shell package missing). Live checks passed: see test results. |

Handoffs: `.collab/reviews/` (gitignored, local by design). Decisions and
blockers go in this file and `docs/PROJECT_STATUS.md`, not in chat alone.

## Collaboration test results (13 Dec 2026)

1. **Reviewer smoke:** `opencode run --agent reviewer` replied as expected.
2. **Permission proof:** reviewer asked to write a file → `EDIT_DENIED`, file
   absent. Asked to run mutating shell → `SHELL_DENIED`, file absent.
3. **Real delegation (host shell):** `review.sh homepage-review` completed in
   a fresh OpenCode session; working tree unchanged. Findings below.
4. **Codex evaluation:** `codex exec` (gpt-6.1-sol, low) read the capture and
   independently verified the three High findings: **AGREE** heading ramp
   (`home.css:74`, opacity ≈0.19 at scene 0.5), **AGREE** ≈1.09 MB optional
   chunks (1,092,325 B measured in `dist/`), **DISAGREE** “invisible tab
   stops” as stated (headings are non-focusable; Explore stays visible).
   Codex's first fix: shorten the heading ramp. SHA-256 of all homepage
   sources unchanged after every Codex run.
5. **Codex-initiated delegation — mechanism proven, sandbox path blocked:**
   Codex invoked `review.sh` exactly as instructed three times. Inside
   Codex's `workspace-write` sandbox the nested OpenCode run failed three
   ways: EROFS opening `~/.local/share/opencode/log/opencode.log`; with
   `--add-dir` that path, “Standalone server exited before reporting
   readiness”; with `--server` passthrough, `EPERM` reaching
   `127.0.0.1:<service-port>`. **Do not claim automatic Codex→OpenCode
   delegation works from sandboxed `codex exec`.** Options, owner’s choice:
   run `review.sh` from the host shell and let Codex read the capture
   (proven path, used above), or `codex exec -s danger-full-access` for a
   review-only turn (reviewer denies still apply, but the sandbox guard is
   gone — explicit owner approval required, never the default).

### Homepage findings (condensed; full text in `.collab/reviews/`)

- **Visual High:** mid-flight heading near-invisible for a long dwell
  (`view-345.png`; title already faded, heading opacity 0.21 live). Fix
  first: earlier ramp + scrim. **Medium:** Explore/pause persist over the
  Discover section (`view-1080.png`); solid header cuts the planet at 32px
  scroll. **Low:** placeholder “Selected discoveries”, repeated
  “Still becoming”.
- **Architecture Medium:** relief geometry never explicitly disposed
  (`Landscape.tsx:63,106`); duplicated magic numbers CPU vs GLSL
  (`:8,19-22,40,51-52`); implicit lifecycle booleans and no failed/retry
  state on context loss (`experience.ts:146-149`). **Low:** no OG/Twitter
  tags, placeholder favicon (`Base.astro:9-16`).
- **Performance High:** 1,092,325 B raw / ~296 KB gzip optional chunks load
  when the hero first becomes visible (`experience.ts:100`). **Medium:**
  scroll handler forces two layout reads + four writes per tick (`:28-36`);
  ~44k vertices and an unculled sphere for a limb sliver. **Low:** single
  1672px source, no srcset — soft on ultrawide (verified live at 2560px).
- **Accessibility:** opacity-hidden flight heading stays in the a11y tree
  (real, but headings are non-focusable — severity overstated, Codex +
  lead agree). Pause glyph is visually tiny/transparent though its target
  is 44px (low). `#ffdaab` focus outline over bright limb risks <3:1
  (medium — use dual-tone). Mobile menu auto-focuses on pointer click
  (`Base.astro:48`, low).
- **PROJECT_STATUS corrections:** “61 canvas clears/450ms” conflicts with
  the 24fps-throttled dust loop (≈11 expected) — re-measure. “Save-Data
  stops movement” is overstated: manual Resume re-enables dust/parallax,
  only WebGL stays blocked. “Scroll controls lens” — FOV is constant;
  zoom is a view-offset crop. Cosmic direction labelled both “superseded”
  and the active milestone — reconcile.
- **Verified live (Playwright, local `dist/`):** desktop flight loads the
  two chunks and reverses cleanly; reduced-motion and mobile request zero
  graphics chunks; zero horizontal overflow at 390/1280/2560px; skip link
  is first Tab stop. Unverified everywhere: real-GPU frame rate/energy,
  screen-reader behaviour, Safari/Firefox, field Web Vitals.

## Safety, cost, and limits

- Never commit `~/.config/opencode/`, `~/.codex/auth.json`, or `.collab/`
  (gitignored). No API keys in `opencode.jsonc`; use `{env:VAR}` if ever needed.
- Iteration cap 2 per task (script-enforced). Reviewer 50 steps, implementer
  80. `subagent_depth: 1`. No agent may invoke the other CLI recursively;
  `review.sh`/`implement.sh` refuse nested runs via env flag.
- Test cost (measured): OpenCode runs used the free Muse model; three Codex
  exec runs used ≈45k tokens total at low effort. A paid Zen model must be
  chosen deliberately via `COLLAB_MODEL`. Model inheritance means an
  unpinned run uses your configured default — check plan limits first.
- `--auto` is only acceptable with the deny-first `reviewer`/`implementer`
  agents. Never add `--dangerously-bypass-approvals-and-sandbox` (Codex) or
  unrestricted shell allows to delegation paths.
- Known gaps: Motion MCP is Codex-only and not logged in; Playwright needs
  full-chromium `executablePath`; worktrees blocked until a baseline commit;
  Codex-sandbox nested delegation blocked (above).

## Using this system

1. State the task, owned files, and acceptance criteria in one prompt.
2. Review: `review.sh` → Codex verifies → fix → one recheck pass max.
3. Implement in parallel: baseline committed → `worktree-new.sh` →
   `implement.sh` → Codex reviews captured diff → owner approves merge.
4. Update this file + `PROJECT_STATUS.md` with the outcome and evidence.
