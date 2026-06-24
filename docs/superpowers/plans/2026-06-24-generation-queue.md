# Generation Queue Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the ERA2 generation queue page and global generation status bar from the Figma references, with UI implemented first and queue business logic added after the visual layer is complete.

**Architecture:** The project is a React 19 + Vite + TypeScript app with Feature-Sliced Design conventions. The queue domain will live in `entities/generation-task`, queue state and actions in `features/generation-queue`, screen composition in `widgets/generation-queue`, and the route in `pages/QueuePage.tsx`.

**Tech Stack:** React 19, TypeScript strict, Vite, Tailwind CSS 4, lucide-react, existing shared UI primitives, local custom router in `src/shared/routing`.

---

## Working Rules

- Do not implement from saved screenshots. Use Figma node links provided during each step.
- Do not rebuild the Figma header for the queue page. Reuse the existing app `Layout` and `Header`.
- First implement all UI and responsive layout.
- Add queue business logic only after the UI shell is complete and reviewed.
- Add bonus tasks only after required UI and required queue logic are complete.
- Do not add dependencies without explicit approval.
- Preserve existing API contracts and routing behavior.
- Keep pages thin, widgets compositional, features stateful, entities domain-only, shared business-agnostic.
- Use public slice APIs (`index.ts`) for cross-slice imports.

## Source References

- Requirements: `тз.md`
- UI kit / foundations:
  - `https://www.figma.com/design/F0fAgO7V6GqSyVA07m41S6/Era2-test--Copy-?node-id=2-2&t=0C94qR42G9owlcGR-4`
  - `https://www.figma.com/design/F0fAgO7V6GqSyVA07m41S6/Era2-test--Copy-?node-id=2-172&t=0C94qR42G9owlcGR-4`
- Queue screen:
  - `https://www.figma.com/design/F0fAgO7V6GqSyVA07m41S6/Era2-test--Copy-?node-id=2-700&t=0C94qR42G9owlcGR-4`
- Global generation status bar:
  - `https://www.figma.com/design/F0fAgO7V6GqSyVA07m41S6/Era2-test--Copy-?node-id=2-1000&t=0C94qR42G9owlcGR-4`

## Known Project Context

- `src/app/App.tsx` mounts global providers, layout, routes, and global widgets.
- `src/app/providers/AppProviders.tsx` is the right place for global queue provider.
- `src/app/router/index.tsx` contains the route table.
- `src/widgets/layout/ui/Layout.tsx` owns the app chrome and mounts `Header`.
- `src/widgets/navigation/ui/Header.tsx` is reused as-is for the queue page unless later requirements say otherwise.
- `src/app/styles/styles.css` already contains ERA2 warm-coal tokens and Geist font setup.
- Existing shared primitives include `Button`, `Badge`, `Card`, `Input`, `Tooltip`, `DropdownMenu`, `Progress`, `Skeleton`, and `cn`.

## File Map

### Create

- `src/entities/generation-task/model/types.ts` - domain types only: generation type, task status, task shape.
- `src/entities/generation-task/model/seed.ts` - initial 8-12 task seed for UI and later engine.
- `src/entities/generation-task/index.ts` - public API for the entity.
- `src/features/generation-queue/model/queueReducer.ts` - required state transitions.
- `src/features/generation-queue/model/queueEngine.ts` - timer-driven mock engine.
- `src/features/generation-queue/model/QueueProvider.tsx` - context, reducer, lifecycle, persistence boundary.
- `src/features/generation-queue/model/selectors.ts` - counts, active tasks, filtering, sorting, search.
- `src/features/generation-queue/model/useQueue.ts` - public hook.
- `src/features/generation-queue/ui/TaskRow.tsx` - desktop/tablet task row.
- `src/features/generation-queue/ui/TaskCard.tsx` - mobile task card.
- `src/features/generation-queue/ui/StatusBadge.tsx` - queue status badge.
- `src/features/generation-queue/ui/ProgressBar.tsx` - queue progress display.
- `src/features/generation-queue/ui/TaskActions.tsx` - cancel, retry, download, delete menu.
- `src/features/generation-queue/ui/QueueStats.tsx` - four reactive counters.
- `src/features/generation-queue/ui/QueueToolbar.tsx` - status filters, sorting, search.
- `src/features/generation-queue/ui/GlobalGenerationStatusBar.tsx` - global floating status bar.
- `src/features/generation-queue/ui/states/EmptyState.tsx` - empty and no-results state.
- `src/features/generation-queue/ui/states/LoadingState.tsx` - initial loading state.
- `src/features/generation-queue/ui/states/ErrorState.tsx` - initialization error state.
- `src/features/generation-queue/lib/formatEta.ts` - time and credits formatting helpers.
- `src/features/generation-queue/index.ts` - public API for feature.
- `src/widgets/generation-queue/ui/GenerationQueue.tsx` - screen composition.
- `src/widgets/generation-queue/index.ts` - public API for widget.
- `src/pages/QueuePage.tsx` - thin route page.

### Modify

