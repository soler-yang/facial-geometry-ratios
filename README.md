# facial-geometry-ratios

Zero-dependency JavaScript/ESM reference implementations of peer-reviewed craniofacial anthropometry formulas and perceptual OKLab color math — designed for privacy-first, browser-local computer vision tools (no photo upload required).

**Live Interactive Studio (478-Landmark Browser-Local):** [TheFaceRatio](https://thefaceratio.com/) · [Golden Ratio φ Calculator](https://thefaceratio.com/golden-ratio-face-calculator) · [Canthal Tilt Protractor](https://thefaceratio.com/canthal-tilt-test) · [Free Embed Widget](https://thefaceratio.com/embed) · [Interactive Math Demo (GitHub Pages)](https://soler-yang.github.io/facial-geometry-ratios/)

## Included Formulas

| Function | Primary Literature | Description |
| --- | --- | --- |
| `ratioCloseness(observed, target = PHI)` | Classical φ = `1.618034` | Relative closeness score (0–100%) to a target proportion |
| `facialThirds(upper, mid, lower)` | Farkas (1994) | Upper / Middle / Lower vertical share % and max deviation from 33.33% |
| `ruleOfFifths(segments)` | Farkas (1994) | 5-segment horizontal facial balance percentages and score |
| `facialWidthToHeightRatio(w, h)` | Farkas (1994) | Bizygomatic width ÷ upper facial height (fWHR) |
| `pallettEmpiricalRatios(...)` | Pallett, Link & Lee (2010), *Vision Research* | Empirical 36% vertical eye-to-mouth & 46% inter-ocular ratios |
| `canthalTiltDeg(inner, outer)` | Craniofacial geometry | Eye tilt angle in degrees (positive / neutral / negative) |
| `rickettsELineOffset(nose, chin, lip)` | Ricketts (1957), *Angle Orthodontist* | Signed perpendicular distance from lip point to E-Line |
| `hvidPixelsToMm(irisPx, 11.7)` | Rüfer, Schröder & Erb (2005), *Cornea* | Non-clinical pixel-to-mm scale helper using mean 11.7 mm iris width |
| `srgbToOklab(r, g, b)` | Ottosson (2020) | Perceptually uniform sRGB → OKLab (`L`, `a`, `b`, `chroma`, `hueDeg`) |

## Quick Start

```js
import {
  PHI,
  ratioCloseness,
  facialThirds,
  canthalTiltDeg,
  hvidPixelsToMm,
  srgbToOklab,
} from "./src/index.js";

console.log(ratioCloseness(1.58, PHI)); // ~97.65
console.log(facialThirds(62, 63, 61));  // { upperPct: 33.33, midPct: 33.87, lowerPct: 32.8, ... }
console.log(canthalTiltDeg({ x: 100, y: 200 }, { x: 140, y: 196 })); // { degrees: 5.71, classification: 'positive' }
console.log(hvidPixelsToMm(39).convertPxToMm(210)); // 63 mm estimated IPD
console.log(srgbToOklab(205, 165, 138)); // skin tone OKLab coordinates
```

## Run Tests

```bash
node --test
```

## Scope & Ethics

This package provides **educational, non-medical geometry and color-space utilities** for adult styling, photography, and browser-local computer vision demos. Estimated millimeter values from horizontal visible iris diameter (HVID) are approximations only and must never replace a clinical optometrist measurement.

See the full 478-landmark browser-local implementation and scientific guides at [thefaceratio.com](https://thefaceratio.com/guides/golden-ratio-face-science-explained).

## License

MIT © 2026 rockyyang
