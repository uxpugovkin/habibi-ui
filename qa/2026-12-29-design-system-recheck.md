# Design system QA: re-check after fixes

Re-check of the fixes for [2026-12-29-design-system.md](2026-12-29-design-system.md), done on
29 December 2026 against the uncommitted working tree (53 changed files). Colour contrast
(DS-06, DS-22) was left out on purpose and stays open.

## Status (29 December 2026, second fix pass)

The owner approved the fixes. Check, Prettier, package and build pass. In Chrome, all 40 pages
load with no console errors or warnings, every DS check from the first pass still passes, and
each RC item meets its "Done when".

| Item  | Status                                                                                                                                                                            |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RC-01 | Fixed: shown on hover and `:has(:focus-visible)`; catches the pointer only while hovered                                                                                          |
| RC-02 | Fixed per the updated Figma badge: fill `uncolorful-grey/surface` (themed). Readable in all 4 themes                                                                              |
| RC-03 | Fixed: the tab row scrolls sideways with no scrollbar drawn; `/ds/tabs` fits at 320px                                                                                             |
| RC-04 | Kept: Figma's avatar uses the themed variables `uncolorful-grey/border` and `/primary` (checked in Figma)                                                                         |
| RC-05 | Fixed: `aria-describedby` hint, `moveHint` prop (default "Use the up and down arrows to move it")                                                                                 |
| RC-06 | Fixed: warnings in `$effect` (once per key); Tooltip re-attaches with a MutationObserver and documents "wrap ONE thing"; TagInput live text (`markedLabel`); Safari `keyCode 229` |

## Read this first (for the agent that fixes these)

- Rule 7 still applies: every new item below except RC-05 is in `src/lib`. Ask the owner and wait
  for an explicit "yes" before you change it.
- Start with RC-01 and RC-02: both are regressions caused by the fixes themselves.

## How it was checked

