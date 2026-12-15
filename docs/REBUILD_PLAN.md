# Orbit Rebuild Plan: Small Batches

A plan for rebuilding Orbit with 5 people. The work is broken into small slices that move one at a time, so everyone stays busy and problems show up early.

---

## 1. The idea

This plan is based on a classroom exercise called the **penny game**. Its lesson is **single-piece flow**: move work along in small pieces instead of one big pile.

| Big batches (old way)                  | Small batches (NEW plan)                            |
| -------------------------------------- | --------------------------------------------------- |
| Build everything, then test everything | Build, test and merge one small slice at a time     |
| Testing starts at the end              | Testing starts on day 2                             |
| Bugs show up late, all at once         | Bugs show up one at a time, while the code is fresh |
| One giant merge                        | Many small merges into `staging`                    |
| Nothing works until the end            | Something works every day                           |

**A slice** is the smallest change someone can see working in Chrome.

Every slice goes through the same steps:

**build → review → test in Chrome → merge into `staging`**

---

## 2. Team rules

| Rule                                                         | Why                                |
| ------------------------------------------------------------ | ---------------------------------- |
| Have only **one open PR at a time**                          | Stops piles of half-finished work  |
| **Review someone else's PR before starting new work**        | Review is usually the slowest step |
| Keep each PR under 400 changed lines                         | Small slices move faster           |
| Merge into `staging` at least once a day                     | Problems show up early             |
| Changes to `messages.ts` or `types.ts` need a quick team check-in | Everyone depends on these files    |
| A slice is only done when it works in Chrome                 | "It compiles" isn't done           |

### When a slice is done

| Check                                                        |
| ------------------------------------------------------------ |
| Works when the extension is loaded unpacked in Chrome        |
| `npm run build` and `npm run lint` pass                      |
| Works with the keyboard alone                                |
| Anything drawn on the page goes away when you switch tabs or close the panel |
| One person reviewed it                                       |

---

## 3. Who does what

| Person | Lane                                                         | Touches the web page?            |
| ------ | ------------------------------------------------------------ | -------------------------------- |
| 1      | **Scan**: run the scan, plus the loading, empty and error screens | Yes                              |
| 2      | **Results**: cards, filters, highlighting elements on the page | Yes                              |
| 3      | **Tools**: tab order, high contrast                          | Yes                              |
| 4      | **Colors + Checklist**                                       | No, so they're fully independent |
| 5      | **Shared pieces + first reviewer**: setup, styles, docs, cleanup | Yes                              |

---

## 4. The plan at a glance

| Phase           | Who                                             | Goal                                                         |
| --------------- | ----------------------------------------------- | ------------------------------------------------------------ |
| **0: Skeleton** | Everyone, led by Person 5                       | The panel opens, the tabs switch, and the panel and the page can talk |
| **1: Lanes**    | Each person in their own lane, at the same time | Every feature is built, slice by slice                       |
| **2: Wrap-up**  | Everyone                                        | Final check of everything together, docs, release zip        |

Phase 1 can't start until Phase 0 is merged.

---

## 5. Phase 0: Skeleton (everyone, about 1–2 days)

Build the thinnest version that works end to end, so everyone agrees how to pass the slices before splitting up.

| Slice | What                    | Files                                                        | Done when                                                    |
| ----- | ----------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| 0.1   | Project setup           | `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `eslint.config.js`, `.gitignore`, `index.html`, `src/main.tsx`, `src/index.css` | `npm run dev` shows "Orbit"                                  |
| 0.2   | The extension loads     | `public/manifest.json`, `public/background.js`, `public/saturn-16.png`, `public/saturn-48.png`, `public/saturn-128.png` | Load unpacked, click the icon, and the panel opens           |
| 0.3   | Panel shell             | `src/App.tsx`, `src/components/Header.tsx`, `src/components/Nav.tsx`, `src/components/Footer.tsx`, `src/types.ts` (the `Tab` type) | 4 empty tabs switch with the mouse and the arrow keys        |
| 0.4   | Panel and page can talk | `src/messages.ts` (a `PING` message), `src/lib/page.ts`, `src/content/index.ts` | A test button in the panel shows "Page answered"             |
| 0.5   | Cleanup system          | `src/content/cleanup.ts`, `CLEAR_ALL` in `messages.ts`       | Switching tabs or closing the panel calls every registered cleanup |

### Decisions to make in Phase 0

| Decision                                | Choice                                                       | Why                                                     |
| --------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| How the page script gets loaded         | **Only** on demand, through `lib/page.ts`. Remove `content_scripts` from the manifest. | The old build loaded it twice, so scans could run twice |
| Stop the page script from loading twice | Add a "loaded already" flag at the top of `content/index.ts` | A second safety net                                     |
| How features clear the page             | Each feature registers its own clear function in `content/cleanup.ts` | Nobody has to edit someone else's code                  |
| One file per page feature               | `content/scan.ts`, `highlight.ts`, `tabOrder.ts`, `highContrast.ts` | 3 people won't all be editing `content/index.ts`        |
| Blocked pages                           | Every button that touches the page checks `isBlockedPage()` first | The old Tools tab broke on `chrome://` pages            |

