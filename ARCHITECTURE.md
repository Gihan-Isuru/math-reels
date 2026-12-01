# Math Reels: Architecture

An engine for short vertical (9:16) math-story videos. Rotating arms (phasors) trace a curve while on-screen text tells a small mathematical joke. The first template is **Meet Again**: *"If π were 3.14, we'd meet again."*

Status: design only, no code yet. Reference frames are in [`docs/reference/`](docs/reference/).

---

## 1. What we are building

The reference clip is about 25 s long and 9:16. We output it at 1080×1920. It plays as six beats:

| Beat | Reference | What happens |
|---|---|---|
| Intro | `01-intro.png` | Two equal arms lie along +x. The tip is labelled **you**. A fixed gold point at the same spot is labelled **the right person**. The footer shows `e^{it} + e^{3.14it}`. |
| Early attempts | `02-attempt-3.png` | The arms rotate and the tip leaves a thin white trail. The subtitle counts `attempt k`. The footer shows the last check, e.g. `2 × 3.14 = 6.28`. |
| Near miss | `03-near-miss-7.png` | The camera dives onto the gold point as attempt 7 ends. `7 × 3.14 = 21.98` is very close to a whole number, but the tip still misses. |
| Fill | `04-attempt-16.png` | The camera pulls back to the full view. Time speeds up and the rose pattern fills in. |
| Meet | `05-meet-50.png` | The camera zooms in again. `50 × 3.14 = 157` is a whole number, so the tip lands exactly on the point. The trail turns gold and the subtitle reads `met on attempt 50`. |
| Outro | `06-outro.png` | The camera pulls back to the full gold figure. The footer shows the punchline: `k × π is never a whole number`. |

---

## 2. The math (single source of truth)

```
z(t) = r1·e^{i·ω1·t} + r2·e^{i·ω2·t}        r1 = r2 = 1,  ω1 = 1,  ω2 = x  (the "fake π")
```

- **Fixed point ("the right person"):** `P = z(0) = r1 + r2`.
- **Attempt k** ends at `t_k = 2πk`, when arm 1 is home again.
- At `t_k`, arm 2 has turned `k·x` revolutions. The **miss distance** is
  `d_k = |z(t_k) − P| = 2·r2·|sin(π·k·x)|`.
- **They meet when `k·x` is an integer.** Write `x = p/q` in lowest terms; the first meeting is at `k = q`.
  For `3.14 = 157/50`, they meet on attempt 50 (`50 × 3.14 = 157`). Total math time is `T = 2πq`.
- If `x` is irrational (the real π), `d_k > 0` for every `k`, so they never meet. That is the punchline.
- For 3.14, the closest misses are `k = 7` and `k = 43` (21.98 and 135.02, `d ≈ 0.126`). These become the close-ups.

**Exactness rule:** `x` is parsed from a **string** into an exact rational (`"3.14"` → 157/50, `"22/7"` → 22/7) or into the symbol `"pi"`. On-screen products such as `15 × 3.14 = 47.1` are computed with `bigint` arithmetic, never floats. That way `50 × 3.14` shows `157`, not `157.00000000000003`. Floats are used only for drawing.

The same template gives a whole series for free:

| `x` | Meets on attempt |
|---|---|
| `22/7` | 7 |
| `3.14` | 50 |
| `3.1416` (= 3927/1250) | 1250 |
| `pi` | never |

---

## 3. Stack

| Concern | Choice | Why |
|---|---|---|
| Video framework | **Remotion 4** (React + TypeScript) | Renders each frame deterministically and ships its own ffmpeg (none is installed on this machine). Studio lets us scrub the timeline. `calculateMetadata` sets the duration from the plan. |
| Drawing | **Canvas 2D** | The trail has about 10⁵ segments, which is too many for SVG or DOM. |
| Text | DOM/CSS layered over the canvas | Real font rendering, kerning and colour accents. |
| Font | Poppins 400/600 via `@remotion/google-fonts` | Matches the reference. |
| Math typesetting | **KaTeX** | No LaTeX install needed. |
| Props validation | **zod** | Remotion shows zod-typed props as live controls in Studio. |
| Tests | **Vitest** | `core/` is plain TypeScript. |

