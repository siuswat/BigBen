# Big Ben — 3D Westminster Belfry & Bell Game

An interactive, self-contained **WebGL 1 + Web Audio API** 3D HTML game of London's **Elizabeth Tower (Big Ben)** where you can play **Big Ben (the Great Bell)** and the **four Westminster Quarter Bells**. Zero external CDNs or build tools required — opens directly in any modern browser.

## Features

- **3D Elizabeth Tower & Westminster Cityscape**: Procedural WebGL 1 rendering featuring Cook-Torrance GGX PBR lighting, sky IBL reflections, ACES Filmic tone mapping, a `1024×1024` 3×3 PCF static shadow map, grounded dynamic contact shadows & warm headlight/streetlamp pools, and procedural surface materials (Portland ashlar limestone, running-bond red brick, Welsh slate, mullioned illuminated glass windows, damp London tarmac, Yorkstone flag paving, and multi-cluster organic trees). Includes three atmospheric skies (*Dusk*, *Night*, *Day*) with pinpoint stars and clouds, `1024×1024` clock dials with authentic `IIII` Roman numerals and live 3D hands, the **Palace of Westminster & Victoria Tower**, **Westminster Abbey**, **Parliament Square Gardens**, **Portcullis House**, **HM Treasury**, **arched Westminster Bridge**, **South Bank** (*County Hall*, *St Thomas' Hospital*, rotating *London Eye*), **K6 red phone boxes**, and **River Thames** multi-octave water reflections & cruisers.
- **Authentic Elizabeth Tower Belfry & 6-Hammer Mechanism**: Gothic triple-arch stonework, interior wrought-iron visitor safety balustrade, and a riveted cast-iron I-beam girder bell frame with crown bolster, under-roof rafters, work lanterns, and Big Ben's historic oak timber crash platform. All 5 bronze bells are fixed **dead-hung** with bolted suspension crowns (no internal clappers, subtle radial acoustic micro-vibration on strike), and **Big Ben** models its 1859 front-sound-bow crack and Sir George Airy square anti-propagation notch. Struck externally by **6 counterweighted cast-iron hammer levers** (overhead girder drop-hangers on Quarter Bells 1–4, alternating dual hammers on Bell 4, and Big Ben's floor-pedestal 200 kg hammer) featuring U-shaped check stirrups, compressing vulcanized rubber rebound buffers, pre-cocking ahead of Auto-Chime/Challenge strikes, and vertical steel pull-wires with brass turnbuckles descending to grooved brass floor sheaves.
- **London Traffic & Bell-Reactive Pedestrians**: Two-phase signalized Westminster intersection with left-hand UK traffic (red double-decker buses, London black cabs, and city sedans) crossing Westminster Bridge, alongside 52 animated pedestrians who react in a realistic acoustic delay wave when any bell rings — looking up and pointing, snapping photos, hurrying commuters, or cheering and jumping on Big Ben tolls.
- **Bronze Bell Synthesis**: Real-time Web Audio API additive synthesis featuring authentic Westminster Quarter tunings (`G♯4`, `F♯4`, `E4`, `B3`) and Big Ben's `E2` fundamental with minor-third tierce partials, metallic hammer impact transient, and stone-chamber convolution reverb.
- **Free Play & Auto-Chime**: Strike any bell directly in the 3D belfry, via the brass console, or with keyboard shortcuts, inspect crowds from **Westminster** or **Street** level, or trigger **Auto-Chime** to hear the full Westminster Quarters followed by Big Ben hour tolls.
- **Chime Challenge Mode**: Rhythm mode with a 5-lane descending note highway aligned to the bell console across 4 pieces (*Quarter Past*, *Half Past*, *Three Quarters*, *Midnight Twelve*), scoring `PERFECT` / `GOOD` hits, streak multipliers up to `4×`, and 1–3 star ratings.

## Controls

| Input | Action |
| :--- | :--- |
| `1` / `A` | Ring **Bell 1** (`G♯4`) |
| `2` / `S` | Ring **Bell 2** (`F♯4`) |
| `3` / `D` | Ring **Bell 3** (`E4`) |
| `4` / `F` | Ring **Bell 4** (`B3`, alternating twin hammers) |
| `Space` / `5` / `G` | Strike **Big Ben** (`E2`, 200 kg external hammer) |
| **Westminster / Street / Clock / Belfry** | Switch 3D camera presets (inspect the belfry mechanism or street crowds) |
| Drag / Arrow keys | Orbit camera |
| Scroll / Pinch / `+` `-` | Zoom camera (down to `5.5` m close-up inside the belfry) |
| Click / Tap 3D bells | Trigger external hammers directly inside the belfry |

## Running Locally

Open [index.html](index.html) directly in a browser, or serve the directory over HTTP:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