---

## 6. Phase 1: Lanes (everyone at the same time)

### Lane 1: Scan (Person 1)

| Slice | What                                                      | Files                                                        | Done when                                                    | Needs    |
| ----- | --------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ | -------- |
| 1.1   | Run axe and show how many issues it found                 | `content/scan.ts`, `RUN_SCAN` in `messages.ts`, `features/scanner/Scanner.tsx` | Clicking "Run Scan" shows "12 issues"                        | 0.4      |
| 1.2   | Start screen and error messages                           | `features/scanner/PreScan.tsx`, `assets/icons/radar-scanner.svg` | A `chrome://` page shows a friendly error                    | 1.1      |
| 1.3   | Loading screen                                            | `features/scanner/Loader.tsx`                                | A spinner shows while scanning, and screen readers announce it | 1.1      |
| 1.4   | "No issues" screen                                        | `features/scanner/NoIssue.tsx`, `assets/logos/saturn.svg`    | A clean page shows the "No issues" screen                    | 1.1      |
| 1.5   | Drop minor issues and send the real results on to Results | `Scanner.tsx`, `AxeResult` in `types.ts`                     | Lane 2 swaps its fake data for real results                  | 1.1, 2.1 |
| 1.6   | Re-scan button                                            | `Scanner.tsx`, `features/scanner/Results.tsx` (button only)  | Re-scan clears old results and runs again                    | 1.5      |

### Lane 2: Results (Person 2)

Start with **fake data**: a saved copy of real axe results. Switch to real data after slice 1.5.

| Slice | What                                | Files                                                        | Done when                                                    | Needs    |
| ----- | ----------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ | -------- |
| 2.1   | Fake results + plain list           | `features/scanner/fixtures/sampleResults.json`, `features/scanner/Results.tsx` | The list shows rule names from the fake data                 | 0.3      |
| 2.2   | Cards open and close, one at a time | `features/scanner/ResultCard.tsx`, `assets/icons/chevrons-up.svg`, `assets/icons/chevrons-down.svg` | Opening one card closes the others                           | 2.1      |
| 2.3   | Card details                        | `ResultCard.tsx` (help text, docs link, selector, HTML formatted with `js-beautify`) | All details show and the link opens                          | 2.2      |
| 2.4   | Step through elements               | `ResultCard.tsx`, `assets/icons/arrow-left.svg`, `assets/icons/arrow-right.svg` | "Element 2 of 5" updates and screen readers announce it      | 2.3      |
| 2.5   | Highlight the element on the page   | `content/highlight.ts`, `HIGHLIGHT_ELEMENT` in `messages.ts` | The element gets an outline and scrolls into view, and the outline is cleared through `cleanup.ts` | 0.5, 2.4 |
| 2.6   | Page-level tint                     | `content/highlight.ts`                                       | Issues on `html` tint the whole page                         | 2.5      |
| 2.7   | Impact filters with counts          | `Results.tsx`, `FilterTab` in `types.ts`                     | All / Critical / Serious / Moderate filter the list and show the right counts | 2.1      |
| 2.8   | Fix the wording                     | `Results.tsx`, `ResultCard.tsx`                              | Says "N issues" (not "elements") and "1 element" / "3 elements" | 2.7      |

### Lane 3: Tools (Person 3)