Runtime: Node 20 (installed).

> **Licensing:** Remotion is free for individuals and for companies of up to 3 people. Larger companies need a company license, so check the current terms before any commercial use. If that blocks you, swap the rendering layer for Motion Canvas (MIT). `core/` doesn't depend on the renderer and ports unchanged.

---

## 4. Principles

1. **Every frame is a pure function of `(spec, frame)`.** No simulation state is carried from one frame to the next, because Remotion renders frames out of order across parallel workers. Anything that accumulates, like the trail, is recomputed from math time.
2. **There are two clocks.** Video time is the frame number; math time is `t`. A timeline maps frame → `t`. The storytelling (slow motion, fast-forward, holds) lives in that mapping, not in the math.
3. **Plan once, draw many.** Before rendering, a planner turns the spec into a small JSON **plan**: duration, checkpoints, time knots, camera keys and beats. Components only read the plan.
4. **Content is data.** A new video is a new file in `src/reels/`. A new *kind* of video is a new folder in `src/templates/`.
5. **`core/` knows nothing about React, the DOM or Remotion.**

---

## 5. Repository layout

```
math-reels/
├── ARCHITECTURE.md
├── package.json
├── remotion.config.ts
├── tsconfig.json
├── docs/reference/             frames from the reference clip
├── public/grain.png            static noise overlay
├── scripts/render-all.ts       renders every reel in src/reels → out/
├── src/
│   ├── index.ts                registerRoot(Root)
│   ├── Root.tsx                one <Composition> per reel, via the template registry
│   ├── core/                   pure TS: no React, DOM or Remotion
│   │   ├── types.ts            Vec, Phasor, Ratio, Keyframe
│   │   ├── ratio.ts            "3.14" → 157/50 (bigint), "pi" → irrational, exact products
│   │   ├── phasors.ts          z(t), joint positions
│   │   ├── sampling.ts         curve → Float32Array, chunk boundaries
│   │   ├── spline.ts           monotone cubic (PCHIP) interpolation
│   │   ├── timeline.ts         frame → t, beat lookup
│   │   └── camera.ts           fit / focus framings, key interpolation, project()
│   ├── templates/
│   │   ├── index.ts            registry: { id, schema, plan, component }
│   │   └── meet-again/
│   │       ├── schema.ts       zod spec
│   │       ├── events.ts       checkpoints, miss distances, meetAt
│   │       ├── plan.ts         spec → Plan (called from calculateMetadata)
│   │       ├── frameState.ts   (plan, frame) → FrameState
│   │       └── MeetAgain.tsx   the composition
│   ├── primitives/             reusable building blocks
│   │   ├── ReelLayout.tsx      9:16 frame, background, grain, text slots
│   │   ├── Stage.tsx           full-frame canvas + camera transform + draw callback
│   │   ├── draw/               trail.ts · arms.ts · dots.ts  (ctx, data, style) → void
│   │   ├── PointLabel.tsx      DOM label pinned to a world point
│   │   ├── Headline.tsx        "[accent]" markup → spans
│   │   ├── Counter.tsx
│   │   ├── Formula.tsx         KaTeX or mixed text/math
│   │   └── Brand.tsx
│   ├── theme/
│   │   ├── tokens.ts
│   │   └── fonts.ts
│   └── reels/                  content: one file per video
│       ├── index.ts
│       ├── pi-3-14.ts
│       └── pi-22-7.ts
└── tests/                      Vitest; mirrors core/ and templates/*/{events,plan}
```

---

## 6. Data flow

```
src/reels/pi-3-14.ts                (MeetAgainSpec)
        │  zod parse
        ▼
templates/meet-again/plan.ts        uses core/ratio · events · spline · camera
        │  runs once per render, inside calculateMetadata
        ▼
Plan                                small JSON: duration, checkpoints, time knots, camera keys, beats
        │  merged into props → sent to every render worker
        ▼
MeetAgain.tsx ── useCurrentFrame() ──► frameState(plan, frame) ──► FrameState
        │
        ├── useMemo: sample curve → Float32Array + Path2D chunk cache (per worker, never in props)
        │
        ├──► Stage canvas      trail · arms · dots          (world space, through camera)
        ├──► PointLabels       "you", "the right person"   (camera.project)
        └──► ReelLayout text   Headline · Counter · Formula/Punchline · Brand
                    │
                    ▼
Remotion renderer (headless Chrome + bundled ffmpeg) ──► out/pi-3-14.mp4
```

