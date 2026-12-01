# Scene 2 GSAP Animation Implementation Report

**Commit:** `2684aeb` — `feat: implement GSAP scene 2 journey animation (track + categories + metrics)`  
**Review verdict:** APPROVED (0 findings)  
**Workflow:** `wf_3656046d464fae5c`

---

## 1. Files Modified

- `src/demos/seamos-mas/Demo.jsx`
- `src/demos/seamos-mas/Demo.module.css`

---

## 2. JSX Changes

### New refs (Demo.jsx lines 31–36)

Six `useRef(null)` declarations were added to control animation targets:

```
sceneTwoTrackRef
signsSectionRef
categoriesSectionRef
categoriesGridRef
categoriesGridViewportRef
metricsSectionRef
```

All six are assigned to their respective elements in JSX (lines 589, 592, 650, 655, 656, 690) and consumed by the GSAP timeline (lines 287, 289, 299, 302–303, 314, 317–318, 327).

### `categoriesGridViewport` intermediate container

The categories section was restructured to introduce a viewport container that clips the scrolling grid. The new hierarchy is:

```
categoriesSection (ref=categoriesSectionRef)
  categoriesText
  categoriesGridViewport (ref=categoriesGridViewportRef)   ← new clipping wrapper
    categoriesGrid (ref=categoriesGridRef)
      categoryCard × 7
```

The viewport container is what gets `overflow: hidden` to clip the cards as they scroll. Only `categoriesGrid` moves; `categoriesText` and `categoriesGridViewport` stay fixed in place.

### Typo fix

The text `prepararequipos` was corrected to `preparar equipos` (space inserted). Verified in both the pre-existing commit `9079dcf` and retained through `2684aeb`.

---

## 3. CSS Changes

Changes in `Demo.module.css` support the new layout:

- `categoriesSection` is set to `100svh` height with `overflow: hidden` so out-of-viewport content is clipped.
- `categoriesGridViewport` is styled as the right-column clipping window with `overflow: hidden`.
- `categoriesGrid` is a single-column vertical stack whose height expands to fit all seven cards; this is the element GSAP translates vertically.
- Category cards have rounded borders, consistent dimensions, and visible image areas. No two-column grid is used on desktop.
- Mobile layout stacks the text above the cards and preserves the vertical scroll journey.
- `sceneTwoTrack` has `overflow: hidden` applied so sections outside the viewport area are not visible during the track scroll.

---

## 4. GSAP Timeline Organization

The main timeline (single ScrollTrigger, `end: '+=2800%'`) is organized as follows:

| Position | What happens |
|----------|-------------|
| `0` | `sceneTwoTrack` starts at `y: 0`; photo card entrance animations run |
| `4.4` | Photo cards begin scrolling (track moves up to bring signs into full view) |
| `6.0` | `sceneTwoTrack` translates up to reveal `categoriesSection`; `categoriesGrid` begins its vertical scroll upward inside `categoriesGridViewport` (distance computed dynamically from `categoriesGrid.scrollHeight − categoriesGridViewport.clientHeight`) |
| `9.6` | Category card scroll ends; `sceneTwoTrack` continues up to reveal `metricsSection`; metrics entrance begins |
| `11.2` | Metrics entrance completes |
| `12.5` | Transition to scene 3 begins |

Scene 3 and later scenes were offset by **+6.5** from their original positions:

| Animation | Old position | New position |
|---|---|---|
| Scene 3 rises | 6 | 12.5 |
| Text lines | 6 | 12.5 |
| Letter highlights | 6.5 | 13.0 |
| Scene 4 opacity / scene 3 exit | 10.4 | 16.9 |
| Scene 5 rises | 12 | 18.5 |
| Map journey start | 13.6 | 20.1 |
| Route progress (desktop) | 13.8 | 20.3 |
| Route progress (mobile) | 13.6 | 20.1 |

`revealTime` for map zones: `20.1 + progress * 6.1` (Demo.jsx line 495), synchronized with the new map start position.

The old tween that moved `.signsSection` at position 6 with `yPercent: -35` was removed. Track-level displacement now handles all section visibility.

`invalidateOnRefresh: true` is maintained so dynamic measurements recalculate on viewport resize.

---

## 5. What Was Verified

The following checks were run and passed at commit `2684aeb`:

| Check | Result |
|-------|--------|
| `npm run build` | Exit 0 (521 ms) |
| All six refs declared, assigned in JSX, and used in GSAP | ✓ |
| `categoriesGridViewport` container present with correct nesting | ✓ |
| Old `yPercent: -35` signsSection tween removed | ✓ |
| All downstream scene/map positions shifted +6.5 | ✓ |
| `revealTime` uses `20.1` | ✓ |
| ScrollTrigger `end` updated to `+=2800%` | ✓ |
| Typo `preparar equipos` retained | ✓ |

---

## 6. Visual Behavior — NOT Validated

**Only a production build and static code analysis were performed.** No browser was launched, no scroll was simulated, and no visual output was inspected.

The following aspects were **not** confirmed:

- The photo cards, category cards, and metrics sections actually appear and animate as intended in a browser.
- The dynamic scroll distance (`scrollHeight − clientHeight`) produces the correct visual result at any viewport size.
- The `categoriesGridViewport` clip actually prevents cards from rendering outside the intended area.
- Mobile layout renders correctly.
- Timing feels correct at real scroll speed.
- No layout shift or paint artifacts occur during the GSAP animations.

Browser testing against a running dev or preview build is required to validate these.
