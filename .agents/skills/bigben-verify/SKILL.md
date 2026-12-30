---
name: bigben-verify
description: >-
  Use this skill to verify edits to the Big Ben / Hong Kong Clock Tower single-file WebGL app
  (index.html): JS syntax check, WebGL 1 vertex-count & 3D coplanarity (z-fighting) audit,
  headless Chrome SwiftShader screenshot verification, and cleanup.
---

# Big Ben / HK Clock Tower Verification

Run these steps after editing `index.html` before claiming visual or mechanical changes are complete.

## 1. JavaScript Syntax Check

Extract inline `<script>` content and validate with Node:

```bash
python3 - <<'EOF'
import re
from pathlib import Path
html = Path('index.html').read_text(encoding='utf-8')
scripts = re.findall(r'<script(?:\s[^>]*)?>([\s\S]*?)</script>', html)
assert scripts, 'No <script> tags found'
Path('/tmp/bigben_check.js').write_text('\n'.join(scripts), encoding='utf-8')
EOF
node --check /tmp/bigben_check.js && rm -f /tmp/bigben_check.js && echo SYNTAX_OK
```

## 2. Automated 3D Coplanarity (Z-Fighting) & Vertex Audit

Whenever geometry in `buildScene()` or `MeshBuilder` changes, run the bundled mock-WebGL auditor:

```bash
node .agents/skills/bigben-verify/scripts/audit_zfighting.js
```

Confirm:
- Every `MeshBuilder` mesh reports `< 65,535` vertices (WebGL 1 `Uint16` index limit).
- Zero unexpected visible coplanar overlaps (distinct color/material diff `>= 0.025`, separation `<= 0.008`, overlapping area above threshold) on the modified regions across London and HK tower, room, city, and landscape meshes.

## 3. Headless Chrome Visual & Interactive Check

1. Start a temporary daemon HTTP server in the repo root:
   - `python3 -m http.server 8765 --bind 127.0.0.1` (`IsDaemon: true`).
2. Open `http://127.0.0.1:8765/index.html` in `chrome-devtools-plugin` (`timeout: 60000`).
3. Check `list_console_messages`: confirm zero JS/WebGL errors (the SwiftShader software WebGL deprecation warning and `ReadPixels` performance stall warning are expected in headless Linux).
4. Inspect `window.__bigBenDebug()` via short, **synchronous** `evaluate_script` calls (do **not** run long `async` `sleep`/poll loops inside `evaluate_script`—SwiftShader runs at ~2–4 fps and can stall CDP until timeout):
   - Confirm `shadowReady === true` and all `vertexCounts` `< 65535`.
   - After clicking `#cam-weights`, `#cam-gears`, `#cam-linkroom`, or `#cam-belfry`, make separate short calls checking `weightRoomOpen`, `clockRoomOpen`, `linkRoomOpen`, or `belfryViewOpen` until `true`.
   - To orbit or zoom reliably, dispatch `KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight', bubbles: true })` (or `ArrowLeft`/`ArrowUp`/`ArrowDown`) on `window`—do **not** rely on synthetic `PointerEvent` drags.
   - If testing live Big Ben hammer lift, call `window.__bigBenDebug.setBigBenStopped(false)`, trigger `[data-bell="4"]` / `[data-bell="0"]`, inspect, and restore `setBigBenStopped(true)`.
   - If editing UI, inputs, touch handlers, or viewport CSS, verify computed `fontSize >= 16px` on visible inputs/selects (`#clock-in-h`, `#clock-in-m`, `#clock-in-s`, `#piece-select`), `touchAction` (`manipulation` on root/HUD/controls/overlays, `none` on `#gl-canvas`), and `defaultPrevented === true` on cancelable `gesture*`, 2-touch `touchstart`/`touchmove`, `ctrlKey` `wheel`, non-interactive double-`touchend`, and `Cmd/Ctrl` zoom shortcuts (while 1-touch, normal dialog wheel, and enabled-button `touchend` remain unblocked).
5. Take screenshots with `take_screenshot` (**omit `filePath`**) for each affected view (`Sky: Day` plus `Dusk` when lighting changed) and inspect **every** returned PNG with `view_file`.
   - Always check tower isolation when touching shared code (switch `#tower-hongkong`, confirm `#cam-weights` and `#cam-linkroom` are hidden and HK Belfry renders the 1919 bell + flat circular disc hammer unchanged).

## 4. Cleanup

- Close the Chrome tab (`close_page`).
- Stop the temporary HTTP server background task (`manage_task` `kill`).
- Check `git status -sb && git diff --stat`—do **not** commit or push unless the user asked.
