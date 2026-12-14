# Architecture Overview

A frontend-only, Instagram-like media viewer. It shows one post at a time (image or video), with
index-based navigation, an infinite cursor-paginated feed, adaptive prefetching, media
buffering and a single coordinated autoplay mechanism. The backend and the object storage are
mocked. The viewer only knows a small data-source contract, so a real API can replace the mock
without UI changes.

See also: [CONVENTIONS.md](CONVENTIONS.md) · [FOLDER_STRUCTURE.md](FOLDER_STRUCTURE.md) ·
[ASSUMPTIONS.md](ASSUMPTIONS.md) · [ARCHITECTURE_PROPOSAL.md](ARCHITECTURE_PROPOSAL.md) (the
approved proposal, with the verification notes behind each decision).

---

## Getting started

| Command                           | What it does                                        |
| --------------------------------- | --------------------------------------------------- |
| `npm start`                       | Dev server with HMR; opens the app in the browser   |
| `npm run build`                   | Type-check (`tsc -b`) + production build to `dist/` |
| `npm run preview`                 | Serves `dist/` (the mock-S3 proxy works here too)   |
| `npm run typecheck`               | `tsc -b` only                                       |
| `npm run lint` / `lint:fix`       | ESLint, zero warnings allowed                       |
| `npm run format` / `format:check` | Prettier                                            |

---

## Tech stack

| Concern       | Library                                                 | Version policy                                                          |
| ------------- | ------------------------------------------------------- | ----------------------------------------------------------------------- |
| UI            | React + TypeScript                                      | React **19.0.x** (pinned `~19.0`, like the original project), TS `~6.0` |
| Build         | Vite 8 + `@vitejs/plugin-react` 6                       | **No React Compiler**                                                   |
| Styling       | MUI 9 + Emotion                                         | `styled()` components in `*.style.ts`                                   |
| Server state  | TanStack Query 5 (`useInfiniteQuery`)                   | Devtools in dev                                                         |
| Lint / format | ESLint 10 flat config (`strictTypeChecked`), Prettier 3 |                                                                         |

No router, no global store, no context. Everything belongs to one feature subtree.

---

## High-level structure

```
main.tsx  StrictMode · QueryClientProvider · ThemeProvider · CssBaseline · Devtools
└── App ── MediaViewerPage (host page: FeedModeToggle "Images & videos" | "Images only")
           └── <MediaViewer key={feedMode} source={FEED_SOURCES[feedMode]} />   ← reusable module
                 │
                 ├── useMediaViewer (facade) ── composes:
                 │     usePostsFeed ─────────── useInfiniteQuery → one flat posts[]
                 │     usePostNavigation ────── currentIndex (single source of truth)
                 │     useMediaLoadStates ───── real load state of every mounted media element
                 │     useAutoplay ──────────── the one autoplay timer (two gates, see §6)
                 │     useFeedPrefetch ──────── "keep the runway ahead" effect
                 │     getBufferSlots ───────── which media elements stay mounted / may download
                 │     useArrowKeyNavigation ── one window keydown listener
                 │
                 └── Timeline · MediaStage(NavigationButton ×2, StageContent → MediaRenderer × slots)
                     · AutoplayControls · FeedStatus

services/posts/postsFeedSource.ts  ← THE swap point (mock today, HTTP tomorrow)
services/posts/mock/               mock paginated API + mock S3 object storage
```

Data flows one way. The source feeds the infinite query, which yields `posts[]`. The
`currentIndex` selects `posts[currentIndex]` and its buffer for rendering. Renderers report two
kinds of facts back up: **load states** of every mounted element (`loading` / `loaded` / `failed`)
and **playback facts** of the visible one (`ready` / `ended` / `failed`). Only `useAutoplay` turns
those facts into navigation.

---

## Key decisions

### 1. Index-based navigation

- `currentIndex` (in `usePostNavigation`) is the **only** navigation state. The displayed post
  is always derived as `posts.at(currentIndex)`. It is never stored.