- `src/app/providers/AppProviders.tsx` - mount `QueueProvider`.
- `src/app/App.tsx` - mount `GlobalGenerationStatusBar`.
- `src/app/router/index.tsx` - add `/queue`.
- `src/widgets/layout/ui/Layout.tsx` - include `/queue` in sidebar/full-width decisions if needed.
- `src/widgets/navigation/ui/Header.tsx` - do not modify for the initial queue UI; reuse existing header.
- Sidebar/navigation files - add queue navigation only if product navigation requires it.

## Phase 1: UI Transfer First

### Task 1: Confirm Figma Node Scope

**Files:**
- Read only: Figma via Desktop Bridge / console MCP.
- Update: `docs/worklog/generation-queue.md`

- [x] Confirm the exact Figma node link for the next UI unit before implementing it.
- [x] Record the node link and implementation target in the worklog.
- [x] Do not use saved screenshots as implementation source.

### Task 2: Add Domain Types And Static Seed For UI

**Files:**
- Create: `src/entities/generation-task/model/types.ts`
- Create: `src/entities/generation-task/model/seed.ts`
- Create: `src/entities/generation-task/index.ts`

- [x] Define `GenType`: `text | image | video | audio`.
- [x] Define `TaskStatus`: `queued | running | done | failed | canceled`.
- [x] Define `GenerationTask` with fields needed by the UI: id, type, prompt, model, status, progress, createdAt, etaSeconds, durationSeconds, credits, queuePosition, error.
- [x] Add 8-12 seed tasks with mixed statuses.
- [x] Export only through `src/entities/generation-task/index.ts`.

### Task 3: Build Static Queue Page Shell

**Files:**
- Create: `src/pages/QueuePage.tsx`
- Create: `src/widgets/generation-queue/ui/GenerationQueue.tsx`
- Create: `src/widgets/generation-queue/index.ts`
- Modify: `src/app/router/index.tsx`

- [x] Add `/queue` route.
- [x] Keep `QueuePage` thin: render only the queue widget.
- [x] Create the main dark warm-coal page content area using existing ERA2 tokens.
- [x] Start the transferred UI from the Figma `body` area, not from the Figma `Header`.
- [x] Add title, subtitle, and `Очистить готовые` button placement.
- [x] Verify `/queue` builds without queue logic.

### Task 4: Build Queue Stats UI

**Files:**
- Create: `src/features/generation-queue/ui/QueueStats.tsx`
- Modify: `src/widgets/generation-queue/ui/GenerationQueue.tsx`
- Create or update: `src/features/generation-queue/index.ts`

- [x] Implement four counters: `В очереди`, `Идёт`, `Готово`, `Ошибка`.
- [x] Match Figma spacing, border, radius, color accents, and typography.
- [x] Make desktop layout one row.
- [x] Make mobile layout 2x2.

### Task 5: Build Queue Toolbar UI

**Files:**
- Create: `src/features/generation-queue/ui/QueueToolbar.tsx`
- Modify: `src/widgets/generation-queue/ui/GenerationQueue.tsx`

- [x] Implement status chips: `Все`, `В очереди`, `Идёт`, `Готово`, `Ошибка`.
- [x] Implement sort control: `Сначала новые`, `Сначала старые`.
- [x] Add search input next to sorting on desktop.
- [x] Make chips horizontally scrollable on mobile.
- [x] Keep controls presentational until Phase 2.

### Task 6: Build Task Row UI For Desktop And Tablet

**Files:**
- Create: `src/features/generation-queue/ui/TaskRow.tsx`
- Create: `src/features/generation-queue/ui/StatusBadge.tsx`
- Create: `src/features/generation-queue/ui/ProgressBar.tsx`
- Create: `src/features/generation-queue/ui/TaskActions.tsx`
- Modify: `src/widgets/generation-queue/ui/GenerationQueue.tsx`

- [x] Implement icon/preview area by generation type.
- [x] Render prompt with truncation.
- [x] Render model pill and meta row.
- [x] Render status badge colors for all statuses.
- [x] Render progress bar and percent for `running`.
- [x] Render failure text for `failed`.
- [x] Render status-specific actions visually.
- [x] Hide rows on mobile when cards are used.

### Task 7: Build Task Card UI For Mobile

**Files:**
- Create: `src/features/generation-queue/ui/TaskCard.tsx`
- Modify: `src/widgets/generation-queue/ui/GenerationQueue.tsx`

- [x] Build stacked card layout for width <= 480px.
- [x] Keep prompts readable and clipped cleanly.
- [x] Place actions without overflowing.
- [x] Keep progress and failed error text visible.
- [x] Ensure list spacing matches the mobile Figma layout.

### Task 8: Build Required Screen States

**Files:**
- Create: `src/features/generation-queue/ui/states/EmptyState.tsx`
- Create: `src/features/generation-queue/ui/states/LoadingState.tsx`
- Create: `src/features/generation-queue/ui/states/ErrorState.tsx`
- Modify: `src/widgets/generation-queue/ui/GenerationQueue.tsx`

