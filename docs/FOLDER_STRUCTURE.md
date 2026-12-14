# Folder Structure

```
images-slide-client/
├── docs/                              ARCHITECTURE · CONVENTIONS · FOLDER_STRUCTURE · ASSUMPTIONS · ARCHITECTURE_PROPOSAL
├── public/
│   ├── favicon.svg
│   └── mock-s3/images-slide-media/videos/   mock S3 bucket: video objects served as static files
├── src/
│   ├── main.tsx                       createRoot · StrictMode · QueryClientProvider · ThemeProvider · CssBaseline · Devtools
│   ├── App.tsx                        export const App = () => <MediaViewerPage />
│   ├── theme/                         dark MUI theme
│   ├── pages/
│   │   └── MediaViewerPage/           host page: feed-mode state + injects the chosen source into the viewer
│   │       ├── components/FeedModeToggle/   "Images & videos" | "Images only" toggle
│   │       └── constants/             FEED_MODE (+ feedMode.type.ts) · FEED_SOURCES · texts
│   ├── components/
│   │   └── MediaViewer/               ★ reusable feature module (public API: MediaViewer + MediaViewerProps)
│   │       ├── MediaViewer.tsx · MediaViewer.style.ts · index.ts
│   │       ├── interfaces/            MediaViewerProps · MediaSignal · MediaSlot · MediaRendererProps
│   │       ├── constants/             tuning: autoplay bounds, prefetch runway, media buffer, error dwell
│   │       ├── hooks/                 useMediaViewer (facade) + usePostsFeed · usePostNavigation · useAutoplay
│   │       │                          · useFeedPrefetch · useMediaLoadStates · useReportLoadState
│   │       │                          · useArrowKeyNavigation (+ interfaces/)
│   │       ├── utils/                 pure policies: computeLookahead · shouldFetchNextPage · computeDwellDeadline
│   │       │                          · selectPosts · getBufferSlots · isMediaSettled · keyboard (+ interfaces/)
│   │       └── components/
│   │           ├── Timeline/          current timestamp · position in the loaded range (local utils: formatters)
│   │           ├── MediaStage/        layout: previous · 4:5 frame · next
│   │           ├── NavigationButton/  icon button, pending spinner (icons in constants .tsx)
│   │           ├── StageContent/      skeleton / initial error + Retry / empty / one MediaRenderer per buffer slot
│   │           ├── MediaRenderer/     registry Record<MediaType, Component> (Strategy)
│   │           ├── ImageMedia/        <img> + useImageLoader · useActiveImageSignals · imageLoadReducer (load/retry state machine)
│   │           ├── VideoMedia/        <video> + useVideoPlayback (load + playback lifecycles, no-progress watchdog)
│   │           ├── MediaLoadingIndicator/   delayed spinner (shared by Image/Video)
│   │           ├── MediaErrorPlaceholder/   failed-media placeholder (shared by Image/Video)
│   │           ├── AutoplayControls/  play/pause + log-scale interval slider (local utils: intervalScale)
│   │           └── FeedStatus/        loading more · paused · next-page error + Retry · end of feed
│   ├── services/
│   │   └── posts/
│   │       ├── postsFeedSource.ts     ← THE swap point: postsFeedSource (all) · imagePostsFeedSource (images only)
│   │       └── mock/                  mockPostsApi (paginated endpoint) · mockPostFactory · mockObjectStorage (S3 URLs)
│   │                                  constants/ (MOCK_API debug knobs) · interfaces/ · utils/ (cursor, wait, randomInt)
│   ├── interfaces/                    SHARED contracts: Post · PostsPage · PostsPageRequest · PostsFeedSource
│   ├── constants/                     SHARED: MEDIA_TYPE (+ media.type.ts) · POSTS_PAGE_SIZE · QUERY_KEYS · QUERY_CLIENT_DEFAULTS
│   ├── utils/                         SHARED: isAbortError · logEvent
│   └── hooks/                         SHARED: useLatestRef
├── .vscode/                           format + ESLint fix on save, recommended extensions
├── eslint.config.js · .prettierrc · .prettierignore · .gitignore · index.html
└── package.json · tsconfig.json · tsconfig.app.json · tsconfig.node.json · vite.config.ts (mock-S3 image proxy)
```

## Placement rules

1. **Nearest common ancestor.** Code lives in the closest folder that contains all of its consumers:
   - **One consumer:** that consumer's `hooks/`, `utils/`, `constants/` or `interfaces/`. Examples:
     `useVideoPlayback` lives in `VideoMedia/hooks/`; the interval scale in `AutoplayControls/utils/`.
   - **Several consumers inside one module:** the module folder. Example: `MediaLoadingIndicator`
     is used by both media renderers, so it sits in `MediaViewer/components/`.
   - **Consumers in different modules:** `src/<kind>/`. Example: `Post` is used by services and
     the viewer.
2. **Domain-free building blocks** (`useLatestRef`, `isAbortError`, `logEvent`) live in the shared
   `src/` folders even when today's consumers are in one module.
3. **Reusable feature modules** live in `src/components/`, even with one host page. Their `index.ts`
   is the public API and everything else is internal.
4. **Pages** compose modules and inject dependencies (data sources). They contain no feature logic.
5. **Services** are the only place that knows about the backend or storage. The UI sees only the
   `PostsFeedSource` contract.
6. Each folder that exports code has an `index.ts` barrel: values re-exported by name, type-only
   modules with `export *` (see [CONVENTIONS.md](CONVENTIONS.md#barrels-values-by-name-types-with-export-)).
