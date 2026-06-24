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

### Global Status Bar UI

**Done:**
- Checked desktop placement node `2:701` through Figma Console/Desktop Bridge.
- Checked status states node `2:788` through Figma Console/Desktop Bridge.
- Added `src/features/generation-queue/ui/GlobalGenerationStatusBar.tsx`.
- Exported the status bar through `src/features/generation-queue/index.ts`.
- Mounted the status bar globally in `src/app/App.tsx`.
- Implemented UI-only states:
  - hidden when there are no active tasks;
  - single task card;
  - multi task card;
  - collapsed pill support for later wiring.
- Used temporary active-task selection from `generationTaskSeed` until Phase 2 introduces the shared queue store.
- Added `/queue` navigation through the existing `useNavigate` router hook.
- Matched the Figma status bar direction:
  - desktop/tablet fixed bottom-right with `24px` offset;
  - mobile fixed full-width bottom panel with safe-area padding;
  - `18px` card radius, `8px/10px` inner thumbnails, `era/bg-2` fill, accent border and subtle glow.

**Why:**
- The global status bar is part of the UI transfer gate and should appear across pages before business logic is introduced.
- Keeping it seed-driven for now avoids introducing reducer/provider behavior ahead of the agreed UI-first order.

**Verification:**
- `npm run build` passed.
- `npm run lint` passed with 0 errors and existing warnings only.
- Opened `http://localhost:8080/queue` at desktop `1440 x 920`; the status bar region and `Открыть очередь` action are present.
- Opened `http://localhost:8080/queue` at mobile `390 x 844`; the status bar remains present as the bottom panel.
- Browser console showed only the React DevTools development hint, no app errors.

### Global Status Bar Collapse And Single-State Refinement

**Done:**
- Checked Figma node `2:844` for the expanded multi-task state.
- Checked Figma node `2:809` for the one-task state.
- Checked Figma node `2:794` for the collapsed state.
- Replaced the header spinner with the existing project progress-ring pattern from `GenerationLoader` / `.animate-progress-ring`.
- Added internal expanded/collapsed state for status bars with two or more active tasks.
- Made the expanded multi-task header collapse the status bar.
- Made the collapsed pill expand the status bar instead of navigating away.
- Kept the one-task state as a separate `300px` card with the right-side queue navigation arrow and no collapse behavior.

**Why:**
- The Figma states separate one active generation from multiple active generations.
- Collapse/expand is only meaningful when two or more queue items are active; a single item should navigate to the queue page instead.
- Reusing the existing progress-ring animation keeps the status indicator consistent with the project without adding dependencies.

**Verification:**
- `npm run build` passed.
- `npm run lint` passed with 0 errors and existing warnings only.
- Browser MCP check on `http://localhost:8080/queue` confirmed expanded multi-task state, collapse to pill, and expand back to multi-task state.

### Collapsed Status Bar Match

**Done:**
- Rechecked exact Figma node `2:790` for `StatusBar/collapsed`.
- Adjusted collapsed status bar to a fixed compact pill instead of a full-width mobile panel.
- Matched collapsed pill structure more closely: `37px` height, `180px` minimum width, `14/16px` horizontal padding, `8px` gap, rounded-full shape, `era/bg-2` fill, accent border, and `0 8px 24px` shadow.
- Changed the collapsed indicator to the Figma-like stroked circular mark without the inner `E`.
- Added Russian pluralization for the collapsed generation count.

**Why:**
- The exact collapsed node is a compact hug-content pill, while the previous implementation inherited the full-width mobile status-bar behavior.

**Verification:**
- `npm run build` passed.
- `npm run lint` passed with 0 errors and existing warnings only.

### Mobile Status Bar Placement And Motion

**Done:**
- Checked Figma node `2:946` for mobile chat placement.
- Checked exact mobile status wrapper node `2:971`.
- Added expand/collapse animations with `prefers-reduced-motion` support.
- Centered collapsed status pill content and kept its fixed compact width.
- Added global status-bar reserve CSS variables from `GlobalGenerationStatusBar`.
- Added `era-statusbar-content-reserve` to `Layout` so page content gets bottom space when the fixed status bar is visible.
- Added a mobile-only extra reserve for workspace pages with a composer (`/text`, `/design`, `/video`, `/audio`, `/create`).
- Added mobile-specific multi-task status bar rendering:
  - compact `55px` panel;
  - `14px` radius;
  - `52px` header row;
  - `3px` progress line;
  - list/footer hidden on mobile;
  - desktop/tablet expanded list behavior preserved.

**Why:**
- In Figma mobile, the status bar sits above the composer/chat input and does not cover it.
- A fixed global component needs a matching content reserve; otherwise the last page content can be hidden under the status bar.
- The mobile design is intentionally compact, unlike the desktop expanded multi-task card.