- `posts` is **one flat, append-only array**, produced by a module-level `select`
  (`pages.flatMap(p => p.items)`). Appending a page only grows the array, so existing indices
  never move and `currentIndex` is never adjusted.
- Manual navigation (`goNext` / `goPrevious`) is clamped to the loaded range.
- Automated navigation uses a compare-and-set, `advanceFrom(expectedIndex)`. If the user
  navigated in the same tick, the automated advance is dropped, so a post is never skipped.

### 2. Data source injection (dependency inversion)

`MediaViewer` receives `source: PostsFeedSource = { queryKey, fetchPage }` as a prop. It never
imports services. To connect a real backend, write a `fetchPage` that calls the API, maps DTOs to
`Post`, forwards the `AbortSignal` and returns `{ items, nextCursor }`. Then point
`postsFeedSource` at it.

### 3. React Query configuration (`usePostsFeed`)

| Setting                                                                                        | Why                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cursor pagination (`initialPageParam: null`, `getNextPageParam: last.nextCursor ?? undefined`) | Opaque cursors are stable under inserts, unlike offsets.                                                                                                                                                                                                                                                     |
| `select: selectPosts` (module-level function)                                                  | A stable reference makes `select` re-run only when the data changes. An inline arrow would re-run on every render.                                                                                                                                                                                           |
| `staleTime: Infinity`, `refetchOnWindowFocus: false`, `refetchOnReconnect: false`              | The loaded feed is a stable snapshot. A background refetch re-requests **every** loaded page, can shift items under `currentIndex`, and keeps `isFetching` true, which blocks prefetch. After a next-page error the query is invalidated, so `staleTime` alone is not enough; the refetch flags must be off. |
| `fetchNextPage({ cancelRefetch: false })`                                                      | The default cancels an in-flight fetch and starts over. At fast autoplay that would starve pagination. With `false`, calls join the in-flight request.                                                                                                                                                       |
| Global defaults (`main.tsx`): `retry: 1`                                                       | A failed page is retried once, then the UI offers a Retry button.                                                                                                                                                                                                                                            |

### 4. Prefetching: an adaptive runway

```
lookahead   = clamp(ceil(LATENCY_BUDGET_MS / msPerPost), MIN_RUNWAY_POSTS, pageSize)
shouldFetch = hasNextPage && !isFetching && !isNextPageError && remaining < lookahead
```

- `msPerPost` is the autoplay interval while playing and `Infinity` while browsing manually.
- **Manual browsing:** the next page is fetched once fewer than 10 posts remain (half a page).
- **0.1 s autoplay:** the runway grows to a full page.
- **No duplicate requests**, for three independent reasons:
  - The effect depends on the **boolean** `shouldFetch`, so it never re-fires while that stays true.
  - The policy requires `!isFetching`.
  - Calls join any in-flight request.
- **Errors never loop:** after a next-page failure, recovery is explicit (Retry).

### 5. Media buffer: the loaded element IS the displayed element

Having a post (and its URL) is not having its media: the browser downloads the image only when an
element asks for it. The viewer therefore never infers readiness from data. Every media element
reports its own load state, and the element that finished loading is the one that is shown.

- **Mounted buffer.** `getBufferSlots` (pure) chooses the posts whose renderers stay mounted
  around the current one. All of them are stacked in the 4:5 frame, keyed by `post.id`, and only
  the active one is visible:
  - **Images:** 3 to 8 ahead (the window widens at fast autoplay), plus 1 behind.
  - **Videos:** only the **immediately next** one, because videos are expensive.
- **No second download.** When the user (or autoplay) moves forward, the slot of the next post
  becomes active. React keeps the same DOM node, so the image that already loaded is shown
  instantly, with no new request. This holds even with the HTTP cache disabled (DevTools
  "Disable cache"), where a detached `new Image()` preload would be downloaded again.
- **Priority queue, limited concurrency.** Download permits are given in priority order: current,
  next, next + 1, …, then behind. At most `MEDIA_BUFFER.MAX_CONCURRENT_LOADS` (2) downloads run at
  once, so on a slow network the post that matters next gets the bandwidth. The current post is
  first, so it always loads.
  - A started download keeps its permit (it is never aborted halfway).
  - A video keeps counting as a download while mounted, because it streams.
