import { relativeField } from '../src/observer.mjs';

// Figure 17 in Watson & Yellott (2012). This is a calculation check.
export const figure17 = {
  kind: 'synthetic', luminanceCdM2: 1, diameterDeg: 60, ageYears: 40, eyes: 2
};

// Two mock adapters using the SAME synthetic relative scale. A surface
// sampler reports angular patches. A finder reports equal-area cells.
// These values are not measurements of Eagle or of a camera.
export function surfaceExample() {
  return relativeField([
    { areaDeg2: 25, relativeLuminance: 1 },
    { areaDeg2: 75, relativeLuminance: 0.04 }
  ]);
}

export function finderExample() {
  return relativeField([1, 0.04, 0.04, 0.04].map(relativeLuminance => ({
    areaDeg2: 25, relativeLuminance
  })));
}