| Slice | What                          | Files                                                        | Done when                                                    | Needs    |
| ----- | ----------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ | -------- |
| 3.1   | Find and count keyboard stops | `content/tabOrder.ts`, `RUN_TAB_ORDER` in `messages.ts`, `features/tools/Tools.tsx` | The panel shows "14 keyboard stops found"                    | 0.4      |
| 3.2   | Draw outlines and numbers     | `content/tabOrder.ts`                                        | Each stop is outlined and numbered in Tab order              | 3.1      |
| 3.3   | Clear button                  | `CLEAR_TAB_ORDER` in `messages.ts`, `Tools.tsx`, register in `cleanup.ts` | Clear, switching tabs and closing the panel all remove the numbers | 0.5, 3.2 |
| 3.4   | High contrast on and off      | `content/highContrast.ts`, `SET_HIGH_CONTRAST` in `messages.ts`, `Tools.tsx`, register in `cleanup.ts` | The toggle turns the style on and off, and closing the panel removes it | 0.5      |
| 3.5   | Handle blocked pages          | `Tools.tsx`                                                  | On a `chrome://` page, Tools shows an error instead of failing silently | 3.1      |

### Lane 4: Colors + Checklist (Person 4)

| Slice | What                                   | Files                                                        | Done when                                                    | Needs |
| ----- | -------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ | ----- |
| 4.1   | Contrast math and ratio                | `features/colors/Contrast.ts`, `features/colors/Colors.tsx`  | Two hex colors show the right ratio (black on white = 21:1)  | 0.3   |
| 4.2   | Pass/fail badges                       | `Colors.tsx`                                                 | AA and AAA badges for normal and large text are correct      | 4.1   |
| 4.3   | Live preview                           | `Colors.tsx`                                                 | Sample text shows in the chosen colors                       | 4.1   |
| 4.4   | Eyedropper                             | `Colors.tsx` (uses `lucide-react`)                           | Picking a color from the screen fills in the input           | 4.1   |
| 4.5   | Checklist data + plain list            | `features/checklist/checklistData.ts`, `features/checklist/Checklist.tsx` | All 43 items in 8 categories show                            | 0.3   |
| 4.6   | Tick boxes that are saved              | `Checklist.tsx`                                              | Ticks are still there after closing and reopening the panel  | 4.5   |
| 4.7   | Collapsible categories with counts     | `Checklist.tsx`, `assets/icons/external-link.svg`            | Each category shows "2 / 5" and opens and closes             | 4.6   |
| 4.8   | Progress bar, reset and license credit | `Checklist.tsx`                                              | The bar fills, reset clears everything, and the A11y Project credit shows | 4.7   |

### Lane 5: Shared pieces + review (Person 5)

Person 5's first job is **reviewing**. Build slices only when there's nothing waiting for review.

| Slice | What                    | Files                                                        | Done when                                                    | Needs   |
| ----- | ----------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ | ------- |
| 5.1   | Final theme             | `src/index.css` (colors, `@fontsource` fonts, focus styles, reduced motion) | All tabs use the theme, and focus rings show                 | 0.3     |
| 5.2   | Final header and footer | `Header.tsx`, `Footer.tsx`, `assets/logos/orbit-logo-white.svg`, `assets/icons/info.svg`, `assets/icons/internet.svg` | The footer shows the version from the manifest (no more "v1.0" vs "0.1.5") | 0.3     |
| 5.3   | Clean up packages       | `package.json`, `package-lock.json`                          | Only packages that are used are installed (see section 9)    | Phase 0 |
| 5.4   | Docs                    | `README.md`, `index.md` (privacy), `docs/DECISIONS.md`       | The docs match what was built                                | Ongoing |
| 5.5   | Release setup           | `.gitignore` (add `dist.zip`)                                | The zip is built on demand and never committed               | 5.3     |

---

## 7. Phase 2: Wrap-up (everyone)

| Slice | What                                      | Who      | Done when                                                    |
| ----- | ----------------------------------------- | -------- | ------------------------------------------------------------ |
| 7.1   | Remove the `PING` test message and button | Person 5 | Nothing test-only is left in the UI                          |
| 7.2   | Test everything together                  | Everyone | Every tab works on 3 real sites, keyboard-only and with a screen reader |
| 7.3   | Cleanup test                              | Person 3 | Turn on every page drawing, then switch tabs and close the panel. The page is clean every time. |
| 7.4   | Build the release zip                     | Person 5 | `npm run build`, then zip `dist/` and load the zip in a fresh Chrome profile |

---

## 8. All files in the rebuilt project

### Root