- **Release.** A slot that leaves the window unmounts. In-flight downloads are aborted, decoders
  freed and its load state is removed from the registry, so a stale `loaded` can never be read.

### 6. Autoplay: two gates, one timer, an absolute deadline

Renderers report playback facts for the **visible** post: `ready` (image loaded and decoded, or
video playing), `ended` (video) and `failed` (definitive error after retries, or a video stall).
From the latest fact, a pure function derives an absolute deadline:

```
start = max(signal.at, playStartedAt)        // dwell counts from "on screen AND autoplay on"
failed → start + min(interval, 2 s)          // a broken item never sticks autoplay
video  → ended ? start : null                // no timer while a video plays
image  → start + interval
not ready → null                             // no deadline at all, whatever the interval says
```

Autoplay advances only when **both** gates are open:

1. **The current post is done**: its deadline has passed, so it was really on screen for its
   dwell.
2. **The next post is settled** (`canAdvance`): it is loaded, and its media is `loaded` or
   `failed` (`isMediaSettled`).

A single effect arms one `setTimeout(deadline − now)`. When the timer fires while gate 2 is
closed, autoplay only logs `Autoplay waits on #N` and keeps the current post on screen. When the
next media settles, `canAdvance` flips, the effect re-arms with the already-passed deadline and
advances at once. The next post therefore appears fully loaded, with no blank frame.

| Requirement                                                | Mechanism                                                                                                                                           |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Never advance before the image is loaded                   | No deadline until the current image reports `ready` (`load` + `decode()`), and no advance until the next one is settled.                            |
| Images shown for the interval (0.1–60 s, log-scale slider) | The dwell starts when the image is **on screen**, not at navigation or at download. A buffered image starts its dwell when it becomes visible.      |
| Videos pause the timer and advance at `ended`              | A video's deadline is `null` until `ended`. The interval never applies to videos.                                                                   |
| No duplicate timers                                        | The effect owns the only timer and clears it on every dependency change. StrictMode only arms, clears and arms again.                               |
| A re-render never extends a dwell                          | Deadlines are absolute, so re-arming is idempotent.                                                                                                 |
| Next post not loaded / its media not ready                 | The timer fires, logs and waits. When the page or the media arrives, `canAdvance` flips and the advance happens immediately.                        |
| Manual navigation during autoplay                          | The new post has no signal yet, so it gets no deadline until it is ready. A timer and a click in the same tick resolve through the compare-and-set. |
| Stale facts                                                | Reports carry `postId`. Facts about a post that is no longer current are dropped.                                                                   |
| End of feed                                                | Autoplay stops.                                                                                                                                     |
| Callbacks without stale closures                           | `useLatestRef` (`src/hooks`) is the React 19.0 replacement for `useEffectEvent` (which ships in 19.2).                                              |

### 7. Media rendering, loading and failures

- **Renderer registry.** `MediaRenderer` picks the component from a
  `Record<MediaType, Component>` registry. `StageContent` mounts one renderer per buffer slot with
  `key={post.id}`: each post keeps its own element for as long as it is buffered, and never
  inherits another post's element or listeners.
- **Image** (`useImageLoader` + `imageLoadReducer`): an explicit state machine,
  `idle → loading → loaded | failed`.
  - The `<img>` is rendered only when the buffer grants a permit (`fetchPriority` is `high` when
    active, `low` when buffered).
  - **`loaded` = `load` + `decode()`**, so the pixels can be painted in the next frame. It is shown
    with `visibility`, not a fade, so it is fully visible in the frame its dwell starts.
  - **Errors are retried** after 1 s and 3 s, each with a fresh element (`key={attempt}`), so each
    is a new request. A failure while offline does not use up a retry: the retry waits for the
    `online` event. Only then is it `failed` (placeholder shown).
  - **No load timeout.** A slow image is not a failed image. Autoplay waits for it.
  - Events from an older attempt are ignored (`attempt` guard), so a late `load`/`decode()` can
    never mark the wrong request as loaded.
