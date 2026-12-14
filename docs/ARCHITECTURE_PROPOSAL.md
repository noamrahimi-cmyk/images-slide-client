# Architecture Proposal — images-slide-client (Media Viewer)

> **Status: APPROVED WITH AMENDMENTS, then implemented.** This document is now history. The current
> design lives in [ARCHITECTURE.md](ARCHITECTURE.md), [CONVENTIONS.md](CONVENTIONS.md),
> [FOLDER_STRUCTURE.md](FOLDER_STRUCTURE.md) and [ASSUMPTIONS.md](ASSUMPTIONS.md).
>
> The owner's amendments supersede the parts of this proposal they touch:
>
> - **Q1 / C1 / C5:** **no React Compiler.** Manual `useCallback`/`useMemo` are used where identity
>   matters.
> - **Q2 / C4:** **React 19.0.x.** Everything written below about `useEffectEvent` (§3, §11) is
>   implemented with `useLatestRef` instead: a ref updated in a layout effect and read only in
>   effects, timers and listeners.
> - **C2:** approved: type-only barrels use `export *`.
> - **C6 / Q5:** **nothing in the URL.**
> - **C7:** logging via `console.log` (`logEvent`).
> - **Q3:** option B (mock S3 endpoint) approved.
> - **Q4:** **no automated tests.**
> - **C3 / C8 / C9:** implemented as proposed.
>
> Every claim marked **[verified]** was checked empirically on 2026-12-14 against the exact package
> versions below (throwaway probe projects + scripts driving the real libraries), not taken from memory.

---

## Table of contents