| File                   | Purpose                        | Slice    |
| ---------------------- | ------------------------------ | -------- |
| `package.json`         | Scripts and packages           | 0.1, 5.3 |
| `package-lock.json`    | Locked package versions        | 0.1      |
| `vite.config.ts`       | Builds the panel               | 0.1      |
| `tsconfig.json`        | TypeScript setup               | 0.1      |
| `tsconfig.app.json`    | TypeScript for `src/`          | 0.1      |
| `tsconfig.node.json`   | TypeScript for the Vite config | 0.1      |
| `eslint.config.js`     | Lint rules                     | 0.1      |
| `.gitignore`           | Files git ignores              | 0.1, 5.5 |
| `index.html`           | Side panel page                | 0.1      |
| `README.md`            | Project overview               | 5.4      |
| `index.md`             | Privacy policy                 | 5.4      |
| `docs/DECISIONS.md`    | Decision log                   | 5.4      |
| `docs/REBUILD_PLAN.md` | This plan                      | —        |

### Chrome extension (`public/`)

| File                                               | Purpose                                               | Slice |
| -------------------------------------------------- | ----------------------------------------------------- | ----- |
| `manifest.json`                                    | Permissions, side panel, icons (no `content_scripts`) | 0.2   |
| `background.js`                                    | Opens the panel when the icon is clicked              | 0.2   |
| `saturn-16.png`, `saturn-48.png`, `saturn-128.png` | Extension icons                                       | 0.2   |

### Shared code (`src/`)

| File                    | Purpose                                                      | Slice               |
| ----------------------- | ------------------------------------------------------------ | ------------------- |
| `main.tsx`              | Starts React                                                 | 0.1                 |
| `App.tsx`               | Tab switching and layout                                     | 0.3                 |
| `index.css`             | Theme, fonts, focus styles                                   | 0.1, 5.1            |
| `types.ts`              | `Tab`, `FilterTab`, `AxeResult`, `AxeResults`                | 0.3, 1.5, 2.7       |
| `messages.ts`           | Every message between the panel and the page                 | 0.4, plus each lane |
| `lib/page.ts`           | Finds the tab, checks for blocked pages, loads the page script, sends messages | 0.4                 |
| `components/Header.tsx` | Logo bar                                                     | 0.3, 5.2            |
| `components/Nav.tsx`    | Keyboard-friendly tab bar                                    | 0.3                 |
| `components/Footer.tsx` | Version and links                                            | 0.3, 5.2            |

### Code that runs inside the page (`src/content/`)

| File              | Purpose                                                      | Owner    | Slice    |
| ----------------- | ------------------------------------------------------------ | -------- | -------- |
| `index.ts`        | Receives messages and passes each one to the right file      | Person 5 | 0.4      |
| `cleanup.ts`      | Holds the clear functions and calls them all on `CLEAR_ALL` or when the panel closes | Person 5 | 0.5      |
| `scan.ts`         | Runs axe-core                                                | Person 1 | 1.1      |
| `highlight.ts`    | Element outline and page tint                                | Person 2 | 2.5, 2.6 |
| `tabOrder.ts`     | Tab-order outlines and numbers                               | Person 3 | 3.1–3.3  |
| `highContrast.ts` | High-contrast style                                          | Person 3 | 3.4      |

### Features (`src/features/`)

| File                                  | Purpose                                      | Owner    | Slice         |
| ------------------------------------- | -------------------------------------------- | -------- | ------------- |
| `scanner/Scanner.tsx`                 | Runs the scan and picks which screen to show | Person 1 | 1.1, 1.5, 1.6 |
| `scanner/PreScan.tsx`                 | Start screen and errors                      | Person 1 | 1.2           |
| `scanner/Loader.tsx`                  | Loading spinner                              | Person 1 | 1.3           |
| `scanner/NoIssue.tsx`                 | "No issues" screen                           | Person 1 | 1.4           |
| `scanner/Results.tsx`                 | Results list and filters                     | Person 2 | 2.1, 2.7, 2.8 |
| `scanner/ResultCard.tsx`              | One result with details                      | Person 2 | 2.2–2.4, 2.8  |
| `scanner/fixtures/sampleResults.json` | Fake results for building and testing        | Person 2 | 2.1           |
| `tools/Tools.tsx`                     | Tab order and high-contrast buttons          | Person 3 | 3.1, 3.3–3.5  |
| `colors/Colors.tsx`                   | Contrast checker screen                      | Person 4 | 4.1–4.4       |
| `colors/Contrast.ts`                  | Contrast math                                | Person 4 | 4.1           |
| `checklist/Checklist.tsx`             | Checklist screen                             | Person 4 | 4.5–4.8       |
| `checklist/checklistData.ts`          | 43 items in 8 categories                     | Person 4 | 4.5           |

### Images (`src/assets/`)

