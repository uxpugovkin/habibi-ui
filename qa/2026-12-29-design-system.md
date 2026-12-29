# Design system QA: issues to fix

QA review of `src/lib` (tokens + 31 components), 29 December 2026: code review first, then a
browser pass. New items from the browser pass are DS-32 to DS-34.

## Status (29 December 2026, fix pass)

The owner approved the `src/lib` fixes (rule 7). After the fixes, `npm run check`, Prettier,
`npm run package` and `npm run build` pass. A Chrome pass loaded all 40 pages (docs, guides,
the three prototypes) with no errors or warnings, and checked each fix with the keyboard.

| Item                         | Status                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| DS-01 to DS-05               | Fixed                                                                                                                                |
| DS-06, DS-22                 | Not done: contrast is out of scope for this pass (owner)                                                                             |
| DS-07                        | Fixed. MultiSelect gets no `aria-invalid` (a button does not support it); its error is read through describedby                      |
| DS-08, DS-09                 | Fixed (DS-09: `search-chip.css` deleted)                                                                                             |
| DS-10                        | Comment only: rego-playground uses `onclick` to replace the toggle (chips as tabs), so that is now documented                        |
| DS-11 to DS-20               | Fixed. DS-12: list flipping and clipping near the screen edge not done. DS-17 case 6: still case-sensitive                           |
| DS-21                        | Fixed with the Figma variables. **Open:** the neutral badge (pure/0 fill + grey/primary text) is faint in dark themes; same in Figma |
| DS-24 to DS-30, DS-32, DS-33 | Fixed. DS-25 did not happen in Svelte 5 (it blanks the select); made explicit anyway                                                 |
| DS-31                        | Fixed, except the "Navigation" group in the docs menu (the menu follows the Figma groups)                                            |
| DS-34                        | Fixed. **Open:** `/ds/tabs` still scrolls sideways at 390px: the Tabs row itself (454px) does not wrap or scroll                     |

## Read this first (for the agent that fixes these)

- **Rule 7 applies to almost every item.** Nearly all fixes touch `src/lib`. Before you edit
  anything there, tell the owner which item you will fix, what changes and why, and wait for an
  explicit "yes". One "yes" covers only the items it names.
- Items marked **Needs design decision** change how something looks. They must be agreed in Figma
  first (rule 1: tokens are the Figma variables, 1:1). Do not just pick new colours.
- Keep the house style: plain JS, plain CSS, tokens only, a comment at the top of each file,
  "readable beats clever". Update the usage comment at the top of a component when its props or
  behaviour change.
- After each fix, run `npm run check`, `npx prettier --check src`, `npm run package` and
  `npm run build`, and check the change on its docs page (`npm run dev` → `/ds/<component>`),
  in LTR and RTL.

## What was checked

| Check                          | Result                                                                                                               |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `npm run check` (svelte-check) | 0 errors, 0 warnings                                                                                                 |
| `npm run package` + publint    | OK                                                                                                                   |
| `npm run build`                | OK                                                                                                                   |
| `prettier --check src/lib`     | 1 file fails: `drag-row/DragRow.svelte` (DS-20)                                                                      |
| Code review of every lib file  | Issues below                                                                                                         |
| WCAG contrast of token pairs   | Script over all 4 themes (DS-06, DS-22)                                                                              |
| In-browser testing             | Done: headless Chrome via Playwright, every `/ds` page, LTR and RTL, light and dark, 1280px and 390px. Results below |

### Browser test results

Each docs page loaded with status 200 and no runtime errors. Every page logs one SvelteKit
warning (`$app/environment` is deprecated; see DS-34).

