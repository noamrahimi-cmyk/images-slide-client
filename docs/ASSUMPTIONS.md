# Assumptions & Decisions Log

## Decisions confirmed by the project owner

| #   | Decision                                                                                      | Consequence                                                                                                                     |
| --- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| D1  | **No React Compiler** (the original project has none).                                        | Manual `useCallback`/`useMemo` where identity matters; classic `react-hooks` lint rules only.                                   |
| D2  | **React 19.0.x** (matches the original project).                                              | No `useEffectEvent` → `useLatestRef` (ref updated in a layout effect).                                                          |
| D3  | **Type-only barrels use `export *`.**                                                         | Named re-exports of interfaces/type aliases crash at runtime.                                                                   |
| D4  | **Nothing is stored in the URL** (no index, no settings).                                     | No router; reload starts at post 1.                                                                                             |
| D5  | **Logging via `console.log`.**                                                                | `logEvent(scope, message, …)` wrapper; scopes `[MediaViewer]`, `[MockAPI]`.                                                     |
| D6  | **Mock S3 endpoint** (option B).                                                              | S3 path-style URLs `/mock-s3/images-slide-media/<key>`; videos served locally from `public/`, images proxied to picsum by Vite. |
| D7  | **No automated tests.**                                                                       | The pure policy functions in `MediaViewer/utils/` stay testable should tests be added later.                                    |
| D8  | Minor items (TS `baseUrl`, arrow style vs `strictTypeChecked`, JSX `&&`): owner's discretion. | `paths` without `baseUrl`; `no-confusing-void-expression` with `ignoreArrowShorthand`; JSX uses `length > 0 &&`.                |

## Assumptions (not contradicted)

- **Timestamps** ascend (oldest → newest, like a player timeline), exactly 1 minute apart, from a
  fixed base `2026-01-01T08:00:00Z`. They are displayed in the user's locale and time zone.
- **Autoplay** is off on load, with a default interval of 3 s (clamped to 0.1–60 s). The interval
  applies to images only. Videos always play to `ended`.
- **Videos** play muted and inline whenever they are displayed, whether or not autoplay is on.
  They have no native controls and no loop.
- **End of feed:** autoplay stops; there is no looping back to the start.
- The **timeline** is display-only (no seeking). Seeking would be a `goTo(index)` on
  `usePostNavigation`.
- **Mock dataset:** 500 posts, page size 20, latency 300–900 ms, no failures and no broken media by
  default. All of this is configurable in `src/services/posts/mock/constants/mockApi.constants.ts`.
- **Media-type pattern:** a deterministic 10-post cycle (`I I V I I V V I I I`), so videos appear
  early and in runs (video → video transitions are exercised). The images-only feed uses the
  pattern `I`, with the same ids and timestamps (posts one minute apart).
- **Switching feeds** resets the viewer (post 1, autoplay off, default interval). Each feed keeps
  its own cache.
- **Media readiness gates autoplay:** autoplay never leaves a post before its media was on screen
  for the interval (video: until `ended`), and never moves to a post whose media is still
  loading. A slow network makes autoplay slower; it never makes it skip or show a half-loaded
  image. Manual navigation is not gated: the new post shows a spinner until its media is ready.
- **Slow is not failed:** images have no load timeout. An image `error` is retried twice (after
  1 s and 3 s; offline errors wait for the network and do not count). A video fails only after
  15 s without any progress (no bytes and no playback), except in a hidden tab, where the
  watchdog waits.
- **Media failures with autoplay off:** a placeholder is shown and nothing advances. With autoplay
  on, the viewer moves on after `min(interval, 2 s)`.
- **`useQuery`** is not used, because nothing in scope needs a single-resource query.
- **`git init`** is run so the later bug fix is a clean, reviewable diff. Nothing is committed
  without the owner's request.
- **Images** come from picsum.photos through the dev/preview proxy, so they need network access.
  Videos are local and work offline.

## Known limitations

- The picsum proxy exists only in `vite` dev and `vite preview`. A static deployment of `dist/`
  would need an equivalent rewrite, or real object storage.
- In dev, StrictMode issues one extra (aborted) first-page request. This is expected and absent
  from production builds.

## Third-party media

| File (`public/mock-s3/images-slide-media/videos/`) | Source                                                                                         | License   |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------- |
| `flower.mp4`                                       | MDN Web Docs sample media (`interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4`) | CC0       |
| `big-buck-bunny-10s.mp4`                           | _Big Buck Bunny_, © Blender Foundation, 10 s clip via test-videos.co.uk                        | CC BY 3.0 |
| `sintel-10s.mp4`                                   | _Sintel_, © Blender Foundation, 10 s clip via test-videos.co.uk                                | CC BY 3.0 |

Images: [picsum.photos](https://picsum.photos) (photos from Unsplash, under the Unsplash License),
requested deterministically by post id.
