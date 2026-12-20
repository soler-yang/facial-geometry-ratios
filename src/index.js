/**
 * facial-geometry-ratios — Pure ESM reference implementations of published
 * craniofacial anthropometry and perceptual OKLab color formulas.
 *
 * Non-medical educational math library grounded in peer-reviewed literature:
 * - Farkas, L. G. (1994). Anthropometry of the Head and Face (2nd ed.).
 * - Pallett, P. M., Link, S., & Lee, K. (2010). Vision Research, 50(2), 149-154.
 * - Ricketts, R. M. (1957). The Angle Orthodontist.
 * - Rüfer, F., Schröder, A., & Erb, C. (2005). Cornea, 24(3), 259-261.
 * - Ottosson, B. (2020). A Perceptual Color Space for Image Processing (OKLab).
 */

export const PHI = 1.618033988749895;
export const MEAN_HVID_MM = 11.7;

/**
 * Euclidean distance between two 2D (or 3D) points.
 * @param {{x: number, y: number, z?: number}} a
 * @param {{x: number, y: number, z?: number}} b
 * @returns {number}
 */
export function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Percentage closeness of an observed ratio to a target (default golden ratio φ = 1.618).
 * Returns 100 for an exact match and linearly decays to 0 at 100% relative error.
 * @param {number} observed
 * @param {number} [target=PHI]
 * @returns {number}
 */
export function ratioCloseness(observed, target = PHI) {
  if (!Number.isFinite(observed) || !Number.isFinite(target) || target <= 0 || observed <= 0) {
    return 0;
  }
  const relError = Math.abs(observed - target) / target;
  return Math.max(0, Math.min(100, (1 - relError) * 100));
}

/**
 * Farkas (1994) vertical facial thirds: hairline->glabella, glabella->subnasale, subnasale->menton.
 * Accepts positive segment lengths (px or mm) and returns percentage shares summing to 100.
 * @param {number} upper
 * @param {number} mid
 * @param {number} lower
 */
export function facialThirds(upper, mid, lower) {
  if (upper <= 0 || mid <= 0 || lower <= 0) {
    throw new RangeError("All facial third segments must be positive numbers.");
  }
  const total = upper + mid + lower;
  const upperPct = (upper / total) * 100;
  const midPct = (mid / total) * 100;
  const lowerPct = (lower / total) * 100;
  const maxDeviation = Math.max(
    Math.abs(upperPct - 33.3333),
    Math.abs(midPct - 33.3333),
    Math.abs(lowerPct - 33.3333)
  );
  return {
    upperPct: Number(upperPct.toFixed(2)),
    midPct: Number(midPct.toFixed(2)),
    lowerPct: Number(lowerPct.toFixed(2)),
    maxDeviationPct: Number(maxDeviation.toFixed(2)),
  };
}

/**
 * Neoclassical Rule of Fifths horizontal balance across five facial segments.
 * @param {[number, number, number, number, number]} segments
 */
export function ruleOfFifths(segments) {
  if (!Array.isArray(segments) || segments.length !== 5 || segments.some((v) => v <= 0)) {
    throw new RangeError("Expected 5 positive horizontal segment widths.");
  }
  const total = segments.reduce((acc, v) => acc + v, 0);
  const percentages = segments.map((v) => Number(((v / total) * 100).toFixed(2)));
  const balanceScore = Math.max(
    0,
    100 - (segments.reduce((acc, v) => acc + Math.abs((v / total) * 100 - 20), 0) * 1.25)
  );
  return {
    percentages,
    balanceScore: Number(balanceScore.toFixed(1)),
  };
}

/**
 * Facial Width-to-Height Ratio (fWHR): bizygomatic width / upper facial height (glabella to upper lip).
 * @param {number} bizygomaticWidth
 * @param {number} upperFaceHeight
 */
export function facialWidthToHeightRatio(bizygomaticWidth, upperFaceHeight) {
  if (bizygomaticWidth <= 0 || upperFaceHeight <= 0) {
    throw new RangeError("Widths and heights must be positive.");
  }
  return Number((bizygomaticWidth / upperFaceHeight).toFixed(3));
}

/**
 * Pallett, Link & Lee (2010) empirical "new golden" ratios:
 * - vertical eye-to-mouth / face length ≈ 0.36
 * - inter-ocular distance / face width ≈ 0.46
 * @param {{eyeToMouth: number, faceLength: number, interPupillary: number, faceWidth: number}} m
 */