| Item  | Result in the browser                                                                                                                                                                  |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DS-01 | **Confirmed.** On `/ds/tables`, Tab goes from the last header straight to the next table's toolbar, skipping all 12 action buttons                                                     |
| DS-02 | **Confirmed.** On `/ds/table` (clickable rows), Tab never reaches `<tbody>`: 4 stops in the header, then out of the table                                                              |
| DS-03 | **Confirmed.** `checkValidity()` on a form holding the first Select returns `false` (submit blocked)                                                                                   |
| DS-04 | Not tested in the browser (needs a `null` value; no demo has one). The code path is certain                                                                                            |
| DS-05 | **Confirmed.** Open MultiSelect #1, then #2: both lists stay open. Tab 13 times past the list: still open. Arrow keys do nothing; Escape closes but leaves focus elsewhere on the page |
| DS-06 | **Confirmed.** See the dark theme on `/ds/badge`: white digits on pastel badges are barely visible                                                                                     |
| DS-07 | Confirmed by DOM: no `aria-invalid` / `aria-describedby` on any field                                                                                                                  |
| DS-08 | **Confirmed.** Chrome reports Arabic table cells rendered in **Geeza Pro** (macOS system font). Only IBM Plex Sans 400/500/600 load                                                    |
| DS-10 | Default use works (`aria-pressed` toggles). The `onclick` override was not tested (no demo passes `onclick`)                                                                           |
| DS-11 | **Confirmed.** 2 of 3 tooltip demos also carry a native `title="Download"`. No `aria-describedby`. Escape does not hide the bubble                                                     |
| DS-12 | **Confirmed.** ArrowDown in `/ds/menu` does not move focus. The checked item is `role="menuitem"` with no `aria-checked`                                                               |
| DS-13 | **Confirmed.** ArrowRight does nothing in Tabs or Segmented; each tab is its own Tab stop                                                                                              |
| DS-16 | **Confirmed.** Sortable headers have no `aria-sort`, also on the sorted one                                                                                                            |
| DS-17 | **Confirmed:** Arabic comma `،` is not a separator ("عربي،فارسي" becomes one tag). Also see the new points in DS-17                                                                    |
| DS-18 | **Confirmed, and worse than written:** Escape _applies_ the edit (see DS-18). Focus drops to `<body>` after Enter, ×, and FilterChip ×                                                 |
| DS-19 | Arrow keys move the splitter by 16px. Page scroll on arrows was **not reproduced** on the docs page (nothing there scrolls). Keep the `preventDefault` fix as a precaution             |
| DS-20 | **Confirmed.** None of the 6 grips on `/ds/dragrow` can get focus                                                                                                                      |
| DS-23 | **Not reproduced: removed.** The hidden input sits on its own row (absolute with no offsets keeps its place), so nothing jumps                                                         |
| DS-25 | Not tested: every Select demo has a placeholder                                                                                                                                        |

Items not in this table were not specifically exercised in the browser.

Severity: **High** = broken behaviour, data loss, or a blocker for keyboard / screen-reader users.
**Medium** = wrong or inconsistent behaviour with a workaround. **Low** = polish, docs, edge cases.

---

## High

### DS-01 · Table row actions cannot be reached with the keyboard

- **Where:** `src/lib/components/table/table.css:347-359`
- **Problem:** `.hb-table__actions` is `visibility: hidden` until `tr:hover` or `tr:focus-within`.
  Elements with `visibility: hidden` cannot get focus, so Tab skips the action buttons. The
  `focus-within` rule only helps when something else in the row (the row checkbox) is focused
  first. Tables without `selectable` have no way to reach the actions.
- **Repro:** `/ds/table`, a table with `actions` and no `selectable`. Press Tab through the table.
  The action buttons never get focus.
- **Fix:** hide with `opacity: 0` (still focusable) instead of `visibility: hidden`, as DragRow
  already does (`drag-row.css:75`). Keep the `focus-within` rule.
- **Done when:** Tab reaches every row's action buttons, and they show while focused.

### DS-02 · Clickable table rows do not work with the keyboard

- **Where:** `src/lib/components/table/Table.svelte:334-337`
- **Problem:** `onrowclick` is only on `<tr onclick>`. The row cannot get focus and has no key
  handler, so keyboard users cannot open a row.
- **Fix:** when `onrowclick` is set, give the row `tabindex="0"` and call `onrowclick` on Enter
  (and Space), ignoring keys that come from buttons inside the row. Add a visible focus style for
  the row. Another option is a real button or link in the first cell; agree which with the owner.
- **Done when:** with `onrowclick`, Tab reaches each row and Enter opens it.

### DS-03 · Every `Select` is `required`, so it blocks form submit

