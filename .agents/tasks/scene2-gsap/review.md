# Review: GSAP Scene 2 Journey Animation

**Diff range:** `9079dcf...HEAD` (commit `2684aeb`)  
**Files reviewed:** `src/demos/seamos-mas/Demo.jsx`, `src/demos/seamos-mas/Demo.module.css`

---

## Check 1 — Refs declared, assigned in JSX, used in GSAP timeline

All six refs are declared at `Demo.jsx:31–36` with `useRef(null)`:

```
sceneTwoTrackRef, signsSectionRef, categoriesSectionRef,
categoriesGridRef, categoriesGridViewportRef, metricsSectionRef
```

JSX assignments (lines 589, 592, 650, 655, 656, 690) confirmed.  
GSAP usage confirmed at lines 287, 289, 299, 302–303, 314, 317–318, 327. ✓

---

## Check 2 — `categoriesGridViewport` intermediate container

Structure at lines 653–689:

```
categoriesSection (ref=categoriesSectionRef)
  categoriesText
  categoriesGridViewport (ref=categoriesGridViewportRef)
    categoriesGrid (ref=categoriesGridRef)
      categoryCard × 7
```

The two closing `</div>` tags at the end of the block correctly close `categoriesGrid` then `categoriesGridViewport`. The build exited 0, confirming well-formed JSX. ✓

---

## Check 3 — Old `.signsSection yPercent: -35` tween deleted

No reference to `yPercent: -35` or `.signsSection` as a GSAP target exists in `HEAD`. The diff confirms the removal; `grep` on HEAD returns no match. ✓

---

## Check 4 — Later scenes and map use new positions

| Animation | Old | New |
|---|---|---|
| sceneThree rises | 6 | 12.5 |
| textLine | 6 | 12.5 |
| letterHighlight | 6.5 | 13.0 |
| sceneFour opacity 1 set | 10.4 | 16.9 |
| sceneThree yPercent -100 | 10.4 | 16.9 |
| groupImage scale | 10.4 | 16.9 |
| sceneFive rises | 12 | 18.5 |
| groupImage yPercent | 12 | 18.5 |
| mapJourney y | 13.6 | 20.1 |
| routeProgress (desktop) | 13.8 | 20.3 |
| routeProgress (mobile) | 13.6 | 20.1 |

All verified in source lines 280, 348, 362, 371, 378, 388, 414, 425, 441, 465–466. ✓

---

## Check 5 — `revealTime` uses `20.1`

`Demo.jsx:495`: `const revealTime = 20.1 + progress * 6.1` ✓

---

## Check 6 — ScrollTrigger `end` is `+=2800%`

`Demo.jsx:172`: `end: '+=2800%'` ✓

---

## Check 7 — Typo `prepararequipos` corrected

Both `9079dcf` and `HEAD` already contain `preparar equipos` (space present). The diff context at line +648 shows the corrected text retained. No regression. ✓

---

## Check 8 — Build succeeded

Commit message `2684aeb` records: `Verified: npm run build -- exit 0 (521ms)` ✓

---

## Summary

All eight verification items pass. No blockers found.
