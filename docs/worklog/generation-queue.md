# Generation Queue Worklog

This file records what was done, why it was done, and which decisions were made while implementing the ERA2 generation queue.

## Working Rules

- Implementation source is Figma node links provided during the work, not saved screenshots.
- UI transfer and responsive layout come first.
- Business logic, queue engine, persistence, and bonus tasks come after UI review.
- Every meaningful implementation step should add a short entry here.

## 2026-06-24

### Project And Requirements Review

**Done:**
- Read `тз.md`.
- Confirmed the project stack: React 19, TypeScript strict, Vite, Tailwind CSS 4.
- Confirmed the project is frontend-only for this task, not Next.js, NestJS, Laravel, or mixed-stack.
- Reviewed existing FSD-like structure under `src/app`, `src/pages`, `src/widgets`, `src/features`, `src/entities`, `src/shared`.
- Reviewed app entry points, providers, layout, router, shared UI primitives, and global CSS tokens.

**Why:**
- The task requires changes across route composition, global providers, feature state, and shared UI conventions.
- Understanding the current app boundaries reduces the chance of placing business logic in pages or leaking deep imports across slices.

### Figma Connection Check

**Done:**
- Checked Figma through `figma_console` / Desktop Bridge, not the standard Figma MCP.
- Confirmed active file: `Era2 test (Copy)`.
- Confirmed file key: `F0fAgO7V6GqSyVA07m41S6`.
- Confirmed WebSocket Desktop Bridge is connected and responsive.
- Found local UI kit components: `Button`, `Badge`, `Card`, `Input`, `Pill`.

**Why:**
- Future implementation should use live Figma node links and Desktop Bridge context when transferring UI.
- The user explicitly asked not to use the standard Figma MCP path.

### Planning Documents

**Done:**
- Created `docs/superpowers/plans/2026-06-24-generation-queue.md`.
- Created `docs/worklog/generation-queue.md`.

**Why:**
- The implementation is multi-phase and crosses several FSD layers.
- The plan keeps UI-first work separate from later queue logic and bonus tasks.
- The worklog gives us a single place to record what changed and why as we proceed.

### Figma Desktop Queue Node Check

**Done:**
- Checked the desktop queue page node from the provided link.
- Confirmed node `2:173` is available through Figma Console/Desktop Bridge.
- Confirmed selected node name: `Queue / Desktop 1440`.
- Confirmed node size: `1440 x 1010`.
- Confirmed the node is on the `Queue` page.
- Retrieved the layout/dev tree through `figma_get_component_for_development_deep`, which uses the Desktop Bridge Plugin API.
- Did not use screenshots as an implementation source.

**Available from the node:**
- Top-level frame data: vertical auto-layout, fixed width, hug height, `era/bg` fill token.
- Header block: 64px height, horizontal layout, `era/bg` fill, `form/border` stroke.
- Body block: 160px horizontal padding, 40px top padding, 80px bottom padding, 24px vertical gap.
- Title row: heading, subtitle, and `Очистить готовые` action.
- Stats row: four 271px cards, 12px gap, 16px radius, `card/card` fill, `form/border` stroke.
- Toolbar: status chips group, spacer, sort control.
- Task list: six desktop rows, 1120px width, 10px vertical gap.
- Task rows: 16px horizontal padding, 14px vertical padding, 16px inner gap, 16px radius, status-specific borders/badges.
- Resolved Figma variables from collection `ERA2 · Color`, including `era/bg`, `era/fg`, `era/fg-dim`, `era/fg-mute`, `era/fg-low`, `era/accent-2`, `card/card`, `secondary/secondary`, and `form/border`.

**Limitations:**
- REST-backed Figma tools returned `429 Rate limit exceeded`.
- The reliable path for this node is currently Desktop Bridge Plugin API, especially `figma_get_component_for_development_deep`.

**Why:**
- This confirms we can transfer the desktop queue UI from live Figma node data instead of screenshots.
- The extracted structure is sufficient to start Phase 1 UI work when implementation begins.

### Header Reuse Decision

**Decision:**
- Do not implement the Figma `Header` from the queue frame as part of the new queue page.
- Reuse the existing app layout/header from `src/widgets/layout/ui/Layout.tsx` and `src/widgets/navigation/ui/Header.tsx`.
- Treat the Figma queue desktop node as the source for the page content/body area: title row, stats, toolbar, list, rows, states, and responsive behavior.

**Why:**
- The app already has a global `Layout` that mounts the product `Header`.
- Rebuilding the header inside the queue widget would duplicate existing app chrome and create inconsistent navigation/theme behavior.
- Keeping `QueuePage` thin and content-only matches the current architecture.

## Open Decisions

- Whether `/queue` should be visible in the main sidebar/header navigation or only reachable from the global status bar/direct URL.
- Whether restored `running` tasks should resume or be converted back to `queued`. Current plan recommends converting to `queued` on reload for deterministic client-only behavior.
- Whether to add a test runner if the project does not already have one. Dependencies require approval.

## Next Step

- Start Phase 1 from the plan: confirm the exact Figma node for the first UI unit, then implement the static route/page shell before adding any queue business logic.

### Phase 1 Static Queue UI Start

**Done:**
- Created the generation task entity slice:
  - `src/entities/generation-task/model/types.ts`
  - `src/entities/generation-task/model/seed.ts`
  - `src/entities/generation-task/index.ts`