- **Where:** `src/lib/components/select/Select.svelte:75`
- **Problem:** `required` is always set, only so that CSS can grey the placeholder with
  `:invalid`. Inside a `<form>`, an optional Select with nothing chosen stops the submit with the
  browser's "Please select an item" bubble.
- **Fix:** remove the forced `required`. Grey the placeholder another way, for example a class
  `hb-field--empty` (TextInput already uses one) and a rule on it in `field.css:73` and `:123`.
  Let the page pass `required` through `...rest` when it really is required.
- **Done when:** a Select with nothing chosen does not block a form submit unless the page sets
  `required`. The placeholder still looks grey in both sizes.

### DS-04 · `TextInput` crashes or shows "undefined / 80" with a counter

- **Where:** `src/lib/components/text-input/TextInput.svelte:53`
- **Problem:** `counter` uses `value.length`. Line 49 shows `value` can be `null`. With `null` and
  `maxlength`, it throws a TypeError. With `type="number"`, `bind:value` gives a number, and the
  counter shows "undefined / 80".
- **Fix:** `String(value ?? '').length`.
- **Done when:** `<TextInput maxlength={10} value={null} />` and `type="number"` both render
  "0 / 10" without errors.

### DS-05 · `MultiSelect`: several lists can be open at once, and it swallows page clicks

