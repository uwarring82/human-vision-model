import { test } from 'node:test';
import assert from 'node:assert/strict';
import { steadyPupil, relativeField } from '../src/observer.mjs';
import { figure17, surfaceExample, finderExample } from '../examples/fields.mjs';

const base = Object.freeze({
  kind: 'synthetic', luminanceCdM2: 100, diameterDeg: 10, ageYears: 30, eyes: 2
});
const solve = changes => steadyPupil({ ...base, ...changes });
const close = (actual, expected, tolerance = 1e-12) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' vs ' + expected);

test('published calculator, Fig. 17, within half a printed digit', () => {
  const result = steadyPupil(figure17);
  close(result.diameterMm, 4.839, 0.0005);
  close(result.fieldAreaDeg2, 900 * Math.PI);
  assert.ok(result.warnings.some(w => w.includes('25.4')));
  assert.equal(result.modelUncertaintyMm, null);
});

test('analytic anchor at F = 846 and at the fitted reference age', () => {
  const result = solve({ luminanceCdM2: 846 / (25 * Math.PI), ageYears: 28.58 });
  close(result.diameterMm, 7.75 - 5.75 / 3);
  close(result.areaMm2, Math.PI * (result.diameterMm / 2) ** 2);
});

test('independent transcription checks, Eq. 21 precision', () => {
  close(solve().diameterMm, 4.527764066450327);
  close(solve({ eyes: 1 }).diameterMm, 5.822616625492499);
  close(solve({ eyes: 1, ageYears: 60 }).diameterMm, 4.777753628739285);
});

test('one eye gives a tenth of the effective flux and area scales with diameter squared', () => {
  close(solve({ eyes: 1 }).diameterMm, solve({ luminanceCdM2: 10 }).diameterMm);
  close(solve({ diameterDeg: 20, luminanceCdM2: 25 }).diameterMm, solve().diameterMm);
});

test('adult bounds, monotonicity and positive diameter across example controls', () => {
  for (const ageYears of [20, 40, 83]) for (const eyes of [1, 2]) {
    for (const diameterDeg of [0.4, 10, 25.4, 60]) {
      let last = Infinity;
      for (const luminanceCdM2 of [0.01, 1, 10, 100, 4400, 10000]) {
        const { diameterMm } = solve({ ageYears, eyes, diameterDeg, luminanceCdM2 });
        assert.ok(diameterMm > 0 && diameterMm < last);
        last = diameterMm;
      }
    }
  }
});

test('warnings describe extrapolation, without clipping input', () => {
  assert.deepEqual(solve({eyes: 1}).warnings, []);
  assert.equal(solve({eyes: 1, luminanceCdM2: 1}).warnings.length, 1);
  assert.equal(solve({diameterDeg: 0.2}).warnings.length, 2);
  assert.equal(solve({diameterDeg: 0.2}).input.diameterDeg, 0.2);
});

test('caller-declared calibration keeps the source and uncertainty explicit', () => {
  const data = { kind: 'calibrated', source: 'test fixture only', uncertaintyCdM2: 3 };
  const estimate = solve(data);
  assert.equal(estimate.input.source, data.source);
  assert.equal(estimate.input.uncertaintyCdM2, 3);
  assert.equal(estimate.modelUncertaintyMm, null);
  const unknown = solve({ ...data, uncertaintyCdM2: null });
  assert.ok(unknown.warnings.some(w => w.includes('unknown')));
  for (const edit of [{source: ' '}, {uncertaintyCdM2: -1}, {uncertaintyCdM2: NaN}]) {
    assert.throws(() => solve({ ...data, ...edit }));
  }
  assert.throws(() => solve({ kind: 'calibrated' }));
});

test('no implicit units, guessing of eyes, rendering parameters or extrapolation of age', () => {
  for (const change of [
    { ageYears: 19 }, { ageYears: 84 }, { ageYears: '40' }, { eyes: 0 }, { eyes: 3 },
    { diameterDeg: 0 }, { diameterDeg: 181 }, { diameterDeg: Number.MIN_VALUE },
    { luminanceCdM2: -1 }, { luminanceCdM2: 0 }, { luminanceCdM2: '1' },
    { luminanceCdM2: Infinity }, { luminanceCdM2: Number.MAX_VALUE }, { kind: 'relative' },
    { gain: 1 }, { displayCurve: 'log' }, { utc: 0 }
  ]) assert.throws(() => solve(change));
  for (const key of Object.keys(base)) {
    const copy = { ...base };
    delete copy[key];
    assert.throws(() => steadyPupil(copy));
  }
});

test('relative surface and finder examples agree without producing a physical pupil', () => {
  assert.deepEqual(surfaceExample(), finderExample());
  assert.deepEqual(surfaceExample(), {
    kind: 'relative', fieldAreaDeg2: 100, meanRelativeLuminance: 0.28
  });
  assert.throws(() => steadyPupil(surfaceExample()), /cd/);
});

test('relative fields preserve a black field and the supplied scale', () => {
  const patch = (areaDeg2, relativeLuminance) => ({areaDeg2, relativeLuminance});
  const mean = values => relativeField(values).meanRelativeLuminance;
  assert.equal(mean([patch(9, 0)]), 0);
  assert.equal(mean([patch(2, 2), patch(1, 5)]), 3);
  assert.equal(mean([patch(1, 50), patch(2, 20)]), 30);
  for (const input of [[], [patch(0, 1)], [patch(1, -1)], [patch(1, Infinity)],
    [patch(1, NaN)], [patch(3, Number.MAX_VALUE)], [{areaDeg2: 1, luminanceCdM2: 5}]]) {
    assert.throws(() => relativeField(input));
  }
});
