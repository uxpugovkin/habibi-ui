# Design system QA: second re-check

Checks the fixes for the new issues in
[2026-12-29-design-system-recheck.md](2026-12-29-design-system-recheck.md) (RC-01 … RC-06), and
re-runs every earlier browser test. 29 December 2026, uncommitted working tree. Colour contrast
(DS-06, DS-22) is still left out on purpose.

**Result: not all fixed.** RC-03 (Tabs) introduced a new problem (RC2-01) that breaks the
keyboard focus ring on every Tabs row. Everything else is fixed, except two small items that
are waiting on the owner or were not addressed.

## How it was checked

- `npm run check`: 0 errors, 0 warnings. Prettier: all files pass. `npm run package` + publint:
  OK. `npm run build`: OK.
- Browser (headless Chrome): the RC tests below, plus all earlier regression tests
  (DS-01 … DS-34). No console errors or warnings on any page.

## Status

| Item  | Status                    | Evidence                                                                                                                                                                                                                                                                        |
| ----- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DS-\* | Still fixed               | Every earlier browser test gives the same passing result as in the first re-check                                                                                                                                                                                               |
| RC-01 | Fixed                     | After a mouse click and leaving, the bubble hides and a click above it reaches the button. Keyboard focus shows it; the mouse can move onto it                                                                                                                                  |
| RC-02 | Fixed                     | Neutral badge text contrast: light 12.6, dark 12.4, olive 13.1, olive-night 12.3 (fill is now `grey-surface`)                                                                                                                                                                   |
| RC-03 | **Half fixed**            | No page scrolls sideways at 390px any more. But see RC2-01                                                                                                                                                                                                                      |
| RC-04 | **Waiting for the owner** | Avatar CSS unchanged. Needs a Figma check of the dark-mode avatar; QA cannot confirm it                                                                                                                                                                                         |
| RC-05 | Fixed                     | Grip is named "Move Employee" and described as "Use the up and down arrows to move it"                                                                                                                                                                                          |
| RC-06 | Mostly fixed              | Warnings moved to `$effect`; Tooltip re-wires `aria-describedby` with a MutationObserver; TagInput announces "Press Backspace again to remove German"; Safari `keyCode 229` handled. **Not addressed:** every Button inside a Tooltip still loses its native title (see RC2-02) |

---

## New issues

### RC2-01 · Tabs: focus ring is clipped, and the row does not scroll to the focused tab (Medium, regression)

- **Where:** `src/lib/components/tabs/tabs.css:6-16`, `src/lib/components/tabs/Tabs.svelte`
  (`onkeydown`)
- **Problem:** the RC-03 fix added `overflow-x: auto` to `.hb-tabs`. Three side effects, all
  confirmed in Chrome:
  1. **Focus ring cut off at every width.** `overflow-x: auto` makes `overflow-y` auto too. The
     row is exactly as tall as a tab (24px), and the focus ring is drawn 2px outside the tab
     (`outline-offset: 2px` from `base.css`). So the top and bottom of the ring are clipped:
     on `/ds/tabs` at 1280px, a focused tab shows only two vertical blue lines. Keyboard users
     lose most of the focus indicator on every Tabs row, on wide screens too.
  2. **The row never scrolls to the focused tab.** At 390px, End (or →) moves focus and selects
     "Delegations", but `scrollLeft` stays 0 and the tab stays 67px out of view
     (tab right edge 409px, row right edge 342px). The CSS comment says "the browser scrolls the
     focused tab into view"; in Chrome it does not here.
  3. **Mouse users cannot reach hidden tabs.** The scrollbar is hidden, and a vertical mouse
     wheel over the row does not scroll it (`scrollLeft` stays 0). Only a trackpad or a touch
     screen can scroll it.
- **Fix:**
  - Give the row room for the ring: `padding-block: 4px` on `.hb-tabs` with
    `margin-block: -4px` so the layout does not move. Or draw the tab's focus ring inside the
    tab (`outline-offset: -2px`).
  - In `Tabs.svelte`, after `.focus()`, call
    `scrollIntoView({ block: 'nearest', inline: 'nearest' })` on the tab. Also do it when
    `active` changes from outside.
  - For mouse users: show a thin scrollbar (`hb-scroll` style), or let the row wrap
    (`flex-wrap: wrap`) instead of scrolling. Ask the owner which look they want.
- **Done when:** at 1280px a focused tab shows its full focus ring; at 320px End and → bring the
  focused tab fully into view; a mouse-only user can reach every tab.

### RC2-02 · Tooltip removes the native title of every Button inside it (Low, carried over)

- **Where:** `src/lib/components/tooltip/Tooltip.svelte` (`setContext('hb-tooltip', true)`),
  `src/lib/components/button/Button.svelte:60-61`
- **Problem:** from RC-06, not addressed. The context reaches every Button inside a Tooltip, but
  only the first focusable element gets the bubble as its description. If a Tooltip wraps a group
  of icon buttons, the second and later buttons have no visible hint at all.
- **Fix:** document "one Tooltip per button", or only drop the title for the element that gets
  `aria-describedby`.
- **Done when:** the comment at the top of Tooltip says what happens with several buttons inside,
  or every icon button inside a Tooltip still has a hint.
