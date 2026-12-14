# Prompt: port the media-loading fix into the production project

> Copy everything below the line into Claude, running in the **production project**. Replace
> `<PATH_TO_REFERENCE_PROJECT>` with the path of this project (`images-slide-client`).

---

## Task

You are working in my production project. It has a media viewer bug. I am also giving you a
small reference project, at `<PATH_TO_REFERENCE_PROJECT>`, that reproduces the bug and contains a
**verified fix**. Port that fix into this project, adapted to this codebase and its conventions.

Treat the reference project as read-only. Do not copy its mock backend or its demo page.

## The bug

The viewer shows one post at a time (image or video), with prev/next navigation and an autoplay
mode with an interval of 0.1–60 s. Fetching the posts, including their media URLs, works
correctly. The media is rendered roughly like this:

```tsx
isImage(post.url) ? <img src={post.url} alt={post.title} /> : <video src={post.url} />;
```

The browser downloads the media only when that element mounts. So having the URL does not mean
the image is loaded. With a short autoplay interval (especially 0.1 s), **the viewer advances to
the next post before the current image has finished loading**: images are skipped or never
actually seen.

**Reproduce it:** DevTools → Network → enable **Disable cache**, set throttling to **Slow 3G**,
start autoplay with a 0.1 s interval.

## Requirements, in priority order

1. **Reliability and media-loading integrity (highest priority).**
   - Never advance to the next post before the current image has loaded and is ready to
     display.
   - Track the loading state of every media asset explicitly. Never infer it from having a URL.
   - Handle load failures and network errors correctly.
   - Prevent race conditions between navigation, autoplay and loading.
   - No wrong image on screen, and no unexpected skips.
   - `currentIndex`, the selected post and the displayed media must always agree.
   - This must hold on very slow networks.
2. **Smooth autoplay and navigation.**
   - Autoplay never gets stuck and has no unnecessary delays.
   - Upcoming media is preloaded and buffered so it is ready in time.
   - Works for images and videos.
   - No duplicate timers or overlapping requests.
   - **Smoothness never overrides requirement 1.** If the image is not ready, autoplay does not
     advance just because the interval expired.
3. **Reusability and code quality.**
   - Self-contained and modular, with clear contracts and minimal coupling.
   - Follow SOLID and **this project's** conventions.
   - No overengineering, and no architectural changes unrelated to this bug.

## Study the reference fix first

In `<PATH_TO_REFERENCE_PROJECT>`, read these in order:

1. `docs/ARCHITECTURE.md`, sections **5, 6 and 7** and the "Loading states" table.
2. `docs/ASSUMPTIONS.md`, the bullets on media readiness, "slow is not failed" and failures.
3. The code (all under `src/components/MediaViewer/`):

| File                                                                                     | Role                                                                                                                         |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `hooks/useMediaViewer.ts`                                                                | Facade. Shows how everything is wired (load states → autoplay gates → buffer slots).                                         |
| `utils/getBufferSlots.ts`                                                                | Pure. Which media elements stay mounted around the current post, and which may download (priority queue, concurrency limit). |
| `hooks/useMediaLoadStates.ts`, `hooks/useReportLoadState.ts`                             | Registry of the **real** load state of each mounted element, keyed by post id; removed on unmount.                           |
| `utils/isMediaSettled.ts`                                                                | `loaded` or `failed` = settled.                                                                                              |
| `hooks/useAutoplay.ts`, `utils/computeDwellDeadline.ts`                                  | One timer, an absolute deadline, two gates.                                                                                  |
| `hooks/usePostNavigation.ts`                                                             | `currentIndex` as the single source of truth; compare-and-set `advanceFrom`.                                                 |
| `components/StageContent/`, `components/MediaRenderer/`                                  | Mounts one renderer per buffer slot, `key={post.id}`, through a media-type registry.                                         |
| `components/ImageMedia/` (`useImageLoader`, `imageLoadReducer`, `useActiveImageSignals`) | Image state machine: `idle → loading → loaded` (`load` + `decode()`) or `failed` after retries.                              |
| `components/VideoMedia/hooks/useVideoPlayback.ts`                                        | Video load lifecycle (`canplay`) plus playback lifecycle (active only), with a no-progress watchdog.                         |
| `components/MediaLoadingIndicator/`, `components/MediaErrorPlaceholder/`                 | Delayed spinner and failure placeholder.                                                                                     |
| `src/hooks/useLatestRef.ts`                                                              | Latest-value ref (React 19.0 has no `useEffectEvent`).                                                                       |

