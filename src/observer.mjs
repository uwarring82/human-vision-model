// Inputs describe light reaching the eye after any external optics.
// The caller owns exposure history, display encoding, optics and calibration.
const model = 'watson-yellott-2012-eq21';

function fields(value, names) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('Expected a record');
  }
  for (const key of Object.keys(value)) {
    if (!names.includes(key)) throw new TypeError('Unexpected field: ' + key);
  }
  for (const name of names) {
    if (!Object.hasOwn(value, name)) throw new TypeError('Missing field: ' + name);
  }
}

function positive(value, name) {
  if (!(Number.isFinite(value) && value > 0)) {
    throw new RangeError(name + ' must be finite and positive');
  }
  return value;
}

/**
 * Population estimate for a centred, uniform, circular adapting field.
 * Luminance in cd/m², angular diameter in degrees, age in years.
 * Calibrated callers must identify the calibration and report its uncertainty
 * (null when unknown). Synthetic callers must declare that explicitly.
 */
export function steadyPupil(stimulus) {
  const kind = stimulus?.kind;
  if (kind !== 'synthetic' && kind !== 'calibrated') {
    throw new TypeError('A synthetic or calibrated uniform field in cd/m² is required');
  }
  const names = ['kind', 'luminanceCdM2', 'diameterDeg', 'ageYears', 'eyes'];
  if (kind === 'calibrated') names.push('source', 'uncertaintyCdM2');
  fields(stimulus, names);
  const { luminanceCdM2, diameterDeg, ageYears, eyes, source, uncertaintyCdM2 } = stimulus;
  positive(luminanceCdM2, 'luminanceCdM2');
  positive(diameterDeg, 'diameterDeg');
  if (diameterDeg > 180) throw new RangeError('diameterDeg exceeds a hemisphere');
  if (!Number.isFinite(ageYears) || ageYears < 20 || ageYears > 83) {
    throw new RangeError('ageYears must be in [20, 83]');
  }
  if (eyes !== 1 && eyes !== 2) throw new RangeError('eyes must be 1 or 2');

  const warnings = [];
  if (kind === 'calibrated') {
    if (typeof source !== 'string' || !source.trim()) {
      throw new TypeError('Identify the calibration source');
    }
    if (uncertaintyCdM2 === null) warnings.push('Input luminance uncertainty unknown.');
    else if (!Number.isFinite(uncertaintyCdM2) || uncertaintyCdM2 < 0) {
      throw new RangeError('uncertaintyCdM2 must be nonnegative and finite, or null');
    }
  }
  if (diameterDeg < 0.4 || diameterDeg > 25.4) {
    warnings.push('Outside the 0.4°–25.4° field diameters studied by Stanley and Davies.');
  }
  if (luminanceCdM2 < 9 || luminanceCdM2 > 4400 || eyes !== 1 || diameterDeg !== 10) {
    warnings.push('The age correction extends beyond the original study, which used one eye, a 10° field and 9–4,400 cd/m².');
  }

  // Watson & Yellott (2012), Eqs. 10, 17, 19, 21. Use the rounded coefficients
  // printed in Eq. 21 consistently. Field area follows their planar convention.
  const fieldAreaDeg2 = positive(Math.PI * (diameterDeg / 2) ** 2, 'fieldAreaDeg2');
  const flux = positive(luminanceCdM2 * fieldAreaDeg2 * (eyes === 1 ? 0.1 : 1), 'flux');
  const x = positive(flux / 846, 'scaled flux') ** 0.41;
  const referenceMm = 7.75 - 5.75 * x / (x + 2);
  const diameterMm = referenceMm + (ageYears - 28.58) * (0.02132 - 0.009562 * referenceMm);
  return {
    kind, model, input: { ...stimulus }, fieldAreaDeg2, diameterMm,
    areaMm2: Math.PI * (diameterMm / 2) ** 2,
    modelUncertaintyMm: null, warnings
  };
}

/**
 * Area-weighted summary of disjoint angular patches on one relative scale.
 * No assumed correspondence to a uniform stimulus, pupil size or visibility.
 */
export function relativeField(patches) {
  if (!Array.isArray(patches) || patches.length === 0) {
    throw new TypeError('Provide at least one patch');
  }
  let fieldAreaDeg2 = 0;
  let weightedLight = 0;
  for (const patch of patches) {
    fields(patch, ['areaDeg2', 'relativeLuminance']);
    const { areaDeg2, relativeLuminance } = patch;
    positive(areaDeg2, 'areaDeg2');
    if (!Number.isFinite(relativeLuminance) || relativeLuminance < 0) {
      throw new RangeError('relativeLuminance must be finite and nonnegative');
    }
    fieldAreaDeg2 += areaDeg2;
    weightedLight += areaDeg2 * relativeLuminance;
  }
  if (!Number.isFinite(fieldAreaDeg2) || !Number.isFinite(weightedLight)) {
    throw new RangeError('Relative field overflow');
  }
  return { kind: 'relative', fieldAreaDeg2, meanRelativeLuminance: weightedLight / fieldAreaDeg2 };
}