export function pallettEmpiricalRatios({ eyeToMouth, faceLength, interPupillary, faceWidth }) {
  if (eyeToMouth <= 0 || faceLength <= 0 || interPupillary <= 0 || faceWidth <= 0) {
    throw new RangeError("All facial measurements must be positive.");
  }
  const verticalRatio = eyeToMouth / faceLength;
  const horizontalRatio = interPupillary / faceWidth;
  return {
    verticalRatio: Number(verticalRatio.toFixed(3)),
    verticalClosenessPct: Number(ratioCloseness(verticalRatio, 0.36).toFixed(1)),
    horizontalRatio: Number(horizontalRatio.toFixed(3)),
    horizontalClosenessPct: Number(ratioCloseness(horizontalRatio, 0.46).toFixed(1)),
  };
}

/**
 * Canthal tilt angle in degrees (positive = outer canthus higher than inner canthus in upright image coords).
 * Assumes standard screen coordinates where y increases downward.
 * @param {{x: number, y: number}} innerCanthus
 * @param {{x: number, y: number}} outerCanthus
 */
export function canthalTiltDeg(innerCanthus, outerCanthus) {
  const dx = Math.abs(outerCanthus.x - innerCanthus.x);
  if (dx === 0) {
    throw new RangeError("Inner and outer canthus points cannot share the same x coordinate.");
  }
  // y decreases upward in standard image space
  const dyUp = innerCanthus.y - outerCanthus.y;
  const deg = (Math.atan2(dyUp, dx) * 180) / Math.PI;
  let classification = "neutral";
  if (deg >= 2.0) classification = "positive";
  else if (deg <= -1.0) classification = "negative";
  return {
    degrees: Number(deg.toFixed(2)),
    classification,
  };
}

/**
 * Ricketts (1957) E-Line signed perpendicular distance from a lip point to the pronasale->pogonion plane.
 * Positive values indicate projection anterior to the line; negative values sit posterior to the line.
 * Assumes profile faces right (+x anterior). Flip sign if profile faces left.
 * @param {{x: number, y: number}} pronasale
 * @param {{x: number, y: number}} pogonion
 * @param {{x: number, y: number}} lipPoint
 * @param {boolean} [facingRight=true]
 */
export function rickettsELineOffset(pronasale, pogonion, lipPoint, facingRight = true) {
  const vx = pogonion.x - pronasale.x;
  const vy = pogonion.y - pronasale.y;
  const len = Math.hypot(vx, vy);
  if (len === 0) {
    throw new RangeError("Pronasale and pogonion points must differ.");
  }
  // Normal pointing forward (+x when pogonion is below pronasale)
  const cross = (lipPoint.x - pronasale.x) * vy - (lipPoint.y - pronasale.y) * vx;
  const signed = (cross / len) * (facingRight ? 1 : -1);
  return Number(signed.toFixed(2));
}

/**
 * Estimate pixel-to-millimeter scale using human mean horizontal visible iris diameter
 * (Rüfer, Schröder & Erb 2005: 11.7 mm ± 0.5 mm).
 * Non-clinical estimate only; never substitute for an optometrist's prescription measurement.
 * @param {number} irisWidthPx
 * @param {number} [hvidMm=MEAN_HVID_MM]
 */
export function hvidPixelsToMm(irisWidthPx, hvidMm = MEAN_HVID_MM) {
  if (!Number.isFinite(irisWidthPx) || irisWidthPx <= 0) {
    throw new RangeError("Measured iris pixel width must be positive.");
  }
  const mmPerPx = hvidMm / irisWidthPx;
  return {
    mmPerPx: Number(mmPerPx.toFixed(5)),
    convertPxToMm: (px) => Number((px * mmPerPx).toFixed(2)),
  };
}

/**
 * Convert sRGB channel [0..255] to linear RGB [0..1].
 * @param {number} channel255
 */
export function srgbToLinear(channel255) {
  const c = Math.max(0, Math.min(255, channel255)) / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Convert sRGB [0..255] to Björn Ottosson (2020) OKLab perceptual color space {L, a, b, chroma, hueDeg}.
 * @param {number} r
 * @param {number} g
 * @param {number} b
 */
export function srgbToOklab(r, g, b) {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const okB = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const chroma = Math.hypot(a, okB);
  let hueDeg = (Math.atan2(okB, a) * 180) / Math.PI;
  if (hueDeg < 0) hueDeg += 360;

  return {
    L: Number(L.toFixed(5)),
    a: Number(a.toFixed(5)),
    b: Number(okB.toFixed(5)),
    chroma: Number(chroma.toFixed(5)),
    hueDeg: Number(hueDeg.toFixed(2)),
  };
}