### The invariants of the fix

Your port must preserve all of these:

1. **Load state comes from the element, never from the data.**
   - An image is `loaded` only after its `load` event **and** `decode()`.
   - A video is `loaded` on `canplay`.
   - Each element reports its own state, keyed by post id. On unmount it reports `idle` and the
     entry is removed, so a stale `loaded` can never be read.
2. **The element that loaded is the element that is displayed.**
   - The current post and its buffer (images 3–8 ahead, 1 behind; videos only the next one) are
     mounted, stacked in the frame and hidden, each keyed by `post.id`.
   - Navigating flips which slot is visible. React keeps the same DOM node, so there is no
     second request, even with the HTTP cache disabled.
   - This was chosen deliberately over an array of `new Image()` preloads. Showing such an image
     through a new `<img src>` depends on the browser cache: with Disable cache, `no-store`
     headers, re-signed URLs or eviction, it downloads again. Do not revert to that pattern.
3. **Priority download queue.**
   - Permits are handed out in order: current, next, next + 1, …, then behind.
   - At most 2 downloads at once.
   - A started download keeps its permit (it is never aborted halfway).
   - A mounted video keeps counting as a download, because it streams.
4. **Two autoplay gates.** Autoplay advances only when **both** hold:
   1. The current post's absolute deadline has passed. It is `null` until the post was on
      screen. For an image, the deadline is the moment it was on screen + the interval. For a
      video, it is the moment it fired `ended`.
   2. The next post exists and its media is settled.

   If the timer fires first, autoplay logs and keeps the current post. When the next media
   settles, the effect re-arms with the already-passed deadline and advances immediately, so the
   next post appears fully loaded with no blank frame.

5. **The dwell starts when the media is on screen.** That means active **and** loaded, not at
   navigation and not when the download finished. A buffered image starts its dwell when it
   becomes visible. There is no fade-in: a fade hides part of a 0.1 s dwell.
6. **Slow is not failed.**
   - There is no image load timeout.
   - An image `error` is retried after 1 s and 3 s, each time on a fresh element
     (`key={attempt}`).
   - An error while offline does not use up a retry; the retry waits for the `online` event.
   - A video fails only after 15 s with **no progress** (no bytes and no playback). In a hidden
     tab it re-arms instead of failing.
   - A failed post shows a placeholder, and autoplay moves on after `min(interval, 2 s)`.
7. **Race guards.**
   - Compare-and-set `advanceFrom(expectedIndex)`.
   - An `attempt` guard against a late `load` or `decode()` from an earlier attempt.
   - A `postId` guard on playback signals.
   - Exactly one effect owns the only autoplay timer.
   - The video source is attached imperatively in an effect, so StrictMode's double mount works.
8. **Manual navigation is not gated.** The index moves immediately. The new post shows a spinner
   (after a 300 ms delay) until its media is ready. It never shows the previous image under a
   new index.

## How to work

1. **Explore this project; do not edit anything yet.** Find out:
   - Where the viewer lives, and how posts are fetched and paginated.
   - How the current post or index is stored.
   - How autoplay and its timers work, and how media is rendered.
   - Any existing preloading, fades or load timeouts.
   - The React version, and whether the React Compiler is used.
   - The styling approach, and the lint and format setup.
   - The conventions docs and the folder structure.
