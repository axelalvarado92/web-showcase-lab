# Review: scene4-text — Institutional text with entry/exit animation

**Verdict:** APPROVED  
**Diff range:** `2684aeb...HEAD` (commit `38ab0b3`)  
**Build evidence:** commit message records `npm run build succeeded (463ms, no errors)`

---

## Checklist verification

| # | Requirement | Result |
|---|-------------|--------|
| 1 | `sceneFourTextRef = useRef(null)` declared | ✅ Demo.jsx line 27 |
| 2 | JSX `<div className={styles.sceneFourText} ref={sceneFourTextRef}>` with correct title, two paragraphs, no buttons | ✅ Demo.jsx lines 747–759 |
| 3 | CSS classes `.sceneFourText` (z-index:3), `.sceneFourTitle`, `.sceneFourParagraph`, `.sceneFourParagraphSecondary`, responsive block for max-width 767px | ✅ Demo.module.css lines 1081–1133 |
| 4 | `transition.set(sceneFourTextRef.current, { yPercent: 150 }, 0)` | ✅ Demo.jsx lines 373–377 |
| 5 | `transition.fromTo(sceneFourTextRef.current, { yPercent: 150 }, { yPercent: 0, duration: 1.6, ease: 'none' }, 18.5)` | ✅ Demo.jsx lines 410–420 |
| 6 | `sceneFiveRef.current` fromTo starts at t=20.1 | ✅ Demo.jsx line 434 |
| 7 | `groupImage yPercent: -20` to() starts at t=20.1 | ✅ Demo.jsx line 446 |
| 8 | `transition.to(sceneFourTextRef.current, { yPercent: -150, duration: 1.6, ease: 'none' }, 20.1)` | ✅ Demo.jsx lines 454–462 |
| 9 | `mapJourneyRef.current` to() starts at t=21.7 | ✅ Demo.jsx line 471 |
| 10 | `routeProgress` to() starts at t=21.7 (mobile) / t=21.9 (desktop) | ✅ Demo.jsx line 496 |
| 11 | `revealTime = 21.7 + progress * 6.1` | ✅ Demo.jsx line 523 |
| 12 | ScrollTrigger `end: '+=2900%'` | ✅ Demo.jsx line 173 |
| 13 | No JSX modifications to scenes 2, 3, or 5 | ✅ Diff confirmed |
| 14 | No new ScrollTriggers or second timelines | ✅ Diff confirmed |
| 15 | No new npm dependencies | ✅ package.json unchanged |
| 16 | `npm run build` succeeded | ✅ Commit message: 463ms, no errors |

---

## Notes

**Stacking order:** `.sceneFourText` (z-index: 3) is a child of `.sceneFour` (z-index: 2, stacking context). `.sceneFive` (z-index: 4) is a sibling at a higher stacking level. At t=20.1 sceneFive ascends from below and correctly covers both the image and the text.

**CSS transform + GSAP:** `.sceneFourText` uses `transform: translateX(-50%)` for horizontal centering alongside `left: 50%`. GSAP 3 reads the computed transform matrix on first application and re-composes all components (including the x-translation) into the inline style when setting `yPercent`. This is well-defined behavior and no conflict occurs.

No pre-existing regressions introduced. No scope was exceeded.
