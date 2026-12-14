# Conventions & Standards

These conventions are inherited from the original project, so code and fixes move between the two
codebases without restyling. Rules that refer to infrastructure this project does not have (Router,
Leaflet, auth/logging service, URL sync) are kept and marked **N/A in this project**.

**Changes from the original document:**

- Type-only barrel re-exports use `export *`. The old named-re-export advice crashes at runtime.
- No React Compiler, so `useMemo` / `useCallback` are allowed where identity matters.
- Logging uses `console.log` / `logEvent`.
- Added a JSX note to the `&&` rule.
- Fixed the import-order ambiguity.
- Added a `// Services` import group.
- Updated the version policy.

---

## Naming Conventions

| Item                            | Convention                                         | Example                            |
| ------------------------------- | -------------------------------------------------- | ---------------------------------- |
| React components                | PascalCase                                         | `MediaViewer`, `NavigationButton`  |
| Styled components (style files) | PascalCase                                         | `ViewerRoot`, `StageFrame`         |
| Hooks                           | camelCase prefixed `use`                           | `usePostNavigation`                |
| Utilities                       | camelCase                                          | `computeLookahead`                 |
| Constants                       | SCREAMING_SNAKE_CASE                               | `AUTOPLAY_INTERVAL_MS`             |
| TypeScript interfaces           | PascalCase                                         | `Post`, `MediaViewerProps`         |
| TypeScript types                | PascalCase                                         | `MediaType`, `NavigationDirection` |
| Constants files                 | `name.constants.ts` (`.tsx` when they contain JSX) | `mediaViewer.constants.ts`         |
| Type alias files                | `name.type.ts`                                     | `media.type.ts`                    |
| Style files                     | `ComponentName.style.ts`                           | `MediaStage.style.ts`              |
| Barrel files                    | `index.ts`                                         | `src/hooks/index.ts`               |

---

## File Conventions

### Components

Every component folder contains:

```
ComponentName/
├── ComponentName.tsx          # Component implementation
├── ComponentName.style.ts     # All styled() components
├── index.ts                   # Re-exports the component
├── interfaces/                # Component-specific interfaces
│   ├── ComponentNameProps.ts
│   └── index.ts
└── constants/                 # Component-specific constants (if needed)
    ├── componentName.constants.ts
    └── index.ts
```

Local `hooks/`, `utils/` or `components/` subdirectories are added when the code is used only by that
component.

### Placement rule

Code lives at the **nearest common ancestor of its consumers**:

- One consumer: in that consumer's folder.
- Several consumers inside one component: in that component's folder.
- Consumers in different modules: in `src/<kind>/`.

Domain-free building blocks (`useLatestRef`, `isAbortError`, `logEvent`) live in the shared `src/`
folders. See [FOLDER_STRUCTURE.md](FOLDER_STRUCTURE.md).

---

## Exports

**Always use named exports. Default exports are banned.** Enforced by `no-restricted-syntax`. The only
exceptions are the tooling config files (`vite.config.ts`, `eslint.config.js`), which must use default
exports.

```ts
// ✅ Correct
export const MyComponent = () => (...);

// ❌ Banned — triggers ESLint error
export default MyComponent;
```

**Never use `export type` / `import type`.** Always use regular `export` / `import`. `isolatedModules` and
`verbatimModuleSyntax` are intentionally absent from `tsconfig.app.json` so this compiles.

**Exception: type alias declarations.** A `type` alias declaration _must_ use the `type` keyword. This is
syntax, not a convention violation:

```ts
export type MediaType = (typeof MEDIA_TYPE)[keyof typeof MEDIA_TYPE];
```

### Barrels: values by name, types with `export *`

Re-export **values** by name. Re-export **type-only modules** (interfaces _and_ type aliases) with
`export *`:

```ts
// constants/index.ts
export { MEDIA_TYPE } from './media.constants'; // value → named
export * from './media.type'; // type-only module → export *

// interfaces/index.ts
export * from './Post';
export * from './PostsPage';
```