0. [Review of the existing docs — what we keep, what conflicts](#0-review-of-the-existing-docs)
1. [Folder structure](#1-folder-structure)
2. [Component architecture](#2-component-architecture)
3. [Hooks & business logic](#3-hooks--business-logic)
4. [Data management](#4-data-management)
5. [Post index management](#5-post-index-management)
6. [Prefetching strategy](#6-prefetching-strategy)
7. [Media preloading](#7-media-preloading)
8. [Loading states](#8-loading-states)
9. [State management](#9-state-management)
10. [Media handling](#10-media-handling)
11. [Autoplay mechanism](#11-autoplay-mechanism)
12. [Video playback integration](#12-video-playback-integration)
13. [Reusability](#13-reusability)
14. [Performance](#14-performance)
15. [Edge cases](#15-edge-cases)
16. [Toolchain (verified)](#16-toolchain-verified)
17. [Decisions needed / assumptions](#17-decisions-needed--assumptions)

---

## 0. Review of the existing docs

The two docs come from the **original project** (a Leaflet map app with auth, a logging service,
uploads and URL-synced modals). Most conventions carry over unchanged:

named exports only · no `import type` / `export type` · interfaces in `interfaces/` folders · constants
in `constants/` folders · type aliases in `.type.ts` · `ComponentName.style.ts` with `styled()`
components · barrels · `&&` for single-statement side effects, `if` for guard clauses · arrow
expression bodies · import-group comments · strict ESLint rule table · Prettier `printWidth: 100` ·
React Compiler · React Query defaults in `main.tsx`.

### Conflicts and stale items found

| #   | Item                                                                                          | Finding                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Proposal                                                                                                                                                                                                                                                           |
| --- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C1  | **React Compiler vs. `useMemo`/`useCallback`**                                                | Docs ban manual memoization (compiler does it). Your requirements say "use `useMemo`/`useCallback` when necessary".                                                                                                                                                                                                                                                                                                                                                                                                        | Keep the compiler and the ban. It mirrors the original project, which matters when reproducing a bug: memoization semantics affect stale-closure bugs. **Needs your confirmation (Q1).**                                                                           |
| C2  | **Barrel rule for types is wrong**                                                            | Docs say interfaces can be re-exported by name (`export { Foo } from './Foo'`) but type aliases can't. **[verified]** Both crash identically. The browser throws `does not provide an export named 'Foo'`, and `vite build` fails with `MISSING_EXPORT`, as soon as that barrel module is actually loaded at runtime. Interface-only barrels "work" today only because every import from them is type-only and gets removed before the browser sees it. One value barrel re-exporting an interface by name breaks the app. | Type-only symbols (interfaces _and_ type aliases) are re-exported with **`export * from './X'`**. **[verified]** This is safe in dev and build, and it also lets type aliases go through barrels again. Named re-exports are only for values.                      |
| C3  | **`strictTypeChecked` vs. arrow style**                                                       | **[verified]** `@typescript-eslint/no-confusing-void-expression` flags `const handleX = () => setX(v);`, which is the style the conventions mandate.                                                                                                                                                                                                                                                                                                                                                                       | Configure it with `{ ignoreArrowShorthand: true }`.                                                                                                                                                                                                                |
| C4  | **Package Version Policy**                                                                    | Says "latest stable" but pins Vite 7, MUI 6 ("MUI 7 not yet stable") and ESLint 8 (EOL).                                                                                                                                                                                                                                                                                                                                                                                                                                   | Latest stable as of today: React 19.3.1 · Vite 8.4.2 · MUI 9.6.0 · TanStack Query 5.108.7 · ESLint 10.17 (flat config) · Prettier 3.10.2. **TypeScript pinned to `~6.0` (6.0.3)**: TS 7.0 is "latest", but `typescript-eslint` 8.75 supports only `<6.1`. **(Q2)** |
| C5  | **React Compiler wiring**                                                                     | The snippet `react({ babel: { plugins: [...] } })` is the plugin-react v4/v5 API.                                                                                                                                                                                                                                                                                                                                                                                                                                          | plugin-react v6: `plugins: [react(), babel({ presets: [reactCompilerPreset()] })]` via `@rolldown/plugin-babel`. **[verified]** compiler output present (`_c(n)`, `react/compiler-runtime`).                                                                       |
| C6  | **URL State Sync** ("all meaningful state in the URL")                                        | Putting `currentIndex` in the URL would create a second source of navigation truth, which the requirements forbid. An index is also a poor deep-link key with pagination: restoring `?i=57` needs 3 sequential page fetches, and indices shift on a real backend.                                                                                                                                                                                                                                                          | Don't sync. No router is needed. If deep links are wanted later, the key should be a post id/cursor. **(Q5)**                                                                                                                                                      |
| C7  | Logging (`useLogger`, `AuthContext`, `sendLog`), Leaflet/Router import groups, `QUERY_PARAMS` | That infrastructure doesn't exist here.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Keep the sections, but mark them "N/A in this project" so the knowledge survives for porting the fix back. Operational errors use `console.warn/error`, which the convention allows.                                                                               |
| C8  | `tsconfig` `baseUrl`                                                                          | Deprecated in TS 6.0.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `paths` without `baseUrl` + Vite 8's native `resolve.tsconfigPaths: true` **[verified]**.                                                                                                                                                                          |
| C9  | JSX + `array.length &&` convention                                                            | `{posts.length && <X/>}` renders a literal `0`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Add a note: in JSX use `posts.length > 0 &&`. The `&&` rule is for side-effect statements.                                                                                                                                                                         |

---

## 1. Folder structure

```
images-slide-client/
├── docs/
│   ├── ARCHITECTURE.md            # updated: stack, decisions (with rationale), data flow
│   ├── CONVENTIONS.md             # updated: C2/C3/C9 fixes, N/A sections flagged
│   ├── FOLDER_STRUCTURE.md        # this tree + placement rules
│   ├── ASSUMPTIONS.md             # assumptions & decisions log
│   └── ARCHITECTURE_PROPOSAL.md   # this file (becomes history after approval)
├── public/
│   └── mock-s3/images-slide-media/videos/   # (option B, Q3) a few small CC0/CC-BY clips
├── src/
│   ├── main.tsx                   # createRoot · StrictMode · QueryClientProvider · ThemeProvider · CssBaseline · Devtools (dev)
│   ├── App.tsx                    # export const App = () => <MediaViewerPage />;
│   ├── theme/                     # createTheme (dark) + index.ts
│   ├── pages/
│   │   └── MediaViewerPage/       # host page: binds the posts data source to the reusable viewer
│   ├── components/
│   │   └── MediaViewer/           # ★ the reusable feature module (public API = its index.ts)
│   │       ├── MediaViewer.tsx · MediaViewer.style.ts · index.ts
│   │       ├── interfaces/        # MediaViewerProps, MediaSignal, …
│   │       ├── constants/         # AUTOPLAY / PREFETCH / PRELOAD / WATCHDOG tuning defaults
│   │       ├── hooks/             # local hooks (single consumer) + hooks/interfaces/
│   │       ├── utils/             # pure policy functions (unit-testable, no React)
│   │       └── components/        # MediaStage, NavigationButton, MediaRenderer, ImageMedia,
│   │                              # VideoMedia, Timeline, AutoplayControls, FeedStatus
│   ├── services/
│   │   └── posts/
│   │       ├── postsFeedSource.ts # ← THE swap point: mock today, HTTP tomorrow
│   │       └── mock/              # mock backend (paginated API) + mock S3 object storage
│   ├── interfaces/                # SHARED contracts: Post, PostsPage, PostsPageRequest, PostsFeedSource
│   ├── constants/                 # SHARED: MEDIA_TYPE (+ media.type.ts), POSTS_PAGE_SIZE, QUERY_KEYS, QUERY_CLIENT_DEFAULTS
│   ├── utils/                     # SHARED: isAbortError (mock API + VideoMedia)
│   └── hooks/                     # SHARED hooks — empty barrel by design (see below)
├── .vscode/settings.json · .prettierrc · .prettierignore · eslint.config.js · index.html
└── package.json · tsconfig.json · tsconfig.app.json · tsconfig.node.json · vite.config.ts
```

**Placement rule.** Code lives at the **nearest common ancestor of its consumers**:

- Single consumer: the code goes in that consumer's folder (`hooks/`, `utils/`, `constants/`, `interfaces/`).
- Several consumers inside one component: the code goes in that component's folder.
- Consumers in different modules: the code goes in `src/<kind>/`.

This rule makes your "used once → local" requirement precise. As a consequence, `src/hooks/` starts empty, because every hook today has exactly one consumer. The folder exists, documented, for the first shared hook.

`MediaViewer` lives in `src/components/` (rather than under the page) because it is **designed for reuse**. It is the shared, public unit, and its internals are local.

Every component folder follows the CONVENTIONS layout:
`X.tsx · X.style.ts · index.ts · interfaces/ · constants/ (if needed) · hooks/ · utils/ (if needed)`.

---

## 2. Component architecture

```
MediaViewerPage (host page) ── source={postsFeedSource}
└── MediaViewer (container: calls useMediaViewer → view model; renders states)
    ├── [isPending]  stage skeleton      [initial error] error + Retry      [0 posts] empty state
    ├── MediaStage (layout only)
    │   ├── NavigationButton  direction="previous"
    │   ├── MediaRenderer  key={post.id}   ── registry Record<MediaType, Component>
    │   │   ├── ImageMedia   <img alt={title}>          (load watchdog)
    │   │   └── VideoMedia   <video muted playsInline>   (local hook useVideoPlayback)
    │   └── NavigationButton  direction="next"           (pending spinner at loaded end)
    ├── Timeline          current timestamp + position in loaded range + buffering hint
    ├── AutoplayControls  play/pause + interval slider (log scale, 0.1–60 s)
    └── FeedStatus        fetching-next · next-page error + Retry · end of feed
```

| Component                   | Responsibility                                                                                                                                                                              | Key props (contract)                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `MediaViewer`               | Composition only: hook → view model → children.                                                                                                                                             | `MediaViewerProps` (§13)                                          |
| `MediaStage`                | Layout of buttons around the media frame; fixed aspect ratio, `object-fit: contain`.                                                                                                        | `previous`, `next`, `children`                                    |
| `NavigationButton`          | Icon button with `aria-label`, disabled/pending states. Icons and labels live in `.tsx` constants.                                                                                          | `direction`, `isDisabled`, `isPending`, `onClick`                 |
| `MediaRenderer`             | Picks the renderer from a `Record<MediaType, ComponentType<MediaRendererProps>>` registry (Strategy + compile-time exhaustiveness: a new media type won't compile until it has a renderer). | `post`, `onReady`, `onEnded`, `onError`                           |
| `ImageMedia` / `VideoMedia` | Render one media item and report lifecycle facts upward. Each is the same contract, so either can stand in for the other (Liskov substitution).                                             | `MediaRendererProps`                                              |
| `Timeline`                  | Presentational: formatted timestamp (`Intl.DateTimeFormat`), position, buffering.                                                                                                           | `timestamp`, `position`, `loadedCount`, `isLoadingMore`           |
| `AutoplayControls`          | Toggle + slider; pure log-scale mapping in local `utils/`.                                                                                                                                  | `isPlaying`, `intervalMs`, `onToggle`, `onIntervalChange`         |
| `FeedStatus`                | Non-blocking feed messages.                                                                                                                                                                 | `isFetchingNextPage`, `isNextPageError`, `isEndOfFeed`, `onRetry` |

All children are **presentational**: props in, JSX out, with no fetching and no timers. The single exception is `VideoMedia`'s playback lifecycle, which is inherently imperative and is encapsulated in its local hook.

The renderers report **facts**: `onReady(postId)`, `onEnded(postId)`, `onError(postId)`. They never decide navigation; the container does.

---

## 3. Hooks & business logic

All hooks are local to `MediaViewer/hooks/`, because each has one consumer. Each hook has a narrow contract and knows nothing about the others. Only `useMediaViewer` wires them together.

| Hook                                                                                                                   | Owns                                                                                                                  | Depends on                  | Does NOT know about         |
| ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------- | --------------------------- |
| `usePostsFeed({ source, pageSize })`                                                                                   | `useInfiniteQuery`, `posts` (flattened), status flags, `requestNextPage`, `retry`                                     | TanStack, contracts         | navigation, autoplay, media |
| `usePostNavigation({ count })`                                                                                         | **`currentIndex`** (the only navigation state), `goNext`, `goPrevious`, `advanceFrom(expected)`, `canGoNext/Previous` | —                           | data fetching, autoplay     |
| `useAutoplay({ post, currentIndex, canAdvance, isEndOfFeed, onAdvance })`                                              | `isPlaying`, `intervalMs`, `playStartedAt`, the latest media signal; **the one timer**                                | —                           | TanStack, DOM               |
| `useFeedPrefetch({ currentIndex, loadedCount, hasNextPage, isFetching, isNextPageError, msPerPost, requestNextPage })` | the "keep the buffer ahead" effect                                                                                    | pure `shouldFetchNextPage`  | media                       |
| `useMediaPreloader({ posts, currentIndex, msPerPost })`                                                                | preload window (images + next video)                                                                                  | pure `createMediaPreloader` | TanStack                    |
| `useArrowKeyNavigation({ onPrevious, onNext, isEnabled })`                                                             | one `keydown` listener on `window`                                                                                    | —                           | everything else             |
| `useMediaViewer(props)`                                                                                                | **facade**: composes the above, returns the view model                                                                | all of the above            | —                           |
| `useVideoPlayback` (local to `VideoMedia`)                                                                             | imperative play/teardown/watchdog                                                                                     | DOM `<video>`               | autoplay                    |

Wiring order (no cycles): `feed → navigation → autoplay → prefetch → preloader → keyboard`.

**Business logic lives in pure functions** (`MediaViewer/utils/`). These are `computeLookahead`, `shouldFetchNextPage`, `computeDwellDeadline`, `selectPosts`, the interval scale and `createMediaPreloader`. The hooks are thin React adapters around them, so the logic is testable without rendering anything.

**`useEffectEvent` rules [verified with eslint-plugin-react-hooks 7.1.1]:**

- **Allowed:** a hook creates its own effect event and uses it inside its own effect. Every hook above wraps the callbacks it _receives_ this way.
- **Error:** passing an effect event to another hook or component, or calling it from a handler or during render.
- **Error:** an effect event that calls `setState` _synchronously_ from an effect body (`set-state-in-effect`). Calling it from a timer or listener is allowed.
- Its identity changes on every render, so it is never an effect dependency.

---

## 4. Data management

```ts
// shared contracts (src/interfaces)
interface Post {
  id: string;
  title: string;
  mediaUrl: string;
  mediaType: MediaType;
  timestamp: string; /* ISO-8601 */
}
interface PostsPage {
  items: Post[];
  nextCursor: string | null;
} // null => last page
interface PostsPageRequest {
  cursor: string | null;
  limit: number;
  signal: AbortSignal;
}
interface PostsFeedSource {
  queryKey: QueryKey;
  fetchPage: (request: PostsPageRequest) => Promise<PostsPage>;
}
```

```ts
// usePostsFeed
useInfiniteQuery({
  queryKey: [...source.queryKey, { pageSize }],
  queryFn: ({ pageParam, signal }) =>
    source.fetchPage({ cursor: pageParam, limit: pageSize, signal }),
  initialPageParam: null, // cursor-based, opaque
  getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  select: selectPosts, // module-level fn: pages.flatMap(p => p.items)
  staleTime: Infinity,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
});
```

Each choice, with the verification behind it:

- **Cursor pagination, not offsets.** A real feed that gains items would duplicate or skip posts with offsets.
- **`select` with a module-level function.** **[verified]** It runs once per data change. An inline `select` re-ran on every render. Existing post objects are reused when a page is appended, so their identity stays stable.
- **No `maxPages`.** **[verified]** It drops pages from the _front_ (the first item went from 0 to 3), which shifts every index.
- **`staleTime: Infinity` + no focus/reconnect refetch.** The loaded feed is a stable snapshot for the session. **[verified]** A background refetch re-requests every loaded page with the stored params. If the backend changed, items shift under `currentIndex` (the test showed indices shifting by 2). While it runs, `isFetching` blocks prefetching. **[verified, non-obvious]** A _next-page error marks the query invalidated_, so even with `staleTime: Infinity` a window focus re-fetched all pages. Only `refetchOnWindowFocus/Reconnect: false` brought that to 0 calls. Recovery is explicit, through the Retry button.
- **Retries.** The global default stays at 1. **[verified]** During retry delays `isFetchingNextPage` stays `true` and `failureCount` increments. While the tab is hidden, retries _pause_ (`isPaused: true`, `isFetching: false`).
- **Caching.** The default `gcTime` (5 min) means that leaving and re-entering the viewer restores the loaded pages instantly.

**Mock API** (`services/posts/mock/`):

- Deterministic posts, cursor-paginated, honours `AbortSignal` (rejects with `AbortError`).
- Finite dataset (500 posts = 25 pages), so the end-of-feed boundary can be exercised.
- Random latency of 300–900 ms; failure rate configurable (default 0).
- Generated per page on demand, not pre-built.

Post `i` has:

- `id = post-0001…`
- `timestamp = BASE + i × 60 000 ms`
- `mediaType` from a pattern that guarantees every transition: image→image, image→video, **video→video**, video→image.
- `mediaUrl` from the mock S3 storage (§10, Q3).

**Real backend.** Add `createHttpPostsSource()` implementing `PostsFeedSource`: `fetch` + DTO→`Post` mapping + runtime validation at the boundary. Then change one line in `postsFeedSource.ts`. No UI or hook changes.

**`useQuery`.** Nothing in scope needs a single-resource query, so I won't add an artificial one. A future "feed summary" endpoint (total count/time range for the timeline) would be the natural place for it.

---

## 5. Post index management

- `posts` comes from `select(flatten)`, which makes it **append-only by construction**. Nothing refetches it, nothing trims it, and new pages land at the end.
- `currentIndex` is a `useState` in `usePostNavigation`, the **single source of truth**. `currentPost = posts[currentIndex]` is derived on every render and **never stored**.
- These are deliberately **never** created: `currentPost` state, `currentPostId` state, a separate "autoplay index", a URL index, or a `useEffect` that "syncs" the index from data.
- All navigation is index arithmetic in `[0, posts.length − 1]`:
  - **Manual** (buttons/keys): `setCurrentIndex(i => Math.min(i + 1, last))`.
  - **Automated** (autoplay timer, video `ended`): compare-and-set
    `setCurrentIndex(i => (i === expected && expected + 1 < count ? expected + 1 : i))`.
    This makes "timer fires" and "user clicks Next" in the same tick advance **once**, not twice.
- **Boundaries:**
  - Previous is disabled at 0.
  - At the last loaded post with more pages, Next shows "pending". Autoplay waits (§11).
  - At the last post with no more pages, it's the end of the feed.
- **Feed switch** (a host passes a different `source`): the host remounts with `key={feedId}`. That is the idiomatic reset, and it's documented.
- **Defensive:** if `posts[currentIndex]` is ever `undefined` (unreachable with this config), render the loading state. No state-syncing effect is used: **[verified]** that pattern is flagged by `set-state-in-effect`.

---

## 6. Prefetching strategy

**Key analysis.** A page is **cheap** (20 small JSON records); media is **expensive**. So the two are decoupled:

- Pages are fetched early, adapting to the current speed.
- Media is preloaded in a narrow window (§7).

A fixed "fetch at post 15" rule is wrong at both extremes. At 0.1 s autoplay, 5 posts of runway is 0.5 s, which is less than the fetch latency. At 60 s it's wastefully irrelevant.

```
remaining   = loadedCount − 1 − currentIndex                 // loaded posts ahead of the viewer
msPerPost   = isPlaying ? intervalMs : ∞                       // manual browsing → minimum runway
lookahead   = clamp(ceil(PAGE_LATENCY_BUDGET_MS / msPerPost),  // posts consumed during one fetch
                    MIN_RUNWAY_POSTS,                         // 10 = half a page
                    pageSize)                                 // cap: never more than one page ahead
shouldFetch = hasNextPage && !isFetching && !isFetchNextPageError && remaining < lookahead
```

With a 2 000 ms budget (≈ 2× the mock's worst-case latency), these defaults are all constants:

| Pace                  | lookahead | Behavior                                                      |
| --------------------- | --------- | ------------------------------------------------------------- |
| manual, ≥ 200 ms/post | 10        | Fetch once the viewer enters the 2nd half of the loaded tail. |
| 150 ms autoplay       | 14        | Earlier.                                                      |
| 100 ms autoplay       | 20        | Always one full page ahead.                                   |

**Trigger.** An effect depends on the boolean `[shouldFetch]` and calls `void requestNextPage()`, where `requestNextPage = () => fetchNextPage({ cancelRefetch: false })`. Making the buffer a declared invariant synchronized with the server cache means one rule covers every trigger: index change, page arrival, interval change, and recovery after a retry.

**Duplicate prevention (three layers):**

1. The effect depends on a boolean, so it doesn't re-run while it stays `true`.
2. The `!isFetching` guard.
3. **`cancelRefetch: false`.** **[verified]** Two quick `fetchNextPage()` calls with the _default_ option produced **2 requests, the first aborted**. With `false`, they produced **1 request**. With the default, calling during a background refetch _aborted the refetch_.

   This is a plausible real-world bug: at 0.1 s autoplay, unguarded calls keep cancelling each other and the page never arrives.

**Errors.** There is no automatic re-trigger loop (gated by `!isFetchNextPageError`). TanStack's retry and backoff run first, then FeedStatus shows Retry. Navigation through loaded posts continues the whole time. While retries are paused (hidden tab), a repeated call joins the paused request instead of duplicating it.

**StrictMode note for future debugging.** **[verified]** In dev, StrictMode's double effect produces **one extra request that is immediately aborted** at mount. That is expected, dev-only behavior, not a bug.

---

## 7. Media preloading

| Media        | Window                                                 | Mechanism                                                                                                                                   |
| ------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Images ahead | `clamp(ceil(MEDIA_BUDGET_MS / msPerPost), 3, 8)` posts | `new Image()` with `fetchPriority = 'low'`, `decoding = 'async'`, then `.decode()`. Failures are ignored; the real element reports its own. |
| Image behind | 1 post                                                 | Same mechanism (cheap back-navigation).                                                                                                     |
| Video        | only the **immediate next** post                       | Detached `<video preload="auto" muted>`. It is released when it leaves the window (`pause()`, `removeAttribute('src')`, `load()`).          |

- The **visible** media uses `fetchPriority="high"`, so preloads never compete with what the user sees. **[verified]** React 19 renders `fetchpriority` and `decoding` on `<img>`.
- Nothing outside the window is ever requested, so there is no upfront download of the collection.
- `createMediaPreloader()` is a small closure (`Map<url, handle>`, `sync(entries)`, `releaseAll()`). It is held in `useState(() => createMediaPreloader())` and driven by one effect. Its cleanup calls `releaseAll()` and leaves the instance reusable, so StrictMode's setup→cleanup→setup works.
- **Considered and rejected for now:** pre-rendering neighbours with React 19's `<Activity mode="hidden">`. **[verified]** It keeps the DOM with `display:none !important` and unmounts effects, so it would work. But it puts several live media elements, each with event handlers, on screen at once. That is exactly the duplicate-handler/unexpected-navigation bug class we want to avoid. It stays an option if video start latency ever matters.

---

## 8. Loading states

TanStack v5 names: `isPending` = no data yet; `isLoading` = `isPending && isFetching`.

| State                                 | UI                                                             | Blocks navigation?       |
| ------------------------------------- | -------------------------------------------------------------- | ------------------------ |
| `isPending`                           | Stage skeleton; controls disabled.                             | (nothing to navigate)    |
| `isError` with no posts               | Stage error + Retry (`refetch`).                               | —                        |
| `posts.length === 0`                  | Empty state; autoplay disabled.                                | —                        |
| `isFetchingNextPage`                  | Subtle indicator in FeedStatus/Timeline.                       | **No**                   |
| At the last loaded post and fetching  | Next button shows a spinner; autoplay waits.                   | Only past the loaded end |
| `isFetchNextPageError`                | Inline banner + Retry.                                         | **No**                   |
| `!hasNextPage` at the last post       | "End of feed"; autoplay stops.                                 | —                        |
| `isPaused` (offline / hidden retries) | Small "waiting for network" hint.                              | **No**                   |
| Per-media loading                     | Spinner after a 300 ms delay (no flicker for preloaded media). | **No**                   |

---

## 9. State management

| State                                                              | Owner                       | Kind                                      |
| ------------------------------------------------------------------ | --------------------------- | ----------------------------------------- |
| pages                                                              | TanStack cache              | server state                              |
| `posts`                                                            | `select(flatten)`           | derived                                   |
| **`currentIndex`**                                                 | `usePostNavigation`         | client state — **single source of truth** |
| `currentPost`                                                      | `posts[currentIndex]`       | derived                                   |
| `isPlaying`, `intervalMs`, `playStartedAt`                         | `useAutoplay`               | client state                              |
| `mediaSignal { postId, kind: 'ready' \| 'ended' \| 'failed', at }` | `useAutoplay`               | client state (latest lifecycle fact)      |
| dwell deadline                                                     | `computeDwellDeadline(...)` | derived (pure, computed during render)    |
| per-media spinner/error UI                                         | `ImageMedia` / `VideoMedia` | local UI state                            |
| preload handles                                                    | preloader instance          | non-React resource                        |

**No Context and no global store (Redux/Zustand).** All of the state belongs to one feature and one subtree, and props stay one or two levels deep and explicit.

**No URL state (C6).**

Timestamps come from `performance.now()`, which is monotonic, and are read **only in event handlers and effects**. **[verified]** Reading it during render is a `react-hooks/purity` error.

---

## 10. Media handling

- **One mounted media element at a time.** `MediaRenderer` uses `key={post.id}`, so every post gets a fresh element and fresh listeners. **[verified]** _Without_ a key, React reuses the same `<video>` and only swaps the handler, which is a classic source of a "previous video's `ended` advanced the wrong post" bug.
- **Image → video, video → image, video → video** are all the same operation: unmount the old element, mount the new one. Video teardown happens in cleanup (§12), so a previous video never keeps playing or downloading.
- **Image.**
  - `<img alt={post.title} decoding="async" fetchPriority="high">`.
  - `onLoad` → `onReady(id)`; `onError` → `onError(id)`.
  - A load watchdog (15 s) reports `onError` so autoplay can't hang on a never-loading image.
- **Video.** `muted`, `playsInline`, no `loop` (`ended` never fires with `loop`), no native controls ("display only the media"). It plays **whenever displayed**, regardless of autoplay.
- **Stage.** Fixed aspect ratio, `object-fit: contain`, so there's no layout shift between differently sized media. A 150 ms fade-in on ready, disabled under `prefers-reduced-motion`.
- **Mock S3 storage (Q3).** Posts carry S3-style **object keys** (`posts/2026/01/01/post-0001.webp`). `mockObjectStorage.getObjectUrl(key)` resolves a key to a URL. That function is the only thing a real S3/CloudFront/presigned-URL integration would replace.

  **[verified]** Google's widely used `gtv-videos-bucket` sample videos now return **HTTP 403**. Building on third-party sample hosts is fragile, which is why Q3 recommends serving the videos locally.

---

## 11. Autoplay mechanism

**One effect, at most one timer, using an absolute deadline.**

```ts
// facts reported by renderers (event handlers, never render):
//   ready  = image loaded · ended = video ended · failed = load/play error or watchdog
computeDwellDeadline({ post, signal, playStartedAt, intervalMs }): number | null {
  if (!signal || signal.postId !== post.id) return null;   // stale facts ignored by identity
  const start = Math.max(signal.at, playStartedAt);        // dwell counts from "visible AND playing"
  if (signal.kind === 'failed') return start + Math.min(intervalMs, MEDIA_ERROR_DWELL_MS);
  if (post.mediaType === MEDIA_TYPE.VIDEO) return signal.kind === 'ended' ? start : null;
  return signal.kind === 'ready' ? start + intervalMs : null;   // image
}

// useAutoplay
const onDeadline = useEffectEvent((armedIndex: number) => {
  canAdvance ? onAdvance(armedIndex) : setIsPlaying(false);    // end of feed → stop
});
useEffect(() => {
  if (!isPlaying || deadline === null) return;
  if (!canAdvance && !isEndOfFeed) return;                     // waiting for next page → re-arms on arrival
  const armedIndex = currentIndex;
  const id = window.setTimeout(() => onDeadline(armedIndex), Math.max(0, deadline - performance.now()));
  return () => window.clearTimeout(id);
}, [isPlaying, deadline, canAdvance, isEndOfFeed, currentIndex]);
```

How each requirement is met:

| Requirement                                 | Mechanism                                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Image shown for the interval                | The dwell starts at **image load**, not at navigation, so at 0.1 s a slow image is still _seen_.                         |
| 0.1 s intervals                             | Per-post `setTimeout`. No `setInterval`, so no drift. 100 ms means 10 renders/s, which is trivial.                       |
| No duplicate timers                         | The effect owns the only timer and clears it on every dependency change. StrictMode just arms, clears and arms again.    |
| A page appending must not disturb the dwell | The deadline is **absolute**. Re-arming recomputes `deadline − now`, so a re-render can never extend a dwell.            |
| Next post not loaded yet                    | No timer runs while waiting. When the page arrives, `canAdvance` flips and the timer fires immediately.                  |
| Interval changed mid-dwell                  | The deadline is derived from the new interval. If it has already passed, the viewer advances now.                        |
| Play toggled on                             | The dwell counts from `max(ready, playStartedAt)`, so the current image still gets a full interval.                      |
| Manual navigation during autoplay           | The new post has no signal yet, so its deadline is `null` and there's no timer until it is ready.                        |
| Timer and click in the same tick            | Compare-and-set `onAdvance(armedIndex)`: only one advance.                                                               |
| Background tab                              | Throttled timers fire late but **once** per post. There's no catch-up burst, because each post must load before it arms. |
| End of feed                                 | Autoplay stops.                                                                                                          |
| No stale closures                           | `useEffectEvent` reads the latest `canAdvance`/`onAdvance`, and every dependency is a primitive.                         |

---

## 12. Video playback integration

`VideoMedia` + local `useVideoPlayback({ src, postId, onEnded, onError })`:

1. **Mount effect** (on the element keyed by `post.id`):
   - Set `video.muted = true`, `video.src = src` and `load()` **imperatively**, then `video.play()`.
   - **[verified]** StrictMode runs setup→cleanup→setup on the _same DOM node_. If `src` came from a JSX prop, the cleanup's `removeAttribute('src')` would leave the re-run with no source. Setting it imperatively in setup makes the re-run correct.
   - **[verified]** React sets `muted` as a _property_, never as an attribute. Programmatic `play()` of a muted video is what autoplay policies allow, so we rely on that rather than the `autoPlay` attribute. Its rejections would be silent: no event fires.
2. `play().catch((e) => isAbortError(e) || onError(postId))`. `AbortError` is the normal "interrupted by navigation/pause" case. Anything else (`NotAllowedError`, `NotSupportedError`) is a failure.
3. `onEnded` → `onEnded(postId)`. This becomes the `ended` signal, whose deadline is "now", so autoplay advances immediately. The timer was never running during the video, so it **cannot cut a video short**, and the interval never applies to videos.
4. `onError` (on the `<video>` itself, since we use `src` rather than `<source>` children, whose errors don't bubble) → `onError(postId)`.
5. **Watchdog.** If there's no `playing` within 10 s, or no `timeupdate` progress for 10 s while it isn't paused, report `onError(postId)`. A stalled or never-starting video therefore can't freeze autoplay.
6. **Cleanup.** `pause()`, `removeAttribute('src')`, `load()` release the network connection and the decoder immediately. Without this, scanning quickly through many videos can exhaust the browser's media players before garbage collection runs.
7. **Identity guards.** Every report carries `postId`, and signals for a post that is no longer current are ignored (§11). A late `ended` from a video the user already left can never advance the viewer.

When autoplay is off, a failed video shows an error placeholder and nothing advances. When autoplay is on, it shows the placeholder for `min(interval, 2 s)` and then advances.

---

## 13. Reusability

```tsx
<MediaViewer
  source={postsFeedSource} // PostsFeedSource: { queryKey, fetchPage } (dependency inversion)
  pageSize={20} // optional, default POSTS_PAGE_SIZE
  defaultAutoplayIntervalMs={3000} // optional, clamped to [100, 60 000]
  isKeyboardNavigationEnabled // optional, default true (hosts with own shortcuts can disable)
/>
```

- **Dependency inversion.** The module receives its data source; it never imports services, routers, auth, logging or theme.
- **Externals.** The only external dependencies are `react`, `@mui/*` and `@tanstack/react-query`, the agreed core stack. It needs a `QueryClientProvider` and an MUI theme, as any app on this stack has.
- **Testability.** Each hook has a narrow contract and is unaware of its siblings. The business rules are pure functions.
- **Open/Closed.** Media types are added by registering a renderer; the compiler enforces exhaustiveness.
- **Portability manifest** (documented): copy `components/MediaViewer/`, `interfaces/{Post, PostsPage, PostsPageRequest, PostsFeedSource}`, `constants/media.*` and `utils/isAbortError`. Requires the `@/` alias, which is the team convention.
- **Alternative considered.** Making the module own its contracts and use only relative imports would make it 100% copy-paste. But your convention says shared interfaces (used by both services and the viewer) live in `src/interfaces/`, and the alternative would make services import from a UI component. I follow the convention.

---

## 14. Performance

| Potential bottleneck      | Mitigation                                                                                                                                                |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Re-renders per navigation | Tiny tree; the compiler memoizes JSX and props; `select` re-runs only on data change **[verified]**.                                                      |
| Fast autoplay (0.1 s)     | 10 renders/s with one timer and one mounted element. The pace self-limits to load speed (the dwell starts on load), and lookaheads widen automatically.   |
| Media bandwidth           | Narrow, speed-adaptive window; `fetchPriority` split; no full-collection download.                                                                        |
| Video resources           | Exactly one mounted video plus at most one preloading; explicit teardown.                                                                                 |
| Memory                    | `posts` grows about 20 small objects per page (negligible). The preload map is bounded by the window.                                                     |
| Layout                    | Fixed stage + `object-fit: contain`, so no layout shift.                                                                                                  |
| Background refetch storms | Disabled for the feed (§4).                                                                                                                               |
| Timers in hidden tabs     | Throttled by the browser; the deadline design causes no burst on return.                                                                                  |
| Dev tooling               | React Query Devtools load in dev only.                                                                                                                    |
| Bundle                    | MUI barrel imports per convention; tree-shaken in build. **[verified]** The probe built in 4 s (444 kB, 142 kB gzipped, including MUI + devtools wiring). |

---

## 15. Edge cases

| #   | Case                                                 | Handling                                                                                                                          |
| --- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Empty feed                                           | Empty state; navigation and autoplay disabled.                                                                                    |
| 2   | Initial fetch fails                                  | Stage error + Retry.                                                                                                              |
| 3   | Next page fails                                      | Banner + Retry; loaded posts stay navigable; autoplay waits at the end; no refetch-all on focus (§4).                             |
| 4   | End of feed                                          | Next disabled; autoplay stops; "End of feed" shown.                                                                               |
| 5   | At the loaded end while fetching                     | Next shows pending; autoplay advances the moment data arrives.                                                                    |
| 6   | Holding an arrow key (≈30 Hz)                        | Index clamps at the loaded end; prefetch is deduped (§6).                                                                         |
| 7   | Page arrives mid-image                               | The deadline is unchanged, so the dwell isn't extended.                                                                           |
| 8   | Page arrives mid-video                               | The element is keyed by `post.id` and effects depend on primitives, so there's no remount and the video isn't restarted.          |
| 9   | Timer fires and the user clicks Next together        | Compare-and-set, so a single advance.                                                                                             |
| 10  | Video `ended` races with manual navigation           | `postId` identity guard.                                                                                                          |
| 11  | Video 404 / unsupported / `NotAllowedError`          | `onError` → placeholder → bounded dwell → advance.                                                                                |
| 12  | Video stalls or never starts                         | Watchdog → `onError`.                                                                                                             |
| 13  | Image never loads                                    | Load watchdog → `onError`.                                                                                                        |
| 14  | Very long video                                      | Plays fully (requirement), with no cap.                                                                                           |
| 15  | Same URL on consecutive posts                        | Keyed by id, so it restarts correctly; the preloader dedupes by URL.                                                              |
| 16  | Autoplay enabled mid-video, or after it ended        | No timer during playback / immediate advance after `ended`.                                                                       |
| 17  | Autoplay disabled mid-dwell                          | Timer cleared; the video keeps playing; `ended` does nothing.                                                                     |
| 18  | Interval changed mid-dwell                           | Deadline recomputed.                                                                                                              |
| 19  | Hidden tab                                           | Throttled; no burst; retries pause (`isPaused`).                                                                                  |
| 20  | StrictMode                                           | Effects are idempotent; there's one aborted dev-only request at mount (documented).                                               |
| 21  | Unmount during a fetch or preload                    | `AbortSignal` cancels it and the query reverts to its previous state **[verified]**; `releaseAll()`.                              |
| 22  | Arrow keys while the slider (or any input) has focus | Ignored for navigation. Also ignored: modifier combos and `defaultPrevented`.                                                     |
| 23  | Offline                                              | Fetch paused; hint shown; resumes automatically.                                                                                  |
| 24  | Duplicate items across pages (real backend)          | Prevented by cursor pagination. If it happens anyway, dedupe new-page items by id in `select` (append-only, so indices are safe). |
| 25  | Backend returns an empty non-final page              | Contract: non-final pages must be non-empty (documented).                                                                         |
| 26  | Unknown `mediaType` from a real backend              | Validated or filtered in the HTTP source, never in the UI.                                                                        |
| 27  | Host switches feeds                                  | `key={feedId}` remount (documented).                                                                                              |
| 28  | HMR                                                  | Fast Refresh preserves `currentIndex`; `react-refresh/only-export-components` keeps component modules refresh-safe.               |

---

## 16. Toolchain (verified)

Verified in a probe project: `npm install` with no peer conflicts, `tsc -b`, `vite build`, dev-server transform, ESLint and Prettier all clean.

- **Packages:**
  - react/react-dom 19.3.1, vite 8.4.2, @vitejs/plugin-react 6.3.1, @rolldown/plugin-babel 0.3.2, @babel/core, babel-plugin-react-compiler 1.0.0.
  - typescript 6.0.3, @mui/material + icons 9.6.0, @emotion/react + styled 11.14, @tanstack/react-query (+ devtools, eslint plugin) 5.108.7.
  - eslint 10.17, @eslint/js 10, typescript-eslint 8.75, eslint-plugin-react-hooks 7.1.1, eslint-plugin-react-refresh 0.5.8, eslint-plugin-unused-imports 4.4.1, eslint-config-prettier 10.2, prettier 3.10.2, globals.
- **`vite.config.ts`:** `plugins: [react(), babel({ presets: [reactCompilerPreset()] })]`, `resolve: { tsconfigPaths: true }`, `server: { open: true }`. `npm start` runs `vite --open`.
- **`tsconfig`:**
  - Project references (app/node); `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `erasableSyntaxOnly` (no enums, so we use `as const` objects).
  - `paths: { "@/*": ["./src/*"] }` without `baseUrl`, and **no** `isolatedModules` / `verbatimModuleSyntax` (team convention).
- **`eslint.config.js` (flat):** `@eslint/js` recommended · `strictTypeChecked` + `stylisticTypeChecked` (projectService) · `reactHooks.configs.flat.recommended`, which includes the compiler-powered rules `set-state-in-effect`, `refs`, `purity`, `immutability`, `static-components`, `set-state-in-render`, `globals`, `use-memo`, … · `reactRefresh.configs.vite` · `pluginQuery.configs['flat/recommended']` · `unused-imports` · all team rules · an override allowing default exports in `vite.config.ts` / `eslint.config.js` · `eslint-config-prettier` last.
- **Prettier:** `{ printWidth: 100, singleQuote: true, trailingComma: 'all' }`. **[verified]** No conflicts with eslint-config-prettier. Format on save is set in `.vscode/settings.json`.
- **MUI 9 note:** `Slider`'s `onChange` is `(event: Event, value: number)`; `scale` and `valueLabelFormat` work for the logarithmic interval slider.

---

## 17. Decisions needed / assumptions

### Need your decision

| Q      | Question                                                                                                                                                                                                                                                                                                                                                                   | My recommendation                                                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Q1** | React Compiler + the ban on `useMemo`/`useCallback` (conventions) vs. your "use them when necessary".                                                                                                                                                                                                                                                                      | **Keep the compiler and the ban.** It matches the original project.                                                                                                                  |
| **Q2** | Which **exact versions** does the original project run (React minor, TanStack Query, MUI)? `useEffectEvent` needs React ≥ 19.2, and the bug may be version-sensitive.                                                                                                                                                                                                      | Use latest stable (§16), unless the original is older. In that case I'll pin to match it, and replace `useEffectEvent` with a ref updated in a layout effect if React < 19.2.        |
| **Q3** | Mock media hosting. **A)** Public URLs (picsum images + public sample clips) behind `getObjectUrl`. **B)** A "mock S3 endpoint" on the dev server: S3 path-style URLs `/mock-s3/images-slide-media/<key>`, with about 5 small CC0/CC-BY video clips (~1 MB each) served locally from `public/`, and images proxied to picsum by a Vite proxy rule (unique image per post). | **B.** Realistic S3-style URLs, offline-robust videos (the Google bucket just died), and real network behavior for images. Missing keys give a real error path for testing failures. |
| **Q4** | Add **Vitest + Testing Library + jsdom** (dev-only) for the pure policies and hooks, using fake timers?                                                                                                                                                                                                                                                                    | **Yes.** For a bug-reproduction project, a failing test _is_ the reproduction.                                                                                                       |
| **Q5** | Don't sync `currentIndex` to the URL (conflict C6).                                                                                                                                                                                                                                                                                                                        | **Agree / no URL sync.**                                                                                                                                                             |

### Assumptions I'll proceed with unless you object

- Timestamps are **ascending** (oldest → newest, like a player timeline), exactly 1 minute apart, from a fixed deterministic base (`2026-01-01T08:00:00Z`), displayed in the user's locale.
- Autoplay is **off** on load, with a default interval of 3 s. Videos play muted whenever displayed, with no native controls.
- Autoplay **stops** at the end of the feed (no looping).
- The timeline is **display-only** (no seeking). Seeking would simply be `goTo(index)`.
- Mock dataset: 500 posts, latency 300–900 ms, failure rate 0 (configurable in one constants file).
- `useQuery` is not used (nothing in scope needs it).
- I'll run `git init` so that the later bug fix is a clean, reviewable diff. No commits without your say-so.