---

## 7. Key contracts

```ts
// core/types.ts
type Vec = [number, number];
type Phasor = { r: number; omega: number; phase?: number };
type Ratio =
  | { kind: "rational"; p: bigint; q: bigint; text: string }   // text exactly as written: "3.14"
  | { kind: "irrational"; symbol: "pi"; value: number; text: string };
type Keyframe<T> = { frame: number; value: T; ease?: EaseName };
```

```ts
// templates/meet-again/schema.ts (zod; the inferred type is shown)
type MeetAgainSpec = {
  id: string;                   // composition id and output file name
  x: string;                    // "3.14" | "22/7" | "pi"
  maxAttempts?: number;         // where to stop if x never meets (irrational, or q too large)
  copy: {
    headline: string;           // "If π were 3.14, we'd meet [again]"   [..] = accent colour
    tipLabel: string;           // "you"
    targetLabel: string;        // "the right person"
    counter: string;            // "attempt {k}"
    counterMet: string;         // "[met] on attempt {k}"
    introFormula: string;       // TeX: "e^{it} + e^{3.14\\,it}"
    checkFormula: string;       // "{k} × {x} = {kx}"
    punchline: string;          // "$k \\times \\pi$ is never a whole number"
  };
  pacing?: {
    fps?: 30 | 60;              // default 30
    seconds?: number;           // target length, default 25
    teachAttempts?: number;     // first N attempts at slow speed, default 3
    closeUps?: number;          // near-miss dives, default 1
  };
  brand: { lead: string; tail: string };   // lead is drawn in the accent colour; use your own handle
  theme?: Partial<Theme>;
};
```

```ts
// templates/meet-again/plan.ts output: must stay small, because it is sent to every worker
type Plan = {
  fps: number;
  durationInFrames: number;
  ratio: Ratio;
  meetAt: number | null;              // q, or null if they never meet
  tEnd: number;                       // math time at the last frame
  checkpoints: Checkpoint[];
  time: Keyframe<number>[];           // (frame, t) knots for the monotone spline
  camera: Keyframe<CameraKey>[];
  beats: Beat[];
};
type Checkpoint = { k: number; product: string; miss: number; kind: "plain" | "near" | "meet" };
type CameraKey  = { center: Vec; logScale: number };      // log(px per world unit)
type Beat       = { kind: "intro" | "trace" | "closeUp" | "meet" | "outro"; f0: number; f1: number };
```

```ts
// templates/meet-again/frameState.ts: derived on every frame, never stored
type FrameState = {
  t: number;
  attempt: number;                  // floor(t / 2π) + 1, capped at meetAt
  lastCheck: Checkpoint | null;     // checkpoint floor(t / 2π)
  beat: Beat["kind"];
  beatProgress: number;             // 0..1 within the beat
  camera: { center: Vec; scale: number };
  joints: [Vec, Vec, Vec];          // origin, elbow, tip
  goldMix: number;                  // 0 = white trail, 1 = gold trail
};
```

---

## 8. The planner

### 8.1 Checkpoints
For `k = 1..K` (`K = q`, or `maxAttempts`), compute the exact product text, the miss distance `d_k` and a kind:
- `meet` if `k·x` is an integer.
- `near` for the `closeUps` smallest `d_k`. Ties go to the earlier attempt; for 3.14 that picks 7 over 43.
- `plain` for everything else.

### 8.2 Screen-time budget
Fixed holds are measured in seconds. The remaining frames are shared between attempts in proportion to their weights:

