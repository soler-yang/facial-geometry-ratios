import test from "node:test";
import assert from "node:assert/strict";
import {
  PHI,
  distance,
  ratioCloseness,
  facialThirds,
  ruleOfFifths,
  facialWidthToHeightRatio,
  pallettEmpiricalRatios,
  canthalTiltDeg,
  rickettsELineOffset,
  hvidPixelsToMm,
  srgbToOklab,
} from "../src/index.js";

test("golden ratio closeness returns 100 at exact phi", () => {
  assert.equal(ratioCloseness(PHI, PHI), 100);
  assert.ok(ratioCloseness(1.5, PHI) > 92);
  assert.equal(ratioCloseness(-1, PHI), 0);
});

test("distance handles 2D and 3D points", () => {
  assert.equal(distance({ x: 0, y: 0 }, { x: 3, y: 4 }), 5);
  assert.equal(distance({ x: 0, y: 0, z: 0 }, { x: 0, y: 3, z: 4 }), 5);
});

test("facialThirds sums to 100% and computes deviation", () => {
  const res = facialThirds(100, 100, 100);
  assert.equal(res.upperPct, 33.33);
  assert.equal(res.midPct, 33.33);
  assert.equal(res.lowerPct, 33.33);
  assert.ok(res.maxDeviationPct < 0.01);
});

test("ruleOfFifths returns perfect 100 score for equal fifths", () => {
  const res = ruleOfFifths([20, 20, 20, 20, 20]);
  assert.deepEqual(res.percentages, [20, 20, 20, 20, 20]);
  assert.equal(res.balanceScore, 100);
});

test("fWHR and Pallett empirical ratios match expected math", () => {
  assert.equal(facialWidthToHeightRatio(140, 75), 1.867);
  const p = pallettEmpiricalRatios({
    eyeToMouth: 36,
    faceLength: 100,
    interPupillary: 46,
    faceWidth: 100,
  });
  assert.equal(p.verticalClosenessPct, 100);
  assert.equal(p.horizontalClosenessPct, 100);
});

test("canthal tilt handles positive, neutral and negative angles", () => {
  const pos = canthalTiltDeg({ x: 100, y: 200 }, { x: 140, y: 196 });
  assert.equal(pos.classification, "positive");
  assert.ok(pos.degrees > 5 && pos.degrees < 6);

  const neg = canthalTiltDeg({ x: 100, y: 200 }, { x: 140, y: 204 });
  assert.equal(neg.classification, "negative");
  assert.ok(neg.degrees < -5);

  const neu = canthalTiltDeg({ x: 100, y: 200 }, { x: 140, y: 200 });
  assert.equal(neu.classification, "neutral");
});

test("Ricketts E-Line offset returns negative behind line and positive ahead", () => {
  const pronasale = { x: 100, y: 100 };
  const pogonion = { x: 100, y: 200 };
  assert.equal(rickettsELineOffset(pronasale, pogonion, { x: 96, y: 150 }, true), -4);
  assert.equal(rickettsELineOffset(pronasale, pogonion, { x: 102, y: 150 }, true), 2);
});

test("HVID 11.7 mm conversion estimates IPD accurately", () => {
  const scale = hvidPixelsToMm(39);
  assert.equal(scale.convertPxToMm(210), 63);
});

test("OKLab conversion matches pure white and pure black anchors", () => {
  const white = srgbToOklab(255, 255, 255);
  assert.ok(Math.abs(white.L - 1) < 0.001);
  assert.ok(white.chroma < 0.001);

  const black = srgbToOklab(0, 0, 0);
  assert.equal(black.L, 0);
  assert.equal(black.chroma, 0);
});