**Verification:**
- `npm run build` passed.
- `npm run lint` passed with 0 errors and existing warnings only.
- Browser MCP check on `http://localhost:8080/text` at mobile viewport confirmed the compact status bar renders as a `351 x 57` fixed panel and does not cover the prompt input in the checked state.

### Content Reserve Placement Fix

**Problem:**
- The previous step put `era-statusbar-content-reserve` (a `padding-bottom`) directly on `<main>` in `Layout`.
- Workspace pages (`/text`, `/design`, `/video`, `/audio`) are a fixed-height app shell: an outer `h-[calc(100vh-header)]` flex column with an inner `flex-1 overflow-y-auto` scroll area and a sticky `shrink-0` composer.
- Padding on `<main>` grew the page past the viewport, which scrolled the whole shell (composer included) instead of only the chat content.

**Done:**
- `Layout`: apply `era-statusbar-content-reserve` to `<main>` only for non-workspace pages (those scroll with the body, so the reserve is correct there).
- Workspace pages: moved the reserve onto their inner `flex-1 overflow-y-auto` scroll area, so only the chat content reserves space and the composer stays put.
- Removed the `--generation-statusbar-mobile-reserve-extra` variable and the matching `calc()` in the mobile `era-statusbar-content-reserve` rule. It was a workaround for the broken `<main>` approach (it added the composer height to the reserve); with the composer as a separate flex sibling it is no longer needed.

**Why:**
- The reserve must affect only the scrollable content, not the whole shell, otherwise the always-visible composer scrolls away.

### Mobile Status Bar Lifted Above Composer

**Problem:**
- On mobile workspace pages the status bar used a hardcoded `--generation-statusbar-mobile-bottom: 175px`, but composers differ in height (and the textarea auto-resizes), so the bar sat on top of the composer on taller pages (e.g. `/video`).

**Done:**
- Tagged every workspace composer wrapper with `data-workspace-composer` (`/text`, `/video`, `/audio`, `/design`).
- `GlobalGenerationStatusBar`: replaced the static `175px` with a dedicated effect that measures the composer via `ResizeObserver` and sets `--generation-statusbar-mobile-bottom = composer height + 12px gap`.
- The effect re-runs on route change (`location.pathname`) so the active composer is picked up when navigating between workspace pages; it falls back to a `12px` offset on non-workspace pages.

**Why:**
- The bar must float just above whatever composer is currently mounted and follow its height as the textarea grows, instead of relying on a single fixed value.

**Verification:**
- `npm run build` passed.

## 2026-06-24 (продолжение)

## Phase 2: Queue Logic

### Tasks 11–14: Reducer, Selectors, Engine, Provider, Persistence, UI Wiring

**Done:**
- Created `src/features/generation-queue/model/queueReducer.ts`: state shape (`tasks`, `filters`, `loading`, `error`), all required actions (INITIALIZE, INIT_ERROR, RETRY_INIT, TICK, START, COMPLETE, FAIL, CANCEL, RETRY, DELETE, CLEAR_DONE, SET_FILTER_STATUS, SET_SORT, SET_SEARCH).
- Created `src/features/generation-queue/model/selectors.ts`: `selectCounts`, `selectActiveTasks`, `selectRunningTasks`, `selectQueuedTasks`, `selectAverageProgress`, `selectVisibleTasks` (filters + sort + search combined).
- Created `src/features/generation-queue/model/useQueue.ts`: public hook exposing state values and action callbacks.
- Created `src/features/generation-queue/model/QueueProvider.tsx`: `useReducer` + context, simulated 600ms init delay, 5% random init failure, localStorage save/restore (running tasks converted to queued on reload), engine lifecycle.
- Created `src/features/generation-queue/model/queueEngine.ts`: `MAX_CONCURRENT = 2`, FIFO slot management, per-task `setInterval` ticks (500ms), type-dependent durations (text 8s / image 12s / audio 20s / video 30s), ~15% random failure with varied error messages, immediate `stopTimer` on cancel, full `destroy()` on unmount.
- Mounted `QueueProvider` in `src/app/providers/AppProviders.tsx` via public `@/features/generation-queue` API.
- `GenerationQueue.tsx` (widget): replaced static seed with `useQueue`; wired loading/error/empty/no-results states, stats, toolbar filters/sort/search with 300ms debounce, task list with per-task cancel/retry/delete, `clearDone` button.
- `GlobalGenerationStatusBar.tsx`: removed seed dependency; reads `activeTasks` and `averageProgress` from `useQueue` — single source of truth confirmed.
- `QueueToolbar.tsx`, `TaskActions.tsx`, `TaskRow.tsx`, `TaskCard.tsx`: all accept and forward action callbacks.
- `EmptyState.tsx`: added `filtered` prop for no-results vs truly empty state.

**Persistence decision:** Running tasks are converted to `queued` on localStorage restore. This is deterministic and safe — a client-only mock engine cannot safely resume mid-progress state after reload.