- **Video** (`useVideoPlayback`), in two effects:
  - **Load** (buffered or active): once permitted, the source is attached with `preload="auto"`.
    `canplay` → `loaded`, `error` → `failed`. The source is set **imperatively**, so StrictMode's
    setup→cleanup→setup on the same node works.
  - **Playback** (active only): muted and inline, with no controls and no loop. It calls `play()`
    explicitly; a rejection other than `AbortError` counts as a failure. `playing` → `ready`,
    `ended` → `ended`. Becoming inactive pauses and rewinds.
  - The watchdog fails the video only after **15 s without any progress** (no bytes downloaded
    and no playback). A slow download keeps re-arming it. In a hidden tab it re-arms instead of
    failing.
  - Unmount runs `pause()`, `removeAttribute('src')` and `load()`, which free the decoder and
    the connection immediately.
- **Stage:** a fixed 4:5 frame with `object-fit: contain`, so there is no layout shift between
  media of different sizes.

### 8. No React Compiler: memoize where it matters

The original project has no React Compiler, so this one doesn't either. `useCallback` / `useMemo`
are used where identity matters:

- callbacks that feed effects or other hooks (`requestNextPage`, `advanceFrom`, `report*`,
  `reportLoadState`; renderers re-run their reporting effect when it changes)

They are not added to plain JSX handlers. Classic `react-hooks` rules apply: `rules-of-hooks`
(error) and `exhaustive-deps` (warn, and lint fails on warnings).

### 9. Nothing in the URL

By decision, no state is synced to the URL: no index, no autoplay settings. Reloading starts at
the first post.

### 10. Two feeds: images & videos / images only

The page header has a toggle that switches between two data sources. Both satisfy the same
`PostsFeedSource` contract, so the viewer itself is unchanged:

| Mode                      | Source                 | Query key                          | Mock endpoint                |
| ------------------------- | ---------------------- | ---------------------------------- | ---------------------------- |
| Images & videos (default) | `postsFeedSource`      | `['posts', 'feed', 'all']`         | `GET /posts`                 |
| Images only               | `imagePostsFeedSource` | `['posts', 'feed', 'images-only']` | `GET /posts?mediaType=image` |

- **Separate query keys:** each feed is cached on its own. Switching back to a feed already
  loaded shows it at once, without a request, while it is still in the cache (5 min `gcTime`).
- **`key={feedMode}` remounts the viewer.** A different feed is a different posts array, so
  keeping `currentIndex` would point into the wrong data. The viewer restarts at post 1 with
  autoplay off, and the old viewer's timers, video and preloads are released by its cleanups.
- The mode lives in page state only (nothing in the URL); reloading starts on the mixed feed.
- A real backend would map the images-only mode to its own filter (e.g. `?mediaType=image`) in a
  second `fetchPage`.

### 11. Mock backend and mock S3

- `createMockPostsFetcher(feedConfig)` builds the simulated endpoints: `fetchMockPostsPage`
  (`GET /posts`) and `fetchMockImagePostsPage` (`GET /posts?mediaType=image`). Each fetcher has:
  - deterministic data, 500 posts, one minute apart
  - 300–900 ms latency
  - `AbortSignal` support, plus optional failures and broken media
- Posts carry S3-style URLs, `/mock-s3/<bucket>/<key>`, resolved by `mockObjectStorage.getObjectUrl`.
  A real integration would replace only that function (CloudFront or pre-signed URLs).
  - **Videos** are real files in `public/mock-s3/images-slide-media/videos/`.
  - **Images** are proxied by Vite (`server.proxy` + `preview.proxy`) to deterministic picsum
    photos (`/images/<postId>.webp` → `picsum.photos/seed/<postId>/1080/1350.webp`).
  - **Missing keys** (`missing/<postId>.<ext>`) fall back to HTML, so the `<img>` or `<video>`
    fires `error`. This is how broken media is simulated. A broken post keeps its media type, so
    the images-only feed stays images-only.