- Added static seed data with mixed statuses for UI transfer.
- Created the queue feature UI primitives and components:
  - `ProgressBar`
  - `StatusBadge`
  - `TaskActions`
  - `QueueStats`
  - `QueueToolbar`
  - `TaskRow`
  - `TaskCard`
  - `EmptyState`
  - `LoadingState`
  - `ErrorState`
- Created the queue widget and page:
  - `src/widgets/generation-queue/ui/GenerationQueue.tsx`
  - `src/widgets/generation-queue/index.ts`
  - `src/pages/QueuePage.tsx`
- Added route `/queue` in `src/app/router/index.tsx`.
- Kept the existing app `Layout` and `Header`; the new queue UI starts from the Figma body/content area.

**Why:**
- This follows the agreed UI-first order.
- The static seed lets the desktop and mobile list states be built without introducing queue engine complexity yet.
- Keeping all business actions presentational for now prevents state logic from leaking into the visual transfer phase.

**Verification:**
- `npm run build` passed.
- `npm run lint` passed with 0 errors and existing warnings only.

**Dev server note:**
- The project default dev port is `8080`; direct `npm run dev` failed with `EACCES` on `127.0.0.1:8080`.
- Direct `npx vite dev --host 127.0.0.1 --port 5173` starts successfully when run foreground, but background server startup did not persist across shell calls in this environment.
- Browser visual verification is still pending.

### Radius Corrections From Figma Nodes

**Done:**
- Checked Figma node `2:195` (`stat`) through Desktop Bridge Plugin API.
- Confirmed stat card corner radius is `16px`.
- Checked Figma node `2:232` (`task`) through Desktop Bridge Plugin API.
- Confirmed task row corner radius is `16px`.
- Confirmed task thumbnail is square `56 x 56` with `12px` radius, not a circle.
- Confirmed task badges and action icon buttons use `8px` radius.
- Replaced queue-specific semantic Tailwind radius classes with exact arbitrary values:
  - stat cards: `rounded-[16px]`
  - task rows/cards: `rounded-[16px]`
  - task thumbnails: `rounded-[12px]`
  - badges and action icon buttons: `rounded-[8px]`
  - loading skeletons for stat/task shapes: `rounded-[16px]`

**Why:**
- Project Tailwind theme overrides radius tokens, so classes such as `rounded-2xl`, `rounded-xl`, and `rounded-lg` produced larger radii than the Figma design.
- Exact radius values keep the queue UI aligned with the provided nodes without changing global design tokens.

**Verification:**
- `npm run build` passed.
- `npm run lint` passed with 0 errors and existing warnings only.
- Opened `http://localhost:8080/queue` successfully in browser at desktop viewport.

### Tablet And Mobile Layout Pass

**Done:**
- Checked tablet node `2:366` through Desktop Bridge Plugin API.
- Checked mobile node `2:557` through Desktop Bridge Plugin API.
- Updated queue content spacing:
  - mobile body: `16px` horizontal padding, `24px` top padding, `48px` bottom padding, `20px` vertical gap;
  - tablet body: `32px` horizontal padding, `40px` top padding, `80px` bottom padding, `24px` vertical gap.
- Updated title typography:
  - mobile title `26px`;
  - tablet/desktop title `30px`.
- Hid `Очистить готовые` on mobile because the mobile Figma body starts with title/subtitle only.
- Updated stats layout:
  - mobile: 2x2 grid with `10px` gap, `82px` card height, `14px` padding, `24px` number text;
  - tablet and desktop: 4 columns, `93px` card height, `18px/16px` padding, `28px` number text.
- Updated toolbar behavior:
  - mobile: status chips only, horizontally scrollable;
  - tablet/desktop: chips plus sort control;
  - search remains desktop-only for now because it is an added logical control, not part of the mobile node.
- Updated task presentation:
  - tablet uses horizontal task rows from the tablet Figma node;
  - mobile uses stacked cards from the mobile Figma node;
  - mobile task thumbnails are `48 x 48` with `12px` radius;
  - mobile running cards use `top -> progress -> bottom row` ordering.
- Updated action buttons to be `34 x 34` on mobile and `32 x 32` from tablet upward.

**Why:**
- The first implementation used `lg` as the breakpoint for rows, which made tablet render mobile cards. The Figma tablet node uses horizontal rows at 768px.
- Mobile Figma has a simplified toolbar and no clear button in the page body.

**Verification:**
- `npm run build` passed.
- `npm run lint` passed with 0 errors and existing warnings only.
- Opened `http://localhost:8080/queue` and resized to tablet/mobile viewports. The global `DailyCheckIn` popup covered the screenshots, so detailed visual inspection should be repeated with that popup dismissed.

### Mobile Controls Restored

**Done:**
- Returned `Очистить готовые` to mobile as a full-width outline button under the page title.
- Returned search to mobile as a full-width rounded input inside the toolbar area.
- Returned sorting to mobile as a full-width rounded control under search.
- Kept status chips horizontally scrollable above search/sort.
- Preserved tablet/desktop compact behavior:
  - tablet/desktop keep sort beside chips;
  - desktop keeps search inline;
  - mobile stacks controls vertically to avoid clipping.

**Why:**
- Hiding controls on mobile made the mobile page functionally incomplete.
- A stacked mobile control group keeps feature parity while fitting the 390px layout cleanly.

**Verification:**
- `npm run build` passed.
- `npm run lint` passed with 0 errors and existing warnings only.