**Verification:**
- `npm run build` passed (✓).
- `npm run lint` passed (0 errors, 16 pre-existing fast-refresh warnings only).

## Phase 3: Bonus Tasks

### Task 17: UX Enhancements

**Type filter:**
- Added `type: GenType | "all"` to `QueueFilters` in the reducer.
- Added `SET_FILTER_TYPE` action and `setFilterType` in `useQueue`.
- `selectVisibleTasks` now filters by type before applying search.
- `QueueToolbar`: new icon-based type filter row (Все / Текст / Изображение / Видео / Аудио). Icons show on all breakpoints; labels appear from `sm` upward. Active type has `bg-[var(--c-bg-3)]` highlight with `aria-pressed`.

**Undo for delete and clear done:**
- Added `RESTORE_TASKS` action to reducer: merges tasks back by id (deduplicates).
- Added `restoreTasks` to `useQueue`.
- `GenerationQueue` widget: local `undoPending` state + 5s `setTimeout`. On delete or clearDone, saves removed tasks and shows a slide-up undo toast. Clicking «Отменить» dispatches `RESTORE_TASKS` and clears the timer. Toast has `aria-live="polite"` for screen readers.

**prefers-reduced-motion:**
- `ProgressBar`: added `motion-reduce:transition-none` to width transition.
- `animate-progress-ring` in `styles.css`: added `@media (prefers-reduced-motion: reduce)` block that disables animation and sets a static `stroke-dashoffset: 54` (half-filled indicator).
- Status bar expand/collapse animations already had `motion-reduce` coverage from Phase 1.

**Aria / accessibility:**
- `ProgressBar`: replaced `aria-hidden` with `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`.
- `QueueStats` cards: added `aria-label` combining label and count (e.g. «В очереди: 3»).
- Status filter chips and type filter buttons: added `aria-pressed` for current selection state.
- Undo toast: `aria-live="polite"` + `aria-atomic="true"`.

**Verification:**
- `npm run build` passed (✓).

## Open Items After Phase 3

- Task 15 browser checks pending: max 2 concurrent, cancel stops progress, retry queues task, status bar hides when idle, counts match between bar and page, localStorage restore.
- Phase 3 (bonus) not started: tests, undo/optimistic UI, type filter, keyboard/aria improvements.

## Phase 2 Bug Fixes And Polish

### Queue Engine Not Starting (Bug Fix)

**Problem:**
Two bugs prevented the queue from running at all after page load.

1. **Timer cleanup order in `tick()`**: cleanup ran AFTER `startTask` calls. Newly created timers were immediately killed because the task IDs were not yet in `runningIds` (computed from the pre-START snapshot).
2. **Seed normalization missing**: `generationTaskSeed` contains tasks with `status: "running"`. The engine only picks up `queued` tasks in `tick()`, so seed running tasks sat frozen forever.

**Fixed:**
- `queueEngine.ts`: moved timer cleanup BEFORE `startTask` loop so new timers are never touched by the cleanup pass.
- `QueueProvider.tsx`: normalize seed tasks the same way as localStorage restore — `running → queued, progress → 0` — before dispatching `INITIALIZE`.

### Empty Queue After Reload (Bug Fix)

**Problem:** Page showed "Здесь пока пусто" on load. `localStorage` had stored `[]` from a previous broken session. `[] ?? generationTaskSeed` returns `[]` (empty array is not `null`), so seed was never used.

**Fixed:**
- `STORAGE_KEY` bumped to `era2:generation-queue:v1` to bust stale cache.
- `loadFromStorage`: returns `null` when parsed array is empty, so seed is used as fallback.

### Demo Reset Button

**Done:**
- Added `resetToSeed()` to `useQueue`: calls `engine.destroy()` to stop all timers, then dispatches `INITIALIZE` with normalized seed.
- Added «Демо» button in the queue page header (always visible, desktop and mobile).
- Added «Запустить демо снова» button inside `EmptyState` when queue is empty and not filtered.

### Sort Dropdown Styling

**Done:**
- Replaced native `<select>` in `QueueToolbar` with `DropdownMenu` (Radix UI) styled in ERA2 design language.
- Trigger: rounded-full pill matching status filter chips, ChevronDown rotates 180° on open.
- Menu: `rounded-[12px]`, `bg-[var(--c-bg-2)]`, dark shadow, `p-1` padding, `rounded-[8px]` items with hover/focus states.
- Active option shows accent-colored `Check` icon.
- Mobile: trigger is `w-full` with `justify-between`; menu width matches trigger via `var(--radix-dropdown-menu-trigger-width)`. Desktop: `w-auto`, `min-w-[160px]`.

**Verification:**
- `npm run build` passed (✓) after each fix.
- Tested locally — queue starts correctly, engine runs, demo reset works, sort dropdown styled correctly on all breakpoints.