**Debug knobs** in `src/services/posts/mock/constants/mockApi.constants.ts`. They are useful
when reproducing bugs:

| Knob               | Effect                                                           |
| ------------------ | ---------------------------------------------------------------- |
| `totalPosts`       | Feed length (e.g. `6` to hit the end of the feed quickly)        |
| `latencyMs`        | Page latency range                                               |
| `failureRate`      | Probability (0–1) that a page request fails with a simulated 503 |
| `brokenMediaEvery` | Every n-th post gets a missing media object                      |

---

## Loading states

| State                                  | UI                                                            | Blocks navigation?       |
| -------------------------------------- | ------------------------------------------------------------- | ------------------------ |
| First page pending                     | Stage skeleton; autoplay disabled                             | —                        |
| First page failed                      | Stage message + Retry (shows progress while retrying)         | —                        |
| Empty feed                             | "No posts to show"                                            | —                        |
| Fetching the next page                 | "Loading more posts…" in FeedStatus                           | **No**                   |
| At the last loaded post while fetching | Next button shows a spinner; autoplay waits                   | Only past the loaded end |
| Next page failed                       | Inline message + Retry                                        | **No**                   |
| Paused (offline / hidden-tab retries)  | "Waiting for the network…"                                    | **No**                   |
| Media loading                          | Spinner after a 300 ms delay (buffered media never flickers)  | Autoplay waits           |
| Next media still loading (autoplay)    | Current post stays on screen; `Autoplay waits on #N` logged   | Autoplay waits           |
| Media error, retrying                  | Spinner (retries after 1 s and 3 s; offline waits for online) | Autoplay waits           |
| Media failed (after retries)           | Placeholder; autoplay moves on after `min(interval, 2 s)`     | **No**                   |
| End of feed                            | "You've reached the end of the feed"; autoplay stops          | —                        |

---

## Keyboard

- Left/Right arrows navigate through one `window` listener.
- The listener ignores modified keys (so Alt+Left still means browser back), events already
  `defaultPrevented`, inputs and the interval slider.
- Hosts can disable it with `isKeyboardNavigationEnabled={false}`.

---

## Logging

Logging uses `console.log` through the `logEvent(scope, message, ...details)` wrapper (`src/utils`).

- **`[MockAPI]` scope:** requests, responses, aborts and simulated failures.
- **`[MediaViewer]` scope:** shown post, loaded count, prefetch, autoplay transitions, and media
  failures.

The logs are designed to make timing bugs visible. In dev, StrictMode produces one extra
**aborted** first-page request. That is expected.

---

## Extending

| Change                                                | Where                                                                                                                 |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Real backend                                          | A new `fetchPage` + `postsFeedSource.ts`. Nothing else changes.                                                       |
| New media type                                        | Add it to `MEDIA_TYPE` and register a renderer in `MEDIA_RENDERERS`. The registry type will not compile until you do. |
| Tuning (runway, media buffer, dwell, interval bounds) | `src/components/MediaViewer/constants/mediaViewer.constants.ts`                                                       |
| Image retries / video watchdog                        | `ImageMedia/constants`, `VideoMedia/constants`                                                                        |

**Portability.** To move the viewer into another app, copy:

- `src/components/MediaViewer/`
- `src/interfaces/{Post, PostsPage, PostsPageRequest, PostsFeedSource}`
- `src/constants/media.*`
- `src/utils/{isAbortError, logEvent}`
- `src/hooks/useLatestRef`

The target app needs the `@/` alias, a `QueryClientProvider` and an MUI theme.

---

## Interfaces vs types, and style isolation

These rules are unchanged from the original project; see [CONVENTIONS.md](CONVENTIONS.md):

- `interface` declarations go in `interfaces/` folders; type aliases go in `.type.ts` files.
- Both are re-exported from barrels with `export *`.
- All styling is MUI `styled()` components in co-located `ComponentName.style.ts` files.