| Check                          | Result                                                                      |
| ------------------------------ | --------------------------------------------------------------------------- |
| `npm run check` (svelte-check) | 0 errors, 0 warnings                                                        |
| `prettier --check src qa`      | All files pass (DS-20's formatting is fixed)                                |
| `npm run package` + publint    | OK                                                                          |
| `npm run build`                | OK                                                                          |
| Code review                    | Full diff of `src/lib` and `src/routes` read                                |
| Browser (headless Chrome)      | Every earlier finding re-run, plus new tests. No console errors or warnings |

## Status of the earlier issues

**Fixed** = checked in the browser. **Fixed (code)** = read in the code, not exercised in the
browser.

| Item  | Status                    | Evidence                                                                                                                      |
| ----- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| DS-01 | Fixed                     | 6 Tabs after the header all land on row-action buttons                                                                        |
| DS-02 | Fixed                     | Tab reaches the row (`<tr tabindex=0>`), Enter selects it                                                                     |
| DS-03 | Fixed                     | No Select is `required`; a form with an empty Select is valid                                                                 |
| DS-04 | Fixed (code)              | `String(value ?? '').length`                                                                                                  |
| DS-05 | Fixed                     | Opening #2 closes #1; focus moves into the list; ↓ / End move; Esc returns to the box; Tab out closes                         |
| DS-06 | **Open (left out)**       | Badge colour contrast. See also RC-02, which is a new problem                                                                 |
| DS-07 | Fixed (code)              | `aria-invalid` and `aria-describedby` on TextInput, Select, MultiSelect, TagInput; MultiSelect `aria-labelledby`              |
| DS-08 | Fixed                     | Chrome renders Arabic cells in IBM Plex Sans Arabic                                                                           |
| DS-09 | Fixed                     | `search-chip.css` deleted and removed from `styles.css`                                                                       |
| DS-10 | Resolved by documentation | `onclick` still replaces the toggle; the comment now says so and gives a tab-like example. Owner's call                       |
| DS-11 | Fixed, with a regression  | No native `title` inside Tooltip; `aria-describedby` set; Esc hides. **But see RC-01**                                        |
| DS-12 | Fixed                     | ↓ moves focus; checked rows are `menuitemcheckbox` with `aria-checked`; headings `role="presentation"`                        |
| DS-13 | Fixed                     | One Tab stop per row; → moves and selects in Tabs and Segmented; RTL-aware in code                                            |
| DS-14 | Fixed (code)              | `closeLabel`, `expandLabel` / `collapseLabel`, `removeLabel` (TagInput); "Selected" removed; EmptyState documented            |
| DS-15 | Fixed (code)              | `role="alert"` for errors; the comment explains the mounted-region pattern                                                    |
| DS-16 | Fixed                     | Sorted header has `aria-sort="ascending"`; row checkboxes are named "Select row" + first cell                                 |
| DS-17 | Fixed                     | `،` splits; "p, q, r" makes three tags; first Backspace marks, second removes, typing unmarks. Case still counts (documented) |
| DS-18 | Fixed                     | Esc throws the edit away; focus stays on the chip after Enter and Esc, on the button after ×                                  |
| DS-19 | Fixed (code)              | `preventDefault` on arrows, main button only, `aria-valuenow/min/max` props                                                   |
| DS-20 | Fixed                     | 19 grips take focus; ↑ moved "Status" above "Employee" and focus stayed on the grip                                           |
| DS-21 | Fixed, with a regression  | No hex left in components. **But see RC-02** (neutral badge) and RC-04 (avatar look)                                          |
| DS-22 | **Open (left out)**       | Token contrast                                                                                                                |
| DS-23 | Removed earlier           | Not a bug                                                                                                                     |
| DS-24 | Fixed (code)              | `share` clamped to 0…1, 0 when `min === max`                                                                                  |
| DS-25 | Fixed (code)              | Hidden empty option is rendered when `value` matches no option                                                                |
| DS-26 | Fixed (code)              | Loading link has no `href`; `role="link"` when inactive; console warning without `label`; spinner hidden from screen readers  |
| DS-27 | Fixed (code)              | Duplicate keys warn and fall back to index keys (Table, Tree); pinned column without number width warns                       |
| DS-28 | Fixed (code)              | `headingLevel` on TableToolbar                                                                                                |
| DS-29 | Fixed (code)              | `headingLevel` on EmptyState                                                                                                  |
| DS-30 | Fixed (code)              | Optional `href` per Sidebar item; person button says the name                                                                 |
| DS-31 | Mostly fixed              | README icon count and rule 3 updated; duplicate comment removed. Tabs / Sidebar are still under "Data Output" (optional)      |
| DS-32 | Fixed                     | `:dir(rtl)`; in an LTR box on an RTL page the bubble sits at 34% for value 30 (was 108%)                                      |
| DS-33 | Fixed                     | At 390px nothing sticks out of any notification                                                                               |
| DS-34 | Fixed, one page left      | No console warning; component pages have an `<h1>`; phone layout added. `/ds/tabs` still scrolls sideways, see RC-03          |

---

## New issues

### RC-01 · Tooltip bubble stays after a mouse click and swallows clicks (Medium, regression)

- **Where:** `src/lib/components/tooltip/tooltip.css:43-48`
- **Problem:** the bubble shows on `.hb-tooltip:focus-within`. Chrome and Firefox focus a button
  when it is clicked, so after a mouse click the bubble stays open after the pointer leaves, until
  you click somewhere else. That part is old. The fix for DS-11 added `pointer-events: auto` to the
  visible bubble, so this stuck bubble now **catches clicks** on whatever is under it (the 9px
  bridge too).
- **Repro (browser, confirmed):** on `/ds/tooltip`, put any button just above the first
  tooltip's trigger. Click the trigger, move the mouse away, click the button above: the click
  goes to the bubble, not the button. Control: press Esc first (bubble hidden) and the same click
  reaches the button.
- **Fix:** show the bubble for keyboard focus only: replace `.hb-tooltip:focus-within` with
  `.hb-tooltip:has(:focus-visible)`. Keep `pointer-events: auto` only for
  `.hb-tooltip:hover .hb-tooltip__bubble` (that is what WCAG 1.4.13 needs: the mouse can move
  onto it).
- **Done when:** after a mouse click on the trigger and moving away, the bubble hides and clicks
  above it work. Tab to the trigger still shows it. Hover then moving onto the bubble keeps it.

### RC-02 · Neutral badge is unreadable in dark themes (High, regression)

- **Where:** `src/lib/components/badge/badge.css:39-45`
- **Problem:** the DS-21 fix replaced the fixed dark text `#353230` with
  `var(--uncolorful-grey-primary)`. The background is still `--pure-0` (white in every theme).
  In `dark` and `olive-night`, `grey-primary` is light (`#dbd7d1`), so the digit is light grey on
  white, about 1.4:1. It is practically invisible: see the white badge on `/ds/badge` in the dark
  theme. The old comment said exactly this ("always dark: the badge stays white in dark themes
  too").
- **Not a contrast-tuning item:** this is a broken colour pair introduced by the fix, not one of
  the Figma token pairs from DS-22.
- **Fix:** either keep text and fill from the same family (for example fill
  `--uncolorful-grey-surface` and text `--uncolorful-grey-primary`, both themed), or keep the white
  fill with a dark text that does not change with the theme (`--pure-100`). Check the dark badge
  in Figma and ask the owner which.
- **Done when:** the neutral badge's digit is clearly readable in all 4 themes.

### RC-03 · Tabs overflow a narrow container (Low)

- **Where:** `src/lib/components/tabs/tabs.css:6-9, 24`
- **Problem:** `.hb-tabs` is a flex row of `white-space: nowrap` tabs that cannot wrap or scroll.
  At 390px, the tabs on `/ds/tabs` run 64px past their container (right edge 454px), and the page
  scrolls sideways. This is the last page from DS-34 that still does.
- **Fix:** `overflow-x: auto` on `.hb-tabs` (with `scrollbar-width: none` or the `hb-scroll`
  style), or `flex-wrap: wrap`. Ask the owner which look they want. Make sure the focused tab
  scrolls into view (the browser does this for a focused element in a scroll box).
- **Done when:** at 320px the tabs stay inside their container and every tab can be reached.

### RC-04 · Avatar placeholder changed look (Low, confirm with design)

- **Where:** `src/lib/components/avatar/avatar.css:15-18`
- **Problem:** the fix replaced the fixed light-grey gradient (the same in every theme) with
  `--uncolorful-grey-border` / `--uncolorful-grey-primary`, so the placeholder is now dark in the
  dark themes. It looks fine in the browser, but it is a visual change. The new comment says these
  are the Figma variables; the old comment said Figma keeps it the same in every theme. Both
  cannot be true.
- **Fix:** check the avatar in Figma's dark mode, then keep or revert.
- **Done when:** the owner has confirmed which one matches Figma.

### RC-05 · DragRow grip is a "button" that does nothing on Enter / Space (Low)

- **Where:** `src/lib/components/drag-row/DragRow.svelte:117-126`
- **Problem:** the movable grip has `role="button"`, so a screen reader says "Move Status,
  button". Pressing Enter or Space, the normal way to use a button, does nothing; only ↑ / ↓ work.
  `aria-keyshortcuts` is set, but many screen readers do not read it.
- **Fix:** add a short description with `aria-describedby` (for example "Use the up and down
  arrows to move", text as a prop for translation). Or make Enter / Space pick the row up and the
  arrows move it, the usual pattern for keyboard drag.
- **Done when:** a screen-reader user who lands on the grip is told how to move the row.

### RC-06 · Small code notes (Low)

- `table/Table.svelte:194-206` and `tree/Tree.svelte:100-110`: the duplicate-key warning is
  inside `$derived`, so it is logged again every time `rows` changes (for example on every
  sort). Log once per key, or move it to an `$effect`.
- `tooltip/Tooltip.svelte:56-61`: `aria-describedby` is attached once, when the Tooltip mounts.
  If the wrapped element appears later (inside an `{#if}`) or is replaced, it gets no description.
  Also, `setContext('hb-tooltip')` reaches every Button inside, not only the first, so all of them
  lose their native title while only the first gets the bubble as its description.
- `tag-input/TagInput.svelte:91-95`: the "marked" tag after the first Backspace is shown only by
  an outline, so screen-reader users are not told that the next Backspace will delete it. A
  visually hidden live text ("Press Backspace again to remove Go") would fix that.
- `tag-input/TagInput.svelte:89`: Safari sends the Enter that confirms an input-method word with
  `isComposing = false` (but `keyCode 229`). Also check `event.keyCode === 229` if Safari matters.