| Piece | Default | Notes |
|---|---|---|
| Intro hold | 1.5 s fixed | Labels and intro formula |
| Teach attempts (1..3) | weight 1.0 each | The viewer learns the rule |
| `near` attempt | weight 2.5 | Most of it is a slow approach to the checkpoint |
| `plain` attempts | weight decays 0.35 → 0.05 | The acceleration montage |
| `meet` attempt | weight 3.0, then a 1 s hold | |
| Outro | 3 s fixed | Gold transition and punchline |

For 3.14 at 25 s, each plain attempt gets roughly 0.15–0.3 s. For 3.1416 (1250 attempts), many attempts share a single frame, which is fine: the counter just jumps.

### 8.3 Time map
- Put a knot `(frame, t)` at every checkpoint. Add extra knots inside `near` and `meet` attempts so the final ~5% of math time gets ~50% of that attempt's frames.
- Interpolate with a **monotone cubic (PCHIP / Fritsch–Carlson)**. Speed changes stay smooth, and `t` never decreases, so the trail never runs backwards.
- A hold is two knots with the same `t`.
- The meet checkpoint must land on exactly `t = 2πq` (tested).

### 8.4 Camera
There are two framings:
- **fit:** center = origin. The scale makes radius `r1 + r2` span 73% of the frame width (diameter ≈ 794 px at 1080 wide).
- **focus(k):** center = `P`. The scale makes the gap `d_k` span about 25% of the frame width, clamped to at most 40× the fit scale. For the meet (`d = 0`), reuse the zoom of the strongest close-up.

Keys: use fit during intro, teach and fill. Ease into focus about 0.6 s before a `near` or `meet` checkpoint, hold through it, then ease back out. Interpolate the center linearly and **`logScale` linearly** under the same easing. Zooming in log space feels uniform; zooming in linear scale feels like it lurches at the end.

---

## 9. Rendering a frame

Layers, bottom to top, inside a 1080×1920 `AbsoluteFill`:

1. **Background:** flat `bg` colour plus `public/grain.png` at about 4% opacity. The grain is a fixed asset; random grain per frame would flicker and make renders nondeterministic.
2. **Stage canvas:** covers the full frame, so the trail can pass behind the text when the camera is zoomed in (see `03-near-miss-7.png`).
3. **Point labels (DOM):** placed at `camera.project(worldPoint)` plus an offset. They fade out after the teach attempts, or earlier if they would overlap.
4. **Text:** headline, counter, formula or punchline, and brand.

Canvas draw order is synchronous, inside `useLayoutEffect`, with no `await`:

1. Clear the canvas, then `setTransform` to the camera matrix.
2. **Trail:** stroke the cached completed chunks, then a live partial chunk that ends exactly at `z(t)`, so there is no gap before the tip.
   - `lineWidth = 1.6 / scale`, so the line stays the same on-screen width at every zoom level.
   - `globalCompositeOperation = "lighter"` with one `stroke()` per chunk. Overlapping revolutions add up, which produces the bright core in `06-outro.png`.
   - Colour = `mix(trail, trailGold, goldMix)`.
3. **Arms:** origin → elbow → tip, 2 px.
4. **Dots** are drawn in screen space (project each point, then draw with the identity transform) so their size doesn't change with zoom.
   - Small dots at the origin and the elbow.
   - A white glowing tip (radial-gradient halo).
   - A gold glowing target.
   - On the meet, a ring pulses out from the target.

**Sampling and caching:**
- Choose `dt` so the fastest arm turns at most 0.5° per sample: `dt = 0.00873 / max|ω|` (≈ 0.0028 for 3.14). With `T = 100π`, that is about 113k points.
- The samples are a `Float32Array` built once per worker with `useMemo`. They are **never passed through props**, because props are serialized to every worker.
- One chunk = one attempt (one revolution of arm 1). Each chunk becomes a `Path2D`, memoized in a module-level `Map`. A frame then costs K cached strokes plus one small partial path.
- For very large `q` (such as 3.1416), sample attempts that never appear in a close-up more coarsely.

---

## 10. Visual tokens

Colours were sampled from the reference. Sizes are scaled ×2.7 from the 400×711 reference to 1080×1920.

