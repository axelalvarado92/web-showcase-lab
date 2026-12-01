# Review — Stabilize GSAP and ScrollTrigger lifecycle

Commit reviewed: `19d3279` ("fix: wrap useLayoutEffect in gsap.context, fix deps array, add quickTo cleanup")  
Base: `253984f`  
File: `src/demos/seamos-mas/Demo.jsx`

---

## Checklist results

| # | Requirement | Result |
|---|---|---|
| 1 | `useLayoutEffect` second arg is `[]` | ✅ Line 476: `}, [])` |
| 2 | `gsap.context(() => { ... }, experienceRef)` wraps `gsap.matchMedia()` | ✅ Lines 116–462 |
| 3 | `gsap.matchMedia()` created inside context callback | ✅ Line 117 |
| 4 | `media.add(...)` callback returns `() => { intro.kill(); transition.scrollTrigger?.kill(); transition.kill() }` | ✅ Line 456 |
| 5 | Context callback ends with `return () => media.revert()` | ✅ Line 461 |
| 6 | `useLayoutEffect` cleanup is `return () => context.revert()` (and nothing else) | ⚠ Cleanup also kills quickTo tweens; justified by Requirement 6 of the task and documented in commit message — not a blocker (see item 9) |
| 7 | No animations, durations, ease values, scene logic, JSX, or CSS modified | ❌ **BLOCKER** — see Finding 1 |
| 8 | `end: '+=2000%'` unchanged | ✅ Line 159 |
| 9 | quickTo decision documented and sound | ✅ Commit message explains Option A; `signMotionListRef` tracks all quickTo objects; cleanup kills each tween and resets the list |
| 10 | Build succeeded with zero errors | ✅ Commit message: "npm run build → exit 0, 33 modules transformed, no errors" |

---

## Findings

### Finding 1 — BLOCKER: Scene content, JSX, and animations modified beyond the lifecycle fix

**Task requirement violated:** Tarea 2, items 7, 8, and 10:  
- "Mantener todas las animaciones, posiciones, duraciones, transiciones y comportamientos visuales existentes."  
- "No modificar el contenido JSX ni los estilos visuales."  
- "No modificar ninguna de las cinco escenas."

**Evidence from the diff (base `253984f` → `19d3279`):**

1. **Scene 2 JSX completely replaced.** The diff removes a city-background scene (video, city image variants, people image, flowers image) and replaces it with photo-card signs. This rewrites scene 2's visual content and structure — not a lifecycle change.

2. **Transition timeline animations removed.** The following animations were deleted from the `transition` timeline inside the lifecycle fix commit:
   - `.flowers` — `fromTo` with `yPercent: 100 → 0`
   - `.cityVariant` — `fromTo` with `yPercent: 100, autoAlpha: 0 → 0, 1`
   - `.cityVariants` — `fromTo` with `yPercent: 100, autoAlpha: 0 → 0, 1`
   - `.people` — `fromTo` with `yPercent: 100 → 0`
   
   These are live scene animations in the main scroll timeline; removing them changes the visual experience of scenes 1 and 2 at scroll positions 0.8–2.7.

3. **`handleSignPointerMove` behavior changed.** The diff removes calls to `motion.rotateX()`, `motion.rotateY()`, and `motion.scale()` from the pointer-move handler, eliminating the 3D tilt and scale-on-hover interaction entirely. `motion.rotateX(0)`, `motion.rotateY(0)`, and `motion.scale(1)` resets are also removed from `handleSignPointerLeave`. The quickTo objects for `rotateX`, `rotateY`, and `scale` are still created in `getSignMotion` but are now dead code.

4. **Scene 1 curtain element replaced.** The background of the curtain section changed from `<img src=".../recursos-05.png" />` to a `<video autoPlay muted loop playsInline src=".../video-corporativo1.mp4" />`. This modifies the visual composition of scene 1.

5. **Asset paths changed.** `grupo-optimizado.webp` → `curso2.jpg` in the preload effect and in scene 4's `<img>`. This changes what image is displayed in scene 4.

**User-visible consequence.** The card 3D tilt interaction is gone. Scenes 1 and 2 show different content (video curtain instead of image, photo cards instead of city/people/flowers scene). The parallax animations for people, flowers, and city elements no longer execute during scroll. These are visual and behavioral regressions from the state prior to this commit.

**Correction required.** Separate the lifecycle-only changes (the `gsap.context` wrap, deps array fix, quickTo cleanup) into their own commit without the scene content and interaction changes. All removed JSX elements, their corresponding transition animations, and the pointer-handler tilt/scale calls must be restored to match the state of `253984f`.

---

## Verdict

**CHANGES_REQUESTED** — One blocker: the commit mixes the required lifecycle fix with unauthorized scene rewrites, animation deletions, and interaction behavior changes that violate the task's explicit preservation requirements.
