# Scene 4 Adjustments — Implementation Report

**Commit:** `e1a9258330130a3b6fd43b45f401ed13a70fdf54`
**Branch:** `main`
**Files changed:** `src/demos/seamos-mas/Demo.jsx`, `src/demos/seamos-mas/Demo.module.css`
**Build:** `npm run build` → exit 0 (33 modules, ~480 ms)

---

## Change Areas

### 1. Dark Overlay (`Demo.module.css`)

A `::after` pseudo-element was added to `.sceneFour` to darken the photograph without touching the image's own opacity.

```css
.sceneFour::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  background: rgba(0, 0, 0, 0.48);
  pointer-events: none;
}
```

- Covers 100% of `.sceneFour`.
- Semi-transparent black at `rgba(0, 0, 0, 0.48)`.
- `pointer-events: none` so the layer does not block interaction.
- `.groupImage` opacity is unchanged.

### 2. Text Width (`Demo.module.css`)

`.sceneFourText` was widened from `min(90%, 760px)` to `70% / max-width: 900px` on desktop and from `100%` to `88%` on mobile.

```css
/* Desktop */
.sceneFourText {
  width: 70%;
  max-width: 900px;
  /* padding, centering, background unchanged */
}

/* Mobile (≤767 px) */
.sceneFourText {
  width: 88%;
}
```

The title and both paragraphs remain inside the same container. Typography sizes were not changed.

### 3. Scene 5 Timing — `sceneFiveStart` (`Demo.jsx`)

The scene-5 entry point is now derived from the real dimensions of the text block and the viewport, so it fires when approximately 15% of the text block has already scrolled above the viewport top.

**Computed variables:**

| Variable | Formula |
|---|---|
| `textHeight` | `sceneFourTextRef.current.offsetHeight` |
| `viewportHeight` | `sceneFourRef.current.clientHeight` |
| `fraction` | `clamp((viewportHeight − 0.85 × textHeight) / (1.5 × textHeight), 0, 1)` |
| `sceneFiveStart` | `20.1 + fraction × 1.6` |
| `mapStart` | `sceneFiveStart + 1.6` |

`fraction` represents the scroll fraction within scene 4's range at which the text's top edge has cleared the viewport top by 15% of `textHeight`. Multiplying by 1.6 (the duration of scene 4's scroll range) converts the fraction to a timeline offset. This replaces the hardcoded position `20.1`.

Scene 5 enters with `duration: 1.6, ease: 'none'`, unchanged. The `.groupImage` and the text exit both use `sceneFiveStart`, so all three animations stay locked.

### 4. Z-Index Hierarchy

Explicit stacking order across `.sceneFour`:

| Layer | z-index | Notes |
|---|---|---|
| `.groupImage` (photo) | 1 | base image |
| `.sceneFour::after` (overlay) | 2 | darkens photo |
| `.sceneFourText` | 3 | text above overlay |
| `.sceneFive` | 4 | covers everything when it enters |

The text is always above the overlay and always below scene 5.

### 5. Map Start (`mapStart`)

All map-related start positions that were previously hardcoded at `21.7` / `21.9` now use `mapStart`:

- `mapJourneyRef` scroll: starts at `mapStart`
- `routeProgress` (line + marker): starts at `mapStart` (mobile) or `mapStart + 0.2` (desktop)
- `revealTime` for each map zone: `mapStart + progress × 6.1`

Durations, responsive differences, and internal route/marker geometry are unchanged.

---

## Validation

```
npm run build
✓ 33 modules transformed.
dist/index.html                   0.47 kB
dist/assets/index-*.css          36.21 kB
dist/assets/index-*.js          312.44 kB
✓ built in 480ms
exit 0
```

---

## Diff Summary

```
src/demos/seamos-mas/Demo.jsx        | 33 +++++++++++++++++++++------------
src/demos/seamos-mas/Demo.module.css | 14 ++++++++++++--
2 files changed, 33 insertions(+), 14 deletions(-)
```
