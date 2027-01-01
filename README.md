# Big Ben, Hong Kong Clock Tower & Bern Zytglogge — 3D Clock Towers & Bell Game

An interactive, self-contained **WebGL 1 + Web Audio API** 3D clock tower simulator and bell game in a single file ([index.html](index.html)). Explore **London's Elizabeth Tower (Big Ben)**, **Hong Kong's Former KCR Clock Tower (1915)**, and **Bern's Zytglogge (1530)** — complete with interior clockwork rooms, bell-reactive surroundings, direct on-screen 3D clock-hand dragging, and real-time synthesized bronze bells. Zero external CDNs or build tools required.

## Clock Towers

### London — Elizabeth Tower (Big Ben)
- **Exterior & Westminster Cityscape:** Compacted Elizabeth Tower upper proportions surrounded by the **Palace of Westminster & Victoria Tower**, **Westminster Abbey**, **Parliament Square Gardens**, **Portcullis House**, **HM Treasury**, **arched Westminster Bridge**, **South Bank** (*County Hall*, *St Thomas' Hospital*, rotating *London Eye*), **K6 red phone boxes**, and the **River Thames** with cruisers and reflections. Features two-phase signalized left-hand UK traffic (red double-decker buses, black cabs, sedans), road-crossing pedestrians, and bell-reactive walking & seated park visitors.
- **Four Connected Interior Views:**
  - **Weights** — Downstairs **Weight Shaft Room** with the 3 interactive hanging cast-iron disc-stack drive weights (`1.18t` Hour-Strike, `254kg · Hand-wound` Going-Train, `1.25t` Quarter-Chime) — click any weight to lower or rewind it — alongside the open-front pendulum bay and sandbag crash pit.
  - **Gears** — Great Clock Room on twin Portland-stone piers showcasing the 3-train mechanism (left Hour-Strike 10-cam wheel & count wheel, center Going Train with 3-blade fly & gravity escapement, right Quarter-Chime 5-track cam drum & slotted count wheel), 1913 electric winding motor, and twin tall Victorian oxide-maroon air-brake fly fans flanking the bevel gearbox.
  - **Link Room** — Low-ceiling chamber between Clock Room and Belfry with 5 double-90° bell-crank linkages, horizontal rods with brass turnbuckles, fly-arbor bearings, and Big Ben's straight vertical steel cable pull synchronized to the bells.
  - **Belfry** — Gothic triple-arch louvered chamber with 5 **dead-hung** bronze bells (including Big Ben's 1859 crack and Sir George Airy notch), struck externally by Big Ben's top-pivoted upgraded square anvil hammer and 4 quarter-bell domed barrel hammers (twin alternating 180° hammers on Bell 4), with continuous vertical cables dropping into brass-collared floor standpipes.
- **Westminster Quarters, Stop Big Ben & Challenge Mode:** Plays the canonical Westminster Quarters sequence (`1 3 2 4 · 4 2 1 3 · 1 3 2 4 · 4 2 1 3`) starting on Bell 1, with **`Stop Big Ben: On`** as the default safety toggle (when turned off, manual press tolls Big Ben `5×`). **Chime Challenge** offers a 5-lane descending rhythm highway across 4 pieces (*Quarter Past*, *Half Past*, *Three Quarters*, *Midnight Twelve*) with `PERFECT`/`GOOD` scoring, streak multipliers up to `4×`, and 1–3 star ratings.

### Hong Kong — Former KCR Clock Tower (1915)
- **Restored 1919 Belfry & Clockwork:** Open octagonal belfry displaying the restored **1919 John Taylor & Co.** `E♭` bell struck by a slow-lifting **flat circular disc** hammer (`5×` tolls per manual press; hourly `:00` tolls via Auto-Chime), plus cutaway **Gears** and **Belfry** views.
- **Tsim Sha Tsui Surroundings:** **TST Promenade**, **Reflecting Pool** lined with **Royal Palms**, **Star Ferry Pier**, **Salisbury Road** traffic (buses, taxis, sedans), **Victoria Harbour** Star Ferries & junk boats, the **Hong Kong Island** skyline, and bell-reactive walking & seated promenade visitors.

### Bern, Switzerland — Zytglogge (1530 Astronomical Clock Tower)
- **Architecture & 1530 Astronomical Clock:** Medieval vaulted carriageway gate arch, Molasse sandstone shaft, corner turrets, NW spiral stair turret, steep red hipped roof with East/West dormers, open octagonal verdigris copper cupola, gilded orb, and heraldic bear weathervane. East and West crimson-and-gold dials feature `IIII` Roman numerals, a cream minute track, a larger **Sun-tipped hour hand**, and a slender minute hand. The East façade **1530 planisphere astrolabe** (night/twilight/day sky bands, golden horizon & temporal-hour curves, zodiac rete, double-sun pointer, moon-phase disc, and 24-hour Roman ring) sits beneath 5 planetary/weekday deity niches.
- **Automata Figure Show, Bells & Brunner Clockwork:**
  - **1405 Great Hour Bell** (`E4`, Johann Reber) struck by gilded armored **Hans von Thann**, and **1887 Quarter-Hour Bell** (`C♯5`, `1×`/`2×`/`3×` at `:15`/`:30`/`:45`).
  - **Automata Figure Show** (`:56`, and preceding `:00` hour tolls): gilded crowing rooster (flapping wing + synthesized crow), seated jester with twin handbells (`B5`), marching carousel of armed Bernese bears, bearded Chronos flipping his hourglass, and nodding golden lion.
  - **Gears** — Kaspar Brunner's 1527–1530 rectangular wrought-iron birdcage clockwork with 5 animated brass/iron gears, hemp-rope Molasse stone drive weights, cannonball pendulum, timber stairs, and vertical striking rod rising toward Hans von Thann.
- **Old Town Surroundings:** **Kramgasse** and **Marktgasse** cobblestones, vaulted *Lauben* sandstone arcades with shuttered windows and Swiss flags, *Stadtbach* iron grates, **1535 Zähringerbrunnen** armored-bear fountain, gliding red **Bernmobil** tram with overhead catenary, **Berner Münster** Gothic spire, turquoise **Aare River**, snow-capped **Bernese Oberland Alps** (East), emerald Gurten/Jura foothills and distant Old Town gables (West), and bell-reactive walking & café-bench visitors.

## Direct Clock-Hand Dragging & Custom Time

- **Drag 3D Clock Hands:** Grab either the **minute** or **hour** hand directly on any tower's clock face (coupled 12:1 motion with hover highlight, `grab`/`grabbing` cursor, and live preview pill). Releasing within **`±2 min`** of a chime time snaps cleanly to `:00` seconds and starts chiming automatically:
  - **London Big Ben:** `:15`, `:30`, `:45`, `:00` (respects `Stop Big Ben: On` default).
  - **Hong Kong Clock Tower:** `:00` (`1–12` tolls).
  - **Bern Zytglogge:** `:15`, `:30`, `:45` (Quarter Bell `1×`/`2×`/`3×`), `:56` (Automata Figure Show), `:00` (Show + `1–12` Hans von Thann tolls).
- **Set Time Popover:** Click **Set Time** beside the top-left clock readout to jump to any custom time, toggle automatic chiming, toggle `Stop Big Ben` (London), or resync to your device's live local clock.

## Audio, Rendering & Touch Support

- **Bronze Bell Synthesis:** Real-time Web Audio API modal additive synthesis calibrated from published Elizabeth Tower spectral measurements (`G♯4`, `F♯4`, `E4`, `B3`, and cracked **Big Ben** `E3` with `0.37 s` nominal warble), plus Hong Kong's 1919 `E♭` bell, Bern's 1405 `E4` / 1887 `C♯5` / jester `B5` bells, and a synthesized rooster crow — paired with dual-band stone belfry convolution reverb and camera-distance attenuation.
- **Procedural WebGL 1 Rendering:** Cook-Torrance GGX PBR lighting, sky IBL reflections, ACES Filmic tone mapping, a `1024×1024` 3×3 PCF static shadow map, contact shadows, headlight/streetlamp pools, procedural stone/brick/slate/glass/asphalt/paving/foliage/water shaders, and three sky moods (*Dusk*, *Night*, *Day*).
- **iPadOS / iOS Safari Ready:** Includes viewport lock, `touch-action: manipulation` on HUD/controls (`touch-action: none` on the 3D canvas), `>= 16px` input/select font sizes to prevent focus auto-zoom, and gesture/double-tap/wheel/shortcut page-zoom guards while preserving in-scene 3D pinch-to-zoom and dialog scrolling.

## Controls

| Input | Action |
| :--- | :--- |
| **Big Ben / Hong Kong / Bern** | Switch between the three 3D clock towers |
| `1` / `A`, `2` / `S`, `3` / `D`, `4` / `F` | **London:** Ring Quarter Bells 1–4 (`G♯4`, `F♯4`, `E4`, `B3`) |
| `Space` / `5` / `G` | **London:** Strike **Big Ben** (`E3`, `5×` when `Stop Big Ben` is off) |
| `Space` / `1` / `5` / `G` | **Hong Kong:** Ring **1919 John Taylor Bell** (`E♭`, `5×`) |
| `1` / `A`, `2` / `S`, `Space` / `5` / `G` | **Bern:** Quarter Bell (`C♯5`), Automata Figure Show, 1405 Hour Bell (`E4`) |
| **Camera Presets** | **London:** `Westminster`, `Street`, `Clock`, `Weights`, `Gears`, `Link Room`, `Belfry` · **HK:** `Harbour`, `Piazza`, `Clock`, `Gears`, `Belfry` · **Bern:** `Old Town`, `Kramgasse`, `Clock`, `Gears`, `Belfry` |
| **Drag 3D Clock Hands** | Move minute or hour hand on any dial face; release near a chime time to ring |
| **Click / Tap Tower Interiors** | Open **Weights** (click weights to lower/rewind), **Gears**, **Link Room** (pull cranks), or **Belfry** (strike bells directly) |
| **Sky / Auto-Chime / Set Time** | Cycle *Dusk* / *Night* / *Day*, trigger or stop Auto-Chime, or set custom time |
| Drag / `←` `→` `↑` `↓` | Orbit 3D camera |
| Scroll / Pinch / `+` `-` | Zoom 3D camera |
| `Esc` | Close the **Set Time** popover |

## Running Locally & Auditing

Open [index.html](index.html) directly in a modern browser, or serve the directory over HTTP:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

To run the optional WebGL 1 vertex-count (`< 65,535` per upload) and 3D coplanarity (z-fighting) audit across all three towers:

```bash
node .agents/skills/bigben-verify/scripts/audit_zfighting.js
```
