# Big Ben & Hong Kong Clock Tower — Project Guidelines

This repository is a self-contained single-file WebGL 1 + Web Audio API 3D app ([index.html](index.html), zero external CDNs or build step).

## Git & Scope Control
- Never commit or push automatically; leave changes uncommitted in the working tree until the user explicitly asks to commit/push.
- Scope edits strictly to the requested tower or mechanism. Keep **London Big Ben** and **Hong Kong Clock Tower** (`activeTower === 'hongkong'`) isolated—never alter one tower while editing the other.
- When changing quarter bells, leave Big Ben's centre bell and upgraded square hammer untouched unless explicitly requested.

## Canonical Invariants (Do Not Regress)
- **London Big Ben (`activeTower === 'london'`):**
  - Westminster chime order: `1 3 2 4 4 2 1 3 1 3 2 4 4 2 1 3` (starts on Bell 1, not Bell 3).
  - `Stop Big Ben: On` is the default state; manual press rings Big Ben `5×`.
  - Big Ben centre hammer: top-pivoted upgraded square anvil head; 4 quarter bells: domed barrel hammers matching reference orientation.
  - Downstairs Weight Shaft room (`Weights`, `y = 16.80..25.10`) holds the 3 interactive drive weights (`1.18t`, `254kg · Hand-wound`, `1.25t`) and open-front pendulum bay; Clock Room (`Gears`) sits on twin Portland-stone piers above it.
  - Left- and Right-Bay fly fans sit inboard/rear at `FLY_ARBOR_X = ±0.86, FLY_ARBOR_Z = -0.36` with tall Victorian oxide-maroon notched vanes; center Going Train fan has 3 blades.
  - Belfry → Link Room → Gears linkage is vertically continuous: opposite-side crown tail levers drop single vertical cables straight into brass-collared floor standpipes (`spec.standpipePos`), through the Link Room rack/guard cage, down to Clock Room see-saw cam-follower levers on coaxial `quarterCamDrum` and `strikeCam10`.
  - Exterior retains compacted Elizabeth Tower upper proportions, road-crossing pedestrians, and seated park visitors who look up when bells ring.
- **Hong Kong Clock Tower (`activeTower === 'hongkong'`):**
  - Hide `#cam-weights` and `#cam-linkroom` (`weightRoomOpen === false`, `linkRoomOpen === false`).
  - Hanging 1919 John Taylor Bell uses a **flat circular disc** hammer (not a sphere), lifts slowly, and rings `5×` on manual press.
  - Maintain TST Promenade, Reflecting Pool, Royal Palms, Star Ferry Pier, Salisbury Rd, and HK Island skyline surroundings.

## Editing & Geometry Rules
- Never call file-read and file-edit tools on `index.html` in parallel (can return truncated reads mid-write).
- Avoid Temporal Dead Zone (`ReferenceError`) inside `buildScene()`: do not reference `let`/`const` state arrays initialized after `buildScene()` completes.
- Keep every `MeshBuilder` upload strictly under **65,535 vertices** (WebGL 1 16-bit index limit).
- Avoid coplanar or `< 1 cm`-spaced overlapping faces on visible geometry (floors, collars, tree/palm soil beds, ground slabs, skyline prisms) to prevent z-fighting.
- Verify reference photo orientation and actual YouTube video duration/timestamps before matching geometry; flag timestamp mismatches clearly in your summary.
- Keep the iPadOS Safari no-page-zoom stack intact (`<meta name="viewport">` with `maximum-scale=1.0, user-scalable=no, viewport-fit=cover`, `touch-action: manipulation` on `html, body`/controls/overlays while keeping `touch-action: none` on `#gl-canvas`, and the JS `gesturestart`/`gesturechange`/`gestureend`, multi-touch `touchstart`/`touchmove`, non-interactive double-`touchend`, `ctrlKey` wheel, and `Cmd/Ctrl` zoom-shortcut guards) without breaking in-scene 3D camera zoom, dialog scrolling, or normal button taps.
- Because `html, body { font-size: 14px; }`, never use `1rem` or `< 16px` on `<input>`, `<select>`, or `<textarea>` (e.g., `.clock-num-in`, `.piece-select`); always keep computed `font-size >= 16px` to prevent Safari focus auto-zoom.

## Verification
- After modifying `index.html`, follow the `bigben-verify` skill (`.agents/skills/bigben-verify/SKILL.md`) for syntax checks, VBO/z-fighting auditing, headless Chrome visual inspection, and cleanup.