| File                                               | Used in                           | Slice    |
| -------------------------------------------------- | --------------------------------- | -------- |
| `icons/arrow-left.svg`, `icons/arrow-right.svg`    | `ResultCard.tsx`                  | 2.4      |
| `icons/chevrons-up.svg`, `icons/chevrons-down.svg` | `ResultCard.tsx`, `Checklist.tsx` | 2.2, 4.7 |
| `icons/external-link.svg`                          | `Checklist.tsx`                   | 4.7      |
| `icons/info.svg`, `icons/internet.svg`             | `Footer.tsx`                      | 5.2      |
| `icons/radar-scanner.svg`                          | `PreScan.tsx`                     | 1.2      |
| `logos/orbit-logo-white.svg`                       | `Header.tsx`                      | 5.2      |
| `logos/saturn.svg`                                 | `NoIssue.tsx`                     | 1.4      |

#### **Total: 54 files**

---

## 9. Messages (`messages.ts`)

| Message                     | Sent by                       | Handled in                | Slice |
| --------------------------- | ----------------------------- | ------------------------- | ----- |
| `PING` (removed at the end) | Test button                   | `content/index.ts`        | 0.4   |
| `CLEAR_ALL`                 | `App.tsx` when switching tabs | `content/cleanup.ts`      | 0.5   |
| `RUN_SCAN`                  | `Scanner.tsx`                 | `content/scan.ts`         | 1.1   |
| `HIGHLIGHT_ELEMENT`         | `ResultCard.tsx`              | `content/highlight.ts`    | 2.5   |
| `RUN_TAB_ORDER`             | `Tools.tsx`                   | `content/tabOrder.ts`     | 3.1   |
| `CLEAR_TAB_ORDER`           | `Tools.tsx`                   | `content/tabOrder.ts`     | 3.3   |
| `SET_HIGH_CONTRAST`         | `Tools.tsx`                   | `content/highContrast.ts` | 3.4   |

---

## 10. Packages

### Keep

| Package                                                      | Used for                        |
| ------------------------------------------------------------ | ------------------------------- |
| `react`, `react-dom`                                         | The panel UI                    |
| `axe-core`                                                   | The scan                        |
| `js-beautify`                                                | Formatting HTML on result cards |
| `lucide-react`                                               | Eyedropper icon                 |
| `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css`         | Styles                          |
| `@fontsource/atkinson-hyperlegible`, `@fontsource-variable/dm-sans`, `@fontsource/fira-code` | Fonts                           |
| `vite`, `@vitejs/plugin-react`, `esbuild`, `typescript`      | Building                        |
| `eslint` + plugins, `typescript-eslint`, `globals`           | Linting                         |
| `@types/chrome`, `@types/js-beautify`, `@types/node`, `@types/react`, `@types/react-dom` | Types                           |

### Don't install

| Package                                              | Why                             |
| ---------------------------------------------------- | ------------------------------- |
| `class-variance-authority`, `clsx`, `tailwind-merge` | Never used                      |
| `@fontsource-variable/geist`, `@fontsource/dm-sans`  | Never used                      |
| `vite-plugin-svgr`                                   | Never used                      |
| `@types/axe-core`                                    | axe-core includes its own types |

---

## 11. Left out on purpose

These were in the old project and don't come back:

| File                                          | Why                                                 |
| --------------------------------------------- | --------------------------------------------------- |
| `src/background.js`                           | Outdated copy of `public/background.js`             |
| `src/App.css`                                 | Empty                                               |
| `src/assets/fonts/*` (6 files)                | The fonts come from `@fontsource` packages instead  |
| `src/assets/icons/re-scan.svg`, `spinner.svg` | Never used                                          |
| `dist.zip`                                    | Build output. Make it when needed, never commit it. |

---

## 12. Where the lanes meet

| Meeting point                      | Who                 | How to avoid waiting                                         |
| ---------------------------------- | ------------------- | ------------------------------------------------------------ |
| Scan results → Results list        | Person 1 → Person 2 | Person 2 uses fake data until slice 1.5 is merged            |
| The `AxeResult` type in `types.ts` | Persons 1 and 2     | Agree on it on day 1 of Phase 1                              |
| New messages in `messages.ts`      | Persons 1, 2 and 3  | Each person adds only their own message, then does a quick check-in |
| `content/cleanup.ts`               | Persons 2 and 3     | Built in Phase 0, so features just register their clear function |
| `content/index.ts`                 | Persons 1, 2 and 3  | Each person adds one line to pass their message to their own file |