**Why.** A named re-export of a type-only symbol (`export { Post } from './Post'`) has no runtime
value. As soon as that barrel is actually loaded at runtime, the browser throws
`does not provide an export named 'Post'` and `vite build` fails with `MISSING_EXPORT`. This applies to
interfaces too, not only type aliases. `export *` is safe in dev and build, so type aliases _can_ go
through barrels. (The original document said interfaces may be re-exported by name and type aliases
can't be barrelled at all. Both statements are wrong.)

---

## Conditional Side Effects

**Use `&&` instead of `if` for single-statement side effects.**

```ts
// ✅ Correct
error && setError(null);
shouldFetch && requestNextPage();

// ❌ Wrong
if (error) setError(null);
```

**Exception: guard clauses** (`return`, `throw`) always use `if`:

```ts
// ✅ Correct — guard clause keeps if
if (!video) return;
if (!rootElement) throw new Error('...');
```

**JSX note.** In JSX, the left operand must be a boolean. `{items.length && <List />}` renders a literal
`0` for an empty array, so write `{items.length > 0 && <List />}`.

---

## Array Existence Checks

**Use `array.length` to check if an array has items, not `array[0]`.**

```ts
// ✅ Correct
items.length && process(items[0]);

// ❌ Wrong — index access as a boolean
items[0] && process(items[0]);
```

Use `array.at(i)` when an index may be out of range: it is typed `T | undefined`, which `array[i]` is
not.

---

## Arrow Function Style

**Use expression bodies when the function body is only a return statement.** Enforced by
`arrow-body-style: ["error", "as-needed"]`.

```ts
// ✅ Correct — expression body
export const App = () => <MediaViewerPage />;

// ❌ Wrong — unnecessary block body
const App = () => {
  return <MediaViewerPage />;
};
```

Functions with multiple statements (hooks, handlers) keep block bodies. A handler that only performs a
side effect may use either `() => setX(v)` (allowed by `no-confusing-void-expression` with
`ignoreArrowShorthand`) or a block body.

---

## Styling (`ComponentName.style.ts`)

Style files export **MUI styled components**, not plain style object maps.

```ts
// ✅ Correct — styled component
export const ViewerRoot = styled('section')(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(2),
}));

// ❌ Wrong — sx object map
export const viewerStyles = {
  root: { display: 'flex' } satisfies SxProps<Theme>,
};
```

For dynamic styles based on props, use `shouldForwardProp` + typed props:

```ts
export const MediaImage = styled('img', {
  shouldForwardProp: (prop) => prop !== 'isVisible',
})<{ isVisible: boolean }>(({ isVisible }) => ({
  opacity: isVisible ? 1 : 0,
}));
```

Use `styled('section')`, `styled('img')` etc. when the rendered HTML element matters. Numbers used in
styles that carry meaning (aspect ratio, delays) come from the component's constants.

---

## Interfaces

**Never define interfaces inside component or hook files.**

Interfaces that belong to a single component or hook folder live in a dedicated `interfaces/` subfolder:

```
ComponentName/
└── interfaces/
    ├── ComponentNameProps.ts    # Props interface
    ├── OtherLocalInterface.ts   # Other local interface
    └── index.ts                 # Barrel: export * from './...'
```

Hook folders follow the same rule (`hooks/interfaces/`). Shared interfaces used across modules (e.g.
`Post`, `PostsFeedSource`) live in `src/interfaces/`.

---

## Constants

**Never define constants inline inside component files.** UI texts, sizes, delays and tuning values go
into constants.

Icon nodes (JSX) belong inside the constants file alongside the config they describe, for example
`NAVIGATION_BUTTON_CONFIG`. They are not built as an inline map inside the component.

Constants that belong to a single component live in a dedicated `constants/` subfolder:

```
ComponentName/
└── constants/
    ├── componentName.constants.ts
    ├── componentName.type.ts      # type aliases derived from the constants (optional)
    └── index.ts
```

Shared constants live in `src/constants/`.

---

## Barrel Files

Every folder that exports code must have an `index.ts` re-exporting its public API:

```ts
// Good
import { MediaViewer } from '@/components';

// Bad — deep import
import { MediaViewer } from '@/components/MediaViewer/MediaViewer';
```

A module's barrel exposes only its **public API**. For example, `MediaViewer/index.ts` exports
`MediaViewer` and `MediaViewerProps` only; its hooks and sub-components stay internal.

**Cycle exception.** A deep import inside a module is allowed when the barrel would create an import
cycle. Example: `AutoplayControls/utils/intervalScale.ts` imports `../constants/autoplayControls.constants`
because `constants/index.ts` itself imports from `utils/`.

---

## Logging

**This project:** use `console.log`, preferably through `logEvent(scope, message, ...details)` from
`@/utils`, which prefixes the scope: `[MediaViewer] Showing #3 (post-0003, video)`. Scopes are constants
(`MEDIA_VIEWER_LOG_SCOPE`, `MOCK_API_LOG_SCOPE`). `console.warn` / `console.error` are allowed for
operational problems. Any other `console.*` triggers the `no-console` warning.

Log state transitions that help explain timing bugs, such as requests, aborts, navigation, autoplay
decisions and media failures. Don't log on every render.

**N/A in this project:** the original's `useLogger` / `sendLog` / `AuthContext` logging service. When
porting code back, replace `logEvent` calls with `useLogger().log(...)` in hooks/components (services do
not log there).

---

## Memoization (no React Compiler)

There is **no React Compiler** (the original project doesn't use one either), so memoization is manual.
Use `useCallback` / `useMemo` **only where reference identity matters**:

- callbacks that are effect or hook dependencies, or that are passed to hooks that subscribe
  (`requestNextPage`, `advanceFrom`, `reportReady`)
- derived values that are effect dependencies
- stable module-level functions for TanStack `select` (better than `useCallback`)

Do **not** wrap plain JSX event handlers or cheap derived values:

```ts
// ✅ Correct — plain handler, nothing depends on its identity
const handleSliderChange = (_event: Event, position: number) => {
  onIntervalChange(positionToIntervalMs(position));
};

// ✅ Correct — identity feeds an effect elsewhere
const requestNextPage = useCallback(() => {
  void fetchNextPage({ cancelRefetch: false });
}, [fetchNextPage]);
```

**Latest-value refs instead of `useEffectEvent`.** React 19.0 has no `useEffectEvent`. When an effect or
listener needs the _latest_ props without re-subscribing, use `useLatestRef(value)` from `@/hooks`, and
read `ref.current` only inside effects, timers and listeners, never during render.

---

## ESLint Rules (Strict)

Flat config: `eslint.config.js`. It extends `js.configs.recommended`,
`tseslint.configs.strictTypeChecked` and `tseslint.configs.stylisticTypeChecked` (type-aware),
`react-refresh` (Vite), `@tanstack/eslint-plugin-query`, and `eslint-config-prettier` (last). `npm run
lint` uses `--max-warnings 0`.

| Rule                                                                                         | Level        | Purpose                                                         |
| -------------------------------------------------------------------------------------------- | ------------ | --------------------------------------------------------------- |
| `arrow-body-style: ["error", "as-needed"]`                                                   | error        | Expression bodies where possible                                |
| `no-restricted-syntax` (ExportDefaultDeclaration)                                            | error        | Ban default exports                                             |
| `@typescript-eslint/no-unused-vars`                                                          | error        | No dead variables                                               |
| `@typescript-eslint/no-empty-function`                                                       | error        | No empty functions                                              |
| `@typescript-eslint/no-explicit-any`                                                         | warn         | Avoid `any`                                                     |
| `@typescript-eslint/consistent-type-imports: ['error', { prefer: 'no-type-imports' }]`       | error        | Ban `import type`                                               |
| `@typescript-eslint/no-unused-expressions: ['error', { allowShortCircuit: true }]`           | error        | Allow `&&` side effects, ban standalone expressions             |
| `@typescript-eslint/no-confusing-void-expression: ['error', { ignoreArrowShorthand: true }]` | error        | Keep `() => setX(v)` handlers legal under `strictTypeChecked`   |
| `@typescript-eslint/restrict-template-expressions: ['error', { allowNumber: true }]`         | error        | Numbers in template strings are fine                            |
| `unused-imports/no-unused-imports`                                                           | error        | Clean imports                                                   |
| `react-hooks/rules-of-hooks`                                                                 | error        | Hooks rules                                                     |
| `react-hooks/exhaustive-deps`                                                                | warn         | Dependency arrays (effectively an error via `--max-warnings 0`) |
| `react-refresh/only-export-components`                                                       | warn         | Fast Refresh boundaries                                         |
| `@tanstack/query/*` (recommended)                                                            | error / warn | Query key / options hygiene                                     |
| `no-console` (allow `log`, `warn`, `error`)                                                  | warn         | Only the agreed console methods                                 |
| `prefer-const`, `eqeqeq`                                                                     | error        | Immutable bindings, strict equality                             |

Only the **classic** `react-hooks` rules are enabled. The compiler-oriented rules (`purity`,
`set-state-in-effect`, …) assume the React Compiler model and are off, as in the original project.

---

## Import Organization

Imports are organized into labeled sections with single-line comments. **All global sections come
first** (external packages, then `@/` groups), **then all `Local` sections**, each in the order
below. Any relative import (`./`, `../`) belongs to a `Local` section, even when it reaches into a
parent folder of the same module.

Only include sections that are actually used in the file.

### External imports (in this exact order)

| Group comment                                       | Package(s)                                                                        |
| --------------------------------------------------- | --------------------------------------------------------------------------------- |
| `// React`                                          | `react`, `react-dom/client`                                                       |
| `// React Router`                                   | `react-router-dom` (N/A in this project)                                          |
| `// React Leaflet`                                  | `react-leaflet` (N/A in this project)                                             |
| `// TanStack`                                       | `@tanstack/react-query`, `@tanstack/react-query-devtools`                         |
| `// MUI`                                            | `@mui/material` (including `styled`, `keyframes`, `ThemeProvider`, `createTheme`) |
| `// MUI Icons`                                      | `@mui/icons-material`                                                             |
| `// MUI CSS`                                        | `import CssBaseline from '@mui/material/CssBaseline'` (deep import exception)     |
| `// Leaflet` / `// Leaflet Draw` / `// Leaflet CSS` | (N/A in this project)                                                             |

### Internal imports (in this exact order)

First the global `@/` sections in this order, then the `Local` sections in the same order.

| Group comment                             | Example                                            |
| ----------------------------------------- | -------------------------------------------------- |
| `// Pages`                                | `import { MediaViewerPage } from '@/pages'`        |
| `// Router`                               | (N/A in this project)                              |
| `// Contexts` / `// Local Contexts`       | (none in this project)                             |
| `// Controllers` / `// Local Controllers` | (none in this project)                             |
| `// Hooks` / `// Local Hooks`             | `import { useLatestRef } from '@/hooks'`           |
| `// Utils` / `// Local Utils`             | `import { logEvent } from '@/utils'`               |
| `// Services` / `// Local Services`       | `import { postsFeedSource } from '@/services'`     |
| `// Components` / `// Local Components`   | `import { MediaViewer } from '@/components'`       |
| `// Interfaces` / `// Local Interfaces`   | `import { Post } from '@/interfaces'`              |
| `// Constants` / `// Local Constants`     | `import { MEDIA_TYPE } from '@/constants'`         |
| `// Theme`                                | `import { theme } from '@/theme'`                  |
| `// Styles` / `// Local Styles`           | `import { ViewerRoot } from './MediaViewer.style'` |

Several relative imports of the same kind share one section:

```ts
// Local Constants
import { MEDIA_LOAD_STATUS } from '../../../constants';
import { IMAGE_LOAD_TIMEOUT_MS } from '../constants';
```

### Example — full file

```tsx
// React
import { useEffect, useState } from 'react';

// MUI
import { Button, Typography, styled } from '@mui/material';

// MUI Icons
import { PlayArrow } from '@mui/icons-material';

// Hooks
import { useLatestRef } from '@/hooks';

// Utils
import { logEvent } from '@/utils';

// Interfaces
import { Post } from '@/interfaces';

// Constants
import { MEDIA_TYPE } from '@/constants';

// Local Hooks
import { useImageLoadStatus } from './hooks';

// Local Components
import { MediaErrorPlaceholder } from '../MediaErrorPlaceholder';

// Local Interfaces
import { ImageMediaProps } from './interfaces';

// Local Constants
import { IMAGE_LOAD_TIMEOUT_MS } from './constants';

// Local Styles
import { MediaImage } from './ImageMedia.style';
```

### MUI import rules

**`styled`, `keyframes`, `ThemeProvider` and `createTheme` come from `@mui/material`, not from
`@mui/material/styles` or `@emotion/*`.**

```ts
// ✅ Correct — merged into @mui/material
import { Box, keyframes, styled, ThemeProvider, createTheme } from '@mui/material';

// ❌ Wrong — separate styles import
import { styled } from '@mui/material/styles';
```

**`CssBaseline` is the only allowed deep import.** It lives under `// MUI CSS`:

```ts
// MUI CSS
import CssBaseline from '@mui/material/CssBaseline';
```

All other MUI imports use the unified barrel:

```ts
// ✅ Correct
import { Button, Slider } from '@mui/material';
import { ChevronLeft } from '@mui/icons-material';

// ❌ Wrong — deep path imports
import Button from '@mui/material/Button';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
```

---

## Constants Files with JSX

Constants files that contain JSX (e.g. icon nodes) must use the `.tsx` extension:

```
NavigationButton/
└── constants/
    ├── navigationButton.constants.tsx   # ← .tsx because it contains <Icon /> nodes
    └── index.ts
```

---

## TypeScript

- `strict: true` is enabled, plus `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`
  and `erasableSyntaxOnly` (no enums, no namespaces, no parameter properties).
- Path alias `@/*` → `src/*` via `paths` (no `baseUrl`, which is deprecated in TS 6). Vite resolves it
  natively with `resolve.tsconfigPaths: true`.
- Never use `import type` / `export type` (see Exports).
- Avoid `any`: use `unknown` and narrow with type guards.
- Use `satisfies` only for inline validation (not as a replacement for styled components).
- Derive union types from `as const` objects instead of enums:
  `type MediaType = (typeof MEDIA_TYPE)[keyof typeof MEDIA_TYPE]`.

---

## URL State Sync

**N/A in this project, by decision.** Nothing is stored in the URL: no post index, no autoplay
settings. The original project's rule ("all meaningful UI state in the URL via search params, one
`use<Feature>UrlSync` hook per feature") still applies there. If deep links are ever needed here, the
key must be a post id or cursor, never an index.

## Query Param Keys

**N/A in this project** (no URL params). In the original project, all search-param keys live in
`src/constants/queryParams.constants.ts` under `QUERY_PARAMS`, grouped by feature.

---

## Prettier

Prettier is configured with `printWidth: 100`, `singleQuote`, `trailingComma: all` and `semi`. It
formats automatically on save via VSCode. Run it manually with `npm run format`; CI-style check:
`npm run format:check`.

Config file: [`.prettierrc`](../.prettierrc)
VSCode settings: [`.vscode/settings.json`](../.vscode/settings.json)

---

## Package Version Policy

Packages are kept at the **latest stable version**, with two deliberate pins:

- `react` / `react-dom` / `@types/react*`: **`~19.0`**, to match the original project. This rules out
  19.2 APIs such as `useEffectEvent` and `<Activity>`.
- `typescript`: **`~6.0`**, because `typescript-eslint` 8.x supports TypeScript < 6.1.

Everything else is on the current major:

- `vite` 8
- `@vitejs/plugin-react` 6
- `@mui/material` / `@mui/icons-material` 9
- `@tanstack/react-query` 5
- `eslint` 10 (flat config) with `typescript-eslint` 8
- `prettier` 3

New libraries need a clear technical justification.
