# Task Report: scene4-text — Institutional text with entry/exit animation

## Files Modified

| File | Change |
|------|--------|
| `src/demos/seamos-mas/Demo.jsx` | Added `sceneFourTextRef`, JSX block for scene 4 text, GSAP timeline entries for text entry/exit, scene 5 start repositioned, map journey start repositioned, `revealTime` recalculated, ScrollTrigger `end` updated. |
| `src/demos/seamos-mas/Demo.module.css` | Added `.sceneFourText`, `.sceneFourTitle`, `.sceneFourParagraph`, `.sceneFourParagraphSecondary` classes with responsive styles for ≤767px viewports. |

## Timeline Positions Updated

| Animation target | Before | After | Notes |
|-----------------|--------|-------|-------|
| `sceneFourTextRef` — entry (`yPercent: 150 → 0`) | (new) | t = **18.5**, duration 1.6 | Text rises into view after photo entry completes |
| `sceneFourTextRef` — exit (`yPercent: 0 → -150`) | (new) | t = **20.1**, duration 1.6 | Text continues ascending off the top |
| `sceneFiveRef` — entry (`yPercent: 100 → 0`) | t = 20.1 (unchanged) | t = **20.1**, duration 1.6 | Synchronized with text exit start |
| `groupImage` — parallax out (`yPercent: -20`) | t = 20.1 (unchanged) | t = **20.1** | Unchanged relative to scene 5 |
| `mapJourneyRef` — start of map travel | t = 20.1 | t = **21.7** | Shifted +1.6 to follow scene 5 completion |
| `routeProgress` — mobile start | t = 21.7 (prior value) | t = **21.7** | Updated |
| `routeProgress` — desktop start | t = 21.9 (prior value) | t = **21.9** | Offset preserved |
| `revealTime` formula for geographic zones | `20.1 + progress × 6.1` | `21.7 + progress × 6.1` | Base start updated to match new map start |
| ScrollTrigger `end` | (previous value) | **`+=2900%`** | Extended to accommodate the added 1.6-unit scroll travel |

## Build Result

`npm run build` — **succeeded** (463 ms, no errors).  
Recorded in commit message for commit `38ab0b3`.

## Review Verdict

**APPROVED** (commit `38ab0b3`, diff range `2684aeb...HEAD`).

No findings were raised. All 16 checklist items passed:

- `sceneFourTextRef` declared and wired to the JSX container.
- Correct title and two paragraphs; no buttons.
- CSS classes present with correct z-index (3) and responsive block.
- GSAP initial set, entry `fromTo`, and exit `to` all at the specified positions and durations.
- Scene 5 and map journey starts at their new positions.
- `revealTime` recalculated with new base of 21.7.
- Scenes 2, 3, and 5 content untouched; no new ScrollTriggers, no second timeline, no new dependencies.

**Stacking note:** `.sceneFourText` (z-index 3) lives inside `.sceneFour` (z-index 2). `.sceneFive` (z-index 4) is a sibling at a higher level, so it correctly covers both the photo and the ascending text when it enters at t = 20.1.