| Token | Value | Source |
|---|---|---|
| `bg` | `#1D1A19` | sampled |
| `text` | `#F8F5EF` | sampled (headline) |
| `muted` | `#928F8E` | sampled (subtitle) |
| `accent` | `#ECC654` | sampled ("again") |
| `trail` | `text` at α 0.55 | estimated |
| `trailGold` | `accent` at α 0.6 | estimated |

| Element | y (px) | % of height | Style |
|---|---|---|---|
| Headline | 324 | 17% | Poppins 600, 56 px, `text`; `[accent]` words in `accent` |
| Counter | 400 | 21% | Poppins 400, 36 px, `muted` |
| Stage origin | 870 | 45% | Fit radius 397 px |
| Formula / punchline | 1337 | 70% | 46 px; KaTeX for math |
| Brand | 1426 | 74% | Poppins 400, 34 px; `lead` in `accent` |
| Point labels | anchor ± 40 | n/a | 32 px; tip label `text`, target label `accent` |

**Safe zone:** Reels and TikTok overlay UI on the bottom ~20% and a strip on the right. Keep all text centred and between 15% and 76% of the height.

**Text states:**
- The counter switches instantly. During fast attempts, fades would turn into mush.
- The footer cross-fades (about 8 frames) only when the beat changes: intro formula → check formula → punchline.
- KaTeX fonts must finish loading before the first frame. Hold `delayRender` until `document.fonts.ready`.

---

## 11. Commands (planned)

```bash
npm install
npm run studio                          # Remotion Studio: scrub and edit props live
npm run still  -- pi-3-14 --frame=120   # one PNG for a visual check
npm run render -- pi-3-14               # out/pi-3-14.mp4 (H.264, CRF 18)
npm run render:all                      # every reel in src/reels
npm test                                # Vitest
```

---

## 12. Testing

Unit tests (Vitest), covering `core/` and the template's `events` and `plan`:
- `parseRatio("3.14")` → 157/50; `"22/7"` → 22/7; `"pi"` → irrational.
- `meetAt`: 3.14 → 50; 22/7 → 7; pi → `null`.
- Product text: `15 × 3.14` → `"47.1"`, `7 × 3.14` → `"21.98"`, `50 × 3.14` → `"157"`.
- The closest misses for 3.14 are attempts 7 and 43, with `d ≈ 0.1256`.
- Time map: `t(0) = 0`; `t` never decreases from one frame to the next; the meet frame has `t = 2πq` exactly; the last frame has `t = tEnd`.
- Camera: the per-frame change in center and `logScale` stays below a set limit, so there are no accidental cuts.

Visual check: render stills at the midpoint of each beat and compare them by eye with `docs/reference/`.

---

## 13. Extending

**New video:** add `src/reels/<id>.ts` with a spec and export it from `src/reels/index.ts`.

**New template** (for example a Fourier drawing, a Lissajous "meet", or a golden-angle sunflower):
1. Create `src/templates/<name>/` with `schema.ts`, `plan.ts`, `frameState.ts` and the composition.
2. Reuse `core/` (phasors, sampling, spline, timeline, camera) and `primitives/`.
3. Add it to `src/templates/index.ts`. `Root.tsx` picks it up automatically.

---

## 14. Build order

| # | Step | Done when |
|---|---|---|
| 1 | Scaffold Remotion (blank TS), theme, fonts, `ReelLayout` with static text | A still matches the layout of `01-intro.png` |
| 2 | `core/ratio`, `events`, `phasors` + tests | Tests in §12 pass |
| 3 | `Stage` with trail, arms and dots; fixed fit camera; linear time | First full MP4 renders |
| 4 | Planner: beats, time map, counter and footer states | Pacing feels like the reference |
| 5 | Camera keys: close-up at 7, zoom on the meet at 50 | Stills match `03` and `05` |
| 6 | Polish: glow, grain, gold mix, label fades, meet pulse | Stills match `06` |
| 7 | Second reel (`22/7`) and `render:all` | Two videos from data alone |
| 8 | Optional: audio (a soft tick per attempt, a chime on the meet) via `<Audio>` | n/a |

---

## 15. Out of scope (for now)

- A real-time or interactive web player.
- The reference account's branding. The brand is a spec field; set it to your own handle.