2. **Map the reference to this project.** Make a table: reference concept → equivalent here, and
   whether it is missing or conflicts. Check these specifically:
   - **Media type.** Is it a field, or derived from the URL (`isImage(url)`)? If derived, derive
     it once in the data layer (mapper), not during render.
   - **Post id.** Is it stable and unique? Slots and load states are keyed by it.
   - **Posts array.** Is it append-only, so that indices never move? If posts can be inserted,
     removed or reordered, stop and tell me: `currentIndex` stability depends on this.
   - **Single source of truth.** Is the displayed post derived from one index, or stored
     separately?
   - **Media frame.** Does it have a fixed size and `position: relative`? Slots are stacked
     absolutely inside it.
   - **Existing code to remove:** a `new Image()` preloader (it downloads twice with the cache
     off and competes for bandwidth), fade-in transitions, image load timeouts.
   - **React version.** Below 19.2 there is no `useEffectEvent`; use `useLatestRef`.
   - **Memoization.** Without the React Compiler, callbacks passed to renderers must be stable
     (`useCallback`).
3. **Present a plan and wait for my approval.** It must include:
   - The files to add or change, and what you copy as-is versus adapt.
   - Any open questions and risks.
   - Keep data fetching unchanged: it works.
4. **Implement** after I approve. Follow this project's conventions where they differ from the
   reference.
5. **Verify.**
   - Typecheck, lint and build.
   - Then the manual checklist below.
   - If you can drive a browser through CDP, use network throttling at DevTools' Slow 3G values
     (2000 ms latency, 50 000 B/s), and turn on `Network.setCacheDisabled`. Check every frame for
     these four things:
     - The visible media is the post at `currentIndex`.
     - The visible media is fully loaded.
     - No index is skipped during autoplay.
     - Every post was visible before autoplay left it.
6. **Explain the result.** Cover, step by step and with file references:
   - The overall flow, and media loading (including failures).
   - The autoplay decision.
   - Synchronization, preloading and buffering.
   - Race conditions.
   - Anything I need to configure.

## Pitfalls already found while building the reference

- **Retries on real S3.** Never add a cache-busting query parameter: it breaks pre-signed URL
  signatures. Retry by remounting the element (`key={attempt}`).
- **Expired pre-signed URLs.** An expired URL fails like a broken one, so after its retries it
  shows the placeholder. If this project can refresh URLs, tell me before deciding how to handle
  it.
- **Hidden elements.** Use `visibility: hidden`, not `display: none`, for buffered elements.
  Give buffered elements `aria-hidden` and `fetchPriority="low"`; the active one gets `high`.
- **Videos that become inactive again** (for example the user goes back) must pause and rewind.
- **Type-only barrels.** Use `export *`. A named re-export of an interface crashes at runtime in
  Vite.
- **The editor's ESLint server goes stale after new files are added.** It then shows false
  `no-unsafe-*` errors. Trust the CLI lint. Do not add `eslint-disable` comments for these
  errors; restart the ESLint server instead.
- **Do not port the reference's demo-only code:**
  - `src/services/posts/mock/`, the Vite `mock-s3` proxy and `public/mock-s3/`.
  - The `FeedModeToggle` page.
  - The debug knobs.

## Definition of done

- [ ] With Slow 3G, Disable cache and autoplay at 0.1 s:
  - [ ] No post is skipped.
  - [ ] Every image is fully visible before autoplay leaves it.
  - [ ] Posts change without blank or spinner frames when the next image is already buffered.
- [ ] Autoplay holds the current post while the next image loads, logs why, and continues
      immediately when it is ready.
- [ ] Each image URL is requested once (retries aside), even with the cache disabled.
- [ ] Videos play to `ended`; a slow video is not skipped.
- [ ] A blocked image (DevTools → Network → Block request URL) is retried twice, then shows the
      placeholder, and autoplay continues.
- [ ] Going offline mid-autoplay:
  - [ ] Already-loaded posts keep playing, then autoplay holds without failing anything.
  - [ ] It resumes when the network returns.
- [ ] Rapid manual navigation never shows a wrong or half-loaded image.
- [ ] Typecheck, lint and build pass, and data fetching is unchanged.