- **Where:** `src/lib/components/multi-select/MultiSelect.svelte:106-111, 135`
- **Problem:** the list closes on a click on `window`, but the root `<div>` calls
  `stopPropagation()` on every click inside it. With two MultiSelects on a page, opening the
  second does not close the first. Any click-outside handler of the page (other popovers, the
  Table's select-all menu) also never sees clicks inside a MultiSelect.
- **Fix:** do not stop the click. In the window handler, close only if the click target is outside
  this component (`root.contains(event.target)`). Also close when focus leaves the component
  (`focusout` with `relatedTarget` outside).
- **Done when:** opening one MultiSelect closes any other open one, and Tab away from an open list
  closes it.

### DS-06 · Badge numbers are unreadable in dark themes and on most accent colours

- **Where:** `src/lib/components/badge/badge.css:15`
- **Problem:** the badge text is always `--pure-0` (white). In `dark` and `olive-night` the `-50`
  colours are light pastels, so white text is about 2:1 (WCAG asks 4.5:1 for text). Accents 2–6
  fail in every theme (1.5–2.6:1). Warning and success also fail in light.

  | Theme       | error | warning | success | progress | accent-3 |
  | ----------- | ----- | ------- | ------- | -------- | -------- |
  | light       | 4.9   | 3.6     | 3.4     | 6.7      | 1.5      |
  | dark        | 2.2   | 2.2     | 2.0     | 2.1      | 1.5      |
  | olive       | 4.9   | 3.5     | 6.7     | 6.7      | 1.7      |
  | olive-night | 2.2   | 2.2     | 2.0     | 2.1      | 1.5      |

- **Needs design decision:** which text colour each badge colour gets per theme (likely
  `--uncolorful-grey-extra` / dark text on light fills). Check Figma's dark-mode badge.
- **Done when:** every badge colour has at least 4.5:1 text contrast in all 4 themes.

### DS-07 · Field errors and hints are not linked to the input

- **Where:** `text-input/TextInput.svelte:72,75,81-86`, `select/Select.svelte:71-83,107-109`,
  `multi-select/MultiSelect.svelte:140-146,188-193`, `tag-input/TagInput.svelte:82-95`
- **Problem:** the error is shown only by colour and a text under the box. The control gets no
  `aria-invalid` and no `aria-describedby`, so a screen reader does not say "invalid" or read the
  error or hint. In MultiSelect the visible label is a `<span>` not tied to the button, so the
  button's name is its tags or the placeholder, not the label.
- **Fix:** give the tips span an id (`$props.id()` in Svelte 5), set
  `aria-describedby` to it, and `aria-invalid="true"` when `error` is set. In MultiSelect, add
  `aria-labelledby` pointing at the label.
- **Done when:** with VoiceOver, focusing each field reads its label, "invalid" (when in error),
  and the error or hint text.

### DS-08 · The Arabic font is named but never loaded

- **Where:** `src/lib/tokens/typography.css:26`, `src/lib/tokens/index.css:15-18`, `package.json`
- **Problem:** `--fonts` lists `'IBM Plex Sans Arabic'`, but only `@fontsource/ibm-plex-sans` and
  `ibm-plex-mono` are installed and imported. Arabic text (the docs have an Arabic switch and the
  system supports RTL) falls back to the system font, unless the computer happens to have Plex
  Arabic installed.
- **Fix:** add `@fontsource/ibm-plex-sans-arabic` (400, 500, 600) to `dependencies` and import it
  in `tokens/index.css`. This adds a dependency: say so when you ask.
- **Done when:** with the "Arabic examples" switch on, the DevTools "Rendered fonts" panel shows
  IBM Plex Sans Arabic.

---

## Medium

### DS-09 · SearchChip has two conflicting style files

- **Where:** `src/lib/components/search-chip/search-chip.css` (whole file),
  `src/lib/components/chip/chip.css:173-188`, `src/lib/styles.css:34-35`
- **Problem:** `SearchChip.svelte` imports only `chip.css` (open box = 220px, the box is the
  TextInput field). `search-chip.css` describes an older design (180px, its own box with a 2px
  blue inset line, styles a bare `input`). Svelte products never load it, but `styles.css` loads
  both, `search-chip.css` last. So non-Svelte products get a 180px box drawn twice (outer chip
  box + inner field box).
- **Fix:** delete `search-chip.css` and its line in `styles.css`, or move the real SearchChip rules
  from `chip.css` into it and import it from `SearchChip.svelte` (matches rule 3). Ask which.
- **Done when:** only one file styles `.hb-search-chip`, and the open search in `styles.css`
  matches the Svelte one.

### DS-10 · `Chip`: passing `onclick` turns off the toggle

- **Where:** `src/lib/components/chip/Chip.svelte:41-42`
- **Problem:** `{...rest}` comes after `onclick={() => (active = !active)}`. The comment at the top
  says `onclick` may be passed, but a passed `onclick` replaces the toggle, so
  `bind:active` + `onclick` stops toggling.
- **Fix:** take `onclick` out of the props, toggle, then call it: `onclick?.(event)`.
- **Done when:** `<Chip bind:active onclick={log}>` both toggles and calls `log`.

### DS-11 · Tooltip: double hint, not read by screen readers, cannot be dismissed

- **Where:** `src/lib/components/tooltip/Tooltip.svelte:42-47`, `tooltip.css:36-46`,
  `src/lib/components/button/Button.svelte:84,97`
- **Problem:**
  1. `Button` always sets `title={label}`. The documented use
     `<Tooltip text="Download as JSON"><Button icon="download" label="Download" /></Tooltip>`
     shows the browser's native tooltip "Download" on top of the custom bubble.
  2. The bubble has `role="tooltip"` but nothing points at it (`aria-describedby`), so it is not
     announced on focus. Screen-reader virtual cursors read it as page text instead.
  3. No Escape to hide it, and the pointer cannot move onto it (WCAG 1.4.13).
- **Fix:** give the bubble an id and set `aria-describedby` on the wrapped element (or document
  that the child must take it). Hide on Escape. For (1), decide with the owner: drop `title` from
  Button when inside a Tooltip, or add a prop to turn the native title off.
- **Done when:** one hint shows on hover; VoiceOver reads the hint on focus; Escape hides it.

### DS-12 · Menu and MultiSelect use the wrong ARIA roles and have no keyboard support

- **Where:** `menu/Menu.svelte:31`, `menu/MenuItem.svelte:39,46`,
  `multi-select/MultiSelect.svelte:143,165-185`, `table/Table.svelte:311-316`
- **Problem:**
  - `role="menu"` promises arrow-key navigation, but there is none, and focus does not move into
    the menu when it opens.
  - The documented `<div class="hb-menu__heading">` inside `role="menu"` is not allowed there (needs
    `role="presentation"` or a `role="group"` with a label).
  - `MenuItem checked` shows a tick but is still `role="menuitem"`: the state is not exposed (needs
    `menuitemcheckbox` / `menuitemradio` + `aria-checked`). The tick's label "Selected" is
    hard-coded English.
  - MultiSelect says `aria-haspopup="listbox"` but opens a `role="menu"` that holds
    `<input type="checkbox">` rows. Escape does not return focus to the box. The list never flips
    above the box near the bottom of the screen and is cut off inside `overflow: hidden` parents.
- **Fix (agree scope first):** the smallest correct step is: arrow keys / Home / End move focus
  between items, focus moves to the first item on open and back to the opener on Escape, headings
  get `role="presentation"`, `checked` items become `menuitemcheckbox` with `aria-checked`, and
  MultiSelect's `aria-haspopup` matches what it opens.
- **Done when:** every menu can be opened, moved through and closed with the keyboard only, and
  axe reports no ARIA errors on `/ds/menu` and `/ds/multiselect`.

### DS-13 · Tabs and Segmented have no arrow-key navigation

- **Where:** `tabs/Tabs.svelte:37-51`, `segmented/Segmented.svelte:59-75`
- **Problem:** they use `role="tablist"/"tab"` and `role="radiogroup"/"radio"`, which screen-reader
  users expect to move with arrow keys and to be one Tab stop. Here every tab and segment is its
  own Tab stop and arrows do nothing. Tabs also have no `aria-controls`.
- **Fix:** roving `tabindex` (only the active item is `0`, the others `-1`), Left/Right (flipped in
  RTL), Home/End. Optional `panelId` per tab for `aria-controls`.
- **Done when:** one Tab press enters the group, arrows move and select, in LTR and RTL.

### DS-14 · Some components have English words that cannot be changed

- **Where:** `sidebar/Sidebar.svelte:136` ("Expand the menu" / "Collapse the menu"),
  `notification/Notification.svelte:44` ("Close"), `menu/MenuItem.svelte:46` ("Selected"),
  `empty-state/EmptyState.svelte:43-72` (all default titles and texts)
- **Problem:** the system supports Arabic and RTL, and other components already take their words
  as props (`Table texts`, `Tag removeLabel`, `FilterChip clearLabel`, `DragRow showLabel`…).
  These four do not, so an Arabic product reads English to screen-reader users.
- **Fix:** add props with English defaults, following the existing pattern (`closeLabel`,
  `expandLabel` / `collapseLabel`, `checkedLabel`). EmptyState already accepts `title` and
  `description`: document that they are the way to translate.
- **Done when:** no hard-coded user-facing English is left in `src/lib/components` (except
  defaults of props).

### DS-15 · Error notifications are not announced as urgent

- **Where:** `src/lib/components/notification/Notification.svelte:40`
- **Problem:** every type uses `role="status"` (polite). Errors should be `role="alert"`. Also, a
  live region that appears together with its text is often not read at all; the comment on
  line 39 claims it is.
- **Fix:** `role={type === 'error' ? 'alert' : 'status'}`. Document that, for reliable
  announcements, the page should keep a mounted region and put the Notification into it (or
  provide a small region in the docs).
- **Done when:** VoiceOver reads an error notification when it appears.

### DS-16 · Table: sort state and row checkboxes are not exposed

- **Where:** `src/lib/components/table/Table.svelte:225-246, 349`
- **Problem:** the sorted header has no `aria-sort`, so screen readers do not know the order.
  Every row checkbox is named "Select row", so in a list of checkboxes they cannot be told apart.
- **Fix:** `aria-sort={column.key === sortKey ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined}`
  on sortable `<th>`. For rows, add `aria-labelledby` pointing at the first cell, or a
  `rowLabel(row)` option.
- **Done when:** VoiceOver reads "sorted ascending" on the sorted header and a distinct name for
  each row checkbox.

### DS-17 · TagInput edge cases

- **Where:** `src/lib/components/tag-input/TagInput.svelte:49,58,79`
- **Problem:**
  1. `{#each value as text (text)}` is keyed by the text. If the page passes a list with the same
     text twice, Svelte throws `each_key_duplicate` and the component breaks.
  2. Only the Latin comma `,` makes a tag. The Arabic comma `،` (U+060C) does not.
  3. Enter while an input method (IME) is composing adds a half-typed tag (`event.isComposing`
     is not checked).
  4. Pasting "a, b, c" makes one tag "a, b, c".
  5. _Found in the browser (clunky, not broken):_ each Backspace in an empty box deletes a whole
     tag at once, with no highlight first and no undo. Two quick presses lost "z" and "alpha".
  6. _Found in the browser:_ the duplicate check is case-sensitive, so "Alpha" and "alpha" both
     become tags.
- **Fix:** key by index (or de-duplicate on read), accept `،`, skip while `isComposing`, split
  pasted text on commas. For 5, the usual pattern is: the first Backspace highlights the last
  tag, the second deletes it. For 6, ask the owner whether case should matter.
- **Done when:** each case behaves as described in the component comment.

### DS-18 · SearchChip: Escape applies the search, and focus is lost

- **Where:** `src/lib/components/search-chip/SearchChip.svelte:45-58, 66-89`;
  also `filter-chip/FilterChip.svelte:49`
- **Problem:**
  1. **Escape applies the edit instead of cancelling it** (confirmed in Chrome). Applied search
     "walker", reopened, typed "other", pressed Escape: the chip now searches "otherwalker".
     Escape sets `isOpen = false`, the input is removed, Chrome fires `blur`, and `onblur={apply}`
     runs. The table filters by text the person meant to throw away.
  2. After Enter (apply) or × (clear), the focused element is removed, so focus falls to `<body>`
     and keyboard users must Tab from the top again. FilterChip's × does the same.
  3. When the page resets `value` (for example "Clear all filters"), `typed` keeps the old text.
- **Fix:** on Escape, set `typed = value` and a "cancelled" flag that `apply` respects (or
  remove `onblur` while closing). After apply / clear, move focus to the chip or the closed button
  that replaces the box (`tick()` then focus). Sync `typed` when `value` changes from outside while
  the box is closed. For FilterChip, document that the page must move focus after clearing, or
  keep focus on the main button.
- **Done when:** focus stays on the search control through open → apply → clear, and Escape
  cancels the edit.

### DS-19 · Splitter keyboard and pointer details

- **Where:** `src/lib/components/splitter/Splitter.svelte:69-74, 90-94, 99-114`
- **Problem:** arrow keys move the splitter and also scroll the page (no `preventDefault`). Any
  mouse button starts a drag (right-click too). A focusable `role="separator"` should have
  `aria-valuenow` (and min / max), otherwise screen readers report nothing when it moves.
- **Fix:** `event.preventDefault()` when an arrow key is handled; ignore `event.button !== 0`;
  add optional `value`, `min`, `max` props for the ARIA values.
- **Done when:** arrows move only the splitter; right-click does nothing.

### DS-20 · DragRow: reorder is mouse-only; file fails Prettier

- **Where:** `src/lib/components/drag-row/DragRow.svelte:92, 127-131`
- **Problem:** the grip is a plain `<span>`, and the docs page uses native drag and drop. There is
  no keyboard way to move a row (WCAG 2.5.7 asks for a non-dragging alternative). Separately,
  `npx prettier --check src/lib` fails on this file (lines 127-131 should be one line).
- **Fix:** run `npx prettier --write src/lib/components/drag-row/DragRow.svelte`. For keyboard:
  make the grip a button with `onmoveup` / `onmovedown` callbacks (Alt+Arrow or Up / Down when the
  grip is focused); the page still does the moving (rule 5).
- **Done when:** Prettier passes, and a row can be moved with the keyboard on `/ds/table-settings`.

### DS-21 · Hard-coded colours in components (rule 2)

- **Where:** `avatar/avatar.css:16-17` (`#d9dbe0`, `#b8bdc4`, `#12100e`),
  `badge/badge.css:43` (`#353230`)
- **Problem:** rule 2 says components only use tokens. The comments explain why (same in every
  theme), but the values are still typed by hand.
- **Fix:** either add theme-independent tokens (like `--pure-0`) for them, or write the exception
  into README rule 2. Ask the owner which.
- **Done when:** `grep -rnE "#[0-9a-fA-F]{3,8}\b" src/lib/components --include="*.css"` finds
  nothing, or the README names the exceptions.

### DS-22 · Token pairs that fail WCAG contrast (Needs design decision)

Measured with the WCAG 2 formula on the hex values in `tokens/colours.css`. Text needs 4.5:1,
UI parts (borders, tracks) need 3:1. Disabled controls are exempt and not listed.

| Where it is used                                  | Pair (text on background)     | light | dark | olive | olive-night |
| ------------------------------------------------- | ----------------------------- | ----- | ---- | ----- | ----------- |
| Field placeholder (`field.css:24`)                | grey-tertiary on grey-border  | 2.45  | 3.73 | 2.62  | 3.72        |
| Field placeholder while focused (`field.css:140`) | grey-disabled on grey-border  | 1.36  | 1.78 | 1.34  | 1.77        |
| Field error placeholder (`field.css:149`)         | red-60 on red-90              | 2.76  | 4.00 | 2.75  | 4.01        |
| Error text, danger button, error tag              | red-50 on red-90              | 4.18  | ok   | 4.18  | ok          |
| Sidebar subtitle and role (`sidebar.css:66,175`)  | grey-tertiary on grey-surface | 2.94  | ok   | 3.24  | ok          |
| Tag success (`tag.css:66`)                        | green-50 on green-90          | 2.99  | ok   | ok    | ok          |
| Tag warning (`tag.css:61`)                        | orange-50 on orange-90        | 3.18  | ok   | 3.14  | ok          |
| Active FilterChip name (`chip.css:150`)           | blue-80 on blue-50            | 3.53  | ok   | 3.55  | ok          |
| Switch track when off (`switch.css:29`), UI 3:1   | grey-disabled on grey-surface | 1.64  | 2.40 | 1.66  | 2.39        |

- **Fix:** take this table to the owner and Figma. Change the tokens or the pairs in Figma first,
  then copy them here. Do not change values only in code.
- **Done when:** the owner has decided per row (fix or accept), and the fixed rows pass.

---

## Low

### ~~DS-23 · Checkbox / Radio hidden input has no positioned parent~~ (removed)

Not reproduced in the browser. An absolute element with no `top` / `left` keeps its normal place,
and the measured input sits on its own row. Nothing to fix.

### DS-24 · Slider breaks when `min === max` or value is out of range

- **Where:** `src/lib/components/slider/Slider.svelte:46`
- **Problem:** `share = (value - min) / (max - min)` gives `NaN` (or ±Infinity) when
  `min === max`, and a value outside the range moves the bubble and the bars off the slider.
- **Fix:** guard the division and clamp `share` to 0…1.

### DS-25 · Select shows an option that is not the bound value (_Verify_)

- **Where:** `src/lib/components/select/Select.svelte:65, 79`
- **Problem:** with no `placeholder` and no `label`, there is no empty `<option>`. With
  `value = ''`, the browser shows the first option as chosen while `value` stays `''`. The person
  sees "Domain attributes" picked, but the page has nothing.
- **Fix:** always render the hidden empty option (with an empty text) when `value` matches no
  option.

### DS-26 · Button edge cases

- **Where:** `src/lib/components/button/Button.svelte:53, 72, 79-90`
- **Problem:**
  1. A loading link (`href` + `loading`) still navigates: only `onclick` is removed.
  2. A disabled link has no `href`, so it is a plain element; `aria-disabled` on it is not read.
     Add `role="link"`.
  3. An icon-only button without `label` has no accessible name and no warning. Icon already
     warns about typos; Button could warn too.
  4. While loading, the Loader's `aria-label="Loading"` becomes part of the button's name
     ("Loading Run").

### DS-27 · Crashes on duplicate keys; pinned columns need a number width

- **Where:** `table/Table.svelte:165, 333`, `tree/Tree.svelte:116`
- **Problem:** rows with the same `rowKey`, or tree nodes with the same `id`, throw
  `each_key_duplicate` and the whole component fails. A pinned column with `width: '25%'` makes
  `distance` a string ("3225%") and the pinned offsets are wrong, with no warning.
- **Fix:** `console.warn` in dev for duplicate keys and for a pinned column without a numeric
  width (same style as Icon's warning).

### DS-28 · TableToolbar title is always `<h3>`

- **Where:** `src/lib/components/table/TableToolbar.svelte:42`
- **Problem:** on a page whose last heading is `<h1>`, this skips a level.
- **Fix:** optional `headingLevel` prop (default 3), or document that the page should pass its own
  heading instead of `title`.

### DS-29 · EmptyState title is not a heading

- **Where:** `src/lib/components/empty-state/EmptyState.svelte:92`
- **Problem:** the bold title is a `<div>`, so screen-reader users jumping by heading miss it.
- **Fix:** optional heading level, as in DS-28.

### DS-30 · Sidebar sections are buttons, not links

- **Where:** `src/lib/components/sidebar/Sidebar.svelte:111-122`
- **Problem:** sections are navigation (`aria-current="page"`), but they are buttons. They cannot
  be opened in a new tab, and they have no URL. The person button's `aria-label` also hides the
  person's name from screen readers.
- **Fix:** optional `href` per item (render `<a>` when set). Include the name in the person
  button's label.

### DS-31 · Docs drift and small tidy-ups

- `README.md` says Icon has **105** icons; `icon-paths.js` has **107**.
- README rule 3 says "one folder per component, two files", but `radio`, `select`, `segmented`,
  `text-input` and `filter-chip` have no CSS of their own, and `field` has no Svelte file. Say in
  the README that shared looks live in `field/`, `checkbox/check.css` and `chip/chip.css`.
- `chip/chip.css:159-160`: the same comment line twice ("Disabled: grey, with or without a value").
- `/ds` navigation lists Tabs and Sidebar under "Data Output". They are navigation components.
  The owner may want a "Navigation" group (`src/routes/ds/menu.js`, no rule-7 approval needed).

---

## Found in the browser pass

### DS-32 · Slider and Sidebar break in an LTR area inside an RTL page (Medium)

- **Where:** `slider/slider.css:87, 95, 149`, `sidebar/sidebar.css:185`
- **Problem:** these rules use `[dir='rtl'] .thing`, which matches when _any_ ancestor has
  `dir="rtl"`, even if a closer ancestor sets `dir="ltr"`. Everything else in the system uses
  logical properties and follows the real direction. Reproduced on `/ds/slider`: with
  `dir="rtl"` on `<html>` and the demo area at `dir="ltr"`, the browser draws the range input
  left-to-right but the CSS mirrors the coloured bars and the bubble. The value line, the gap in
  the bar and the bubble end up in three different places, and the bubble sits past the end
  (108% of the width). An Arabic product with an English or code panel (`dir="ltr"`) gets this.
- **Fix:** replace `[dir='rtl'] .x` with `.x:dir(rtl)` (supported in all current browsers).
- **Done when:** the slider and the sidebar arrow look right in both of these: an RTL page with an
  LTR wrapper, and an LTR page with an RTL wrapper.

### DS-33 · Notification spills out of a narrow container (Low)

- **Where:** `notification/notification.css:6-27`
- **Problem:** at 390px wide (`/ds/notification`), long words run past the coloured box and the ×
  button sits outside it. The text has no `overflow-wrap`, and the row does not let the close
  button keep its place.
- **Fix:** `overflow-wrap: anywhere` on `.hb-notification__text`, and `flex: none` on the close
  button.
- **Done when:** at 320px wide, all text and the × stay inside the box.

### DS-34 · Docs site issues (no rule-7 approval needed: all in `src/routes`)

- Every page logs `[sveltekit] app_environment_deprecated`: `src/routes/goatcounter.js:18`
  imports `dev` from `$app/environment`; use `$app/env`.
- The docs site has no phone layout: at 390px the navigation always takes 232px and the page
  scrolls sideways (`/ds/multiselect`, `/ds/tables`, `/ds/tabs`, `/ds/notification`).
- In RTL, the English page descriptions show their full stop at the wrong end
  (".Pick a number by dragging…"). Give English description blocks `dir="auto"` or `dir="ltr"`.
- The component pages have no `<h1>`/`<h2>`: the page title is styled text, so screen-reader
  users cannot jump to it by heading.