- [x] Add loading skeletons for initial seed loading.
- [x] Add error state with retry button.
- [x] Add empty state for no tasks.
- [ ] Add no-results state for filters/search.

### Task 9: Build Global Status Bar UI Only

**Files:**
- Create: `src/features/generation-queue/ui/GlobalGenerationStatusBar.tsx`
- Modify: `src/app/App.tsx`

- [x] Implement hidden, one-task, and multi-task visual states using static props or temporary seed selectors.
- [x] Desktop/tablet placement: fixed bottom-right, about 24px offset.
- [x] Mobile placement: full-width fixed bottom panel with safe-area support.
- [x] Include link/action text `Открыть очередь ->`.
- [x] Keep animation subtle and avoid layout jumping.

### Task 10: Visual Review Gate

**Files:**
- Update: `docs/worklog/generation-queue.md`

- [ ] Run `npm run build`.
- [ ] Start local dev server if needed for browser review.
- [ ] Compare implemented UI against current Figma node links.
- [ ] Record UI deviations and accepted tradeoffs in the worklog.
- [ ] Do not start queue business logic until UI is accepted.

## Phase 2: Required Queue Logic

### Task 11: Add Queue State, Reducer, And Actions

**Files:**
- Create: `src/features/generation-queue/model/queueReducer.ts`
- Create: `src/features/generation-queue/model/selectors.ts`
- Create: `src/features/generation-queue/model/useQueue.ts`
- Create: `src/features/generation-queue/model/QueueProvider.tsx`
- Modify: `src/features/generation-queue/index.ts`
- Modify: `src/app/providers/AppProviders.tsx`

- [x] Define queue state shape: tasks, view filters, loading, initialization error.
- [x] Implement actions for initialize, cancel, retry, delete, clear done, filter, sort, search, tick, fail, complete, start queued.
- [x] Keep all state transitions in reducer.
- [x] Add selectors for counts, active tasks, visible tasks, average progress.
- [x] Mount provider globally.

### Task 12: Wire UI To Queue Store

**Files:**
- Modify: queue UI files from Phase 1.
- Modify: `src/widgets/generation-queue/ui/GenerationQueue.tsx`
- Modify: `src/features/generation-queue/ui/GlobalGenerationStatusBar.tsx`

- [x] Replace static seed props with `useQueue`.
- [x] Wire filters, sorting, search, and buttons.
- [x] Ensure page and global status bar read the same store.
- [x] Navigate status bar click to `/queue` via `useNavigate`.

### Task 13: Add Mock Queue Engine

**Files:**
- Create: `src/features/generation-queue/model/queueEngine.ts`
- Modify: `src/features/generation-queue/model/QueueProvider.tsx`

- [x] Enforce `MAX_CONCURRENT = 2`.
- [x] Start next queued task FIFO by `createdAt`.
- [x] Tick running tasks every roughly 400-700ms.
- [x] Use type-dependent durations: video/audio slower than text/image.
- [x] Complete tasks at 100%.
- [x] Fail running tasks with about 15% probability and one of the required error messages.
- [x] Clean all timers on unmount.
- [x] Prevent progress ticks after cancel/delete.

### Task 14: Add Persistence And Initialization States

**Files:**
- Modify: `src/features/generation-queue/model/QueueProvider.tsx`
- Modify: `src/features/generation-queue/model/queueReducer.ts`

- [x] Save queue state to `localStorage`.
- [x] Restore state on reload.
- [x] Decide and document restore behavior: running tasks become queued on reload unless we explicitly choose resume.
- [x] Emulate initial loading delay around 600ms.
- [x] Emulate possible initialization error with retry.

### Task 15: Required Verification

**Files:**
- Update: `docs/worklog/generation-queue.md`

- [x] Run `npm run build`.
- [x] Run `npm run lint`.
- [x] Verify max two running tasks (browser).
- [x] Verify cancel stops progress immediately (browser).
- [x] Verify retry returns failed/canceled tasks to queue (browser).
- [x] Verify status bar hidden when no active tasks (browser).
- [x] Verify status bar and queue page counts match (browser).
- [x] Verify reload restores queue from `localStorage` (browser).
- [x] Record results in worklog.

## Phase 3: Bonus Tasks After Required Scope

### Task 16: Reducer And Engine Tests

**Files:**
- Create test files only after confirming current test setup or adding no new dependency.

- [x] Check whether the project already has a test runner.
- [x] Ask before adding a test dependency if none exists.
- [x] Cover status transitions.
- [x] Cover max concurrent limit.
- [x] Cover cancel/retry/delete behavior.

### Task 17: Optional UX Enhancements

**Files:**
- Modify feature UI/model files as needed.

- [x] Add undo for delete or clear done.
- [x] Add type filter.
- [x] Add collapsed status bar state.
- [x] Add reduced-motion-friendly animations.
- [x] Improve keyboard focus and aria labels.

## Handoff Notes

- The first implementation checkpoint is complete UI without real queue engine.
- Business logic starts only after the visual review gate.
- Update `docs/worklog/generation-queue.md` after each task with what changed and why.
