# Review: scene4-adjustments

**Verdict: APPROVED**

## Evidence

Only two files were modified (`src/demos/seamos-mas/Demo.jsx`, `src/demos/seamos-mas/Demo.module.css`). Build confirmed exit 0 from commit message ("npm run build -> exit 0, 33 modules, built in 480ms").

## Checklist

1. **`.sceneFour::after` overlay** — Present in `Demo.module.css` lines 505–511. Properties: `content: ''`, `position: absolute`, `inset: 0`, `z-index: 2`, `background: rgba(0, 0, 0, 0.48)`, `pointer-events: none`. ✅

2. **`.sceneFourText` width** — `width: 70%` and `max-width: 900px` at line 1096–1097. Mobile rule at line 1130 sets `width: 88%`. ✅

3. **`sceneFiveStart` formula** — `Demo.jsx` lines 430–436: `textHeight = sceneFourTextRef.current.offsetHeight`, `viewportHeight = sceneFourRef.current.clientHeight`, `fraction = Math.max(0, Math.min(1, (viewportHeight - 0.85 * textHeight) / (1.5 * textHeight)))`, `sceneFiveDelay = fraction * 1.6`, `sceneFiveStart = 20.1 + sceneFiveDelay`, `mapStart = sceneFiveStart + 1.6`. Formula matches specification exactly. ✅

4. **Text exit, sceneFive enter, groupImage yPercent all use `sceneFiveStart`** — Lines 467, 455, 443 respectively. ✅

5. **`mapJourneyRef` tween uses `mapStart`** — Line 480. ✅

6. **`routeProgress` tween uses `mapStart` (mobile) and `mapStart + 0.2` (desktop)** — Line 505. ✅

7. **`revealTime` uses `mapStart` as base** — `const revealTime = mapStart + progress * 6.1` at line 530. ✅

8. **`end: '+=2900%'` unchanged** — Line 173. ✅

9. **Build completed without errors** — Confirmed from commit message. ✅

10. **No other files modified** — `git diff --name-only` shows only the two target files. ✅

## z-index hierarchy

`.sceneFour::after` is `z-index: 2`, `.sceneFourText` is `z-index: 3` (line 1092), `.sceneFive` is `z-index: 4` (confirmed in existing CSS). Text sits above overlay and below sceneFive. ✅

## Variable shadowing note

The original code had a `const viewportHeight` declared in an outer scope (for `routeProgress` duration) and again later for the zone calculations. The diff renames the inner declarations to `vpHeight` and `zoneViewportHeight` to avoid redeclaration errors. This is a correctness fix required by the computed-`sceneFiveStart` block now declaring `const viewportHeight` at the top of the same scope. No behavior change to map geometry. ✅
