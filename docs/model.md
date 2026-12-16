# What the calculation means

## Source and convention

A. B. Watson and J. I. Yellott, [A unified formula for light-adapted pupil size](https://doi.org/10.1167/12.10.12), *Journal of Vision* **12**(10), 12, 1–16 (2012). [Open paper](https://escholarship.org/content/qt4fh0726w/qt4fh0726w.pdf). Checked 16 December 2026.

The model predicts an equilibrium population diameter. The adapting field is centred, uniform and circular. Only the adult expression is implemented. No individual tracking or clinical interpretation is supported.

| Input | Meaning |
| --- | --- |
| `kind` | `synthetic` for a chosen physical stimulus or `calibrated` for a caller-documented measurement |
| `luminanceCdM2` | Positive photopic luminance at the eye in cd/m² after external optics |
| `diameterDeg` | Positive angular diameter in degrees. The implementation excludes diameters above 180° as a geometric guard |
| `ageYears` | Simulated adult age, 20 through 83 inclusive, following Eq. 19 |
| `eyes` | Number of eyes adapted to this field, 1 or 2 |
| `source`, `uncertaintyCdM2` | Required for calibrated inputs. Give a traceable source and its nonnegative absolute luminance uncertainty or explicit `null` if unknown. Specify the uncertainty convention in the source |

The model records the input declaration. It cannot authenticate a calibration. Model uncertainty remains `null`, including for calibrated inputs. No uncertainty propagation is implied. Input warnings identify limits of the underlying experiments. They do not measure error.

## Equations

Follow Eqs. 10, 17, 19 and 21 on printed pages 3 and 6–8. The area convention is the paper's planar square-degree approximation. In particular a 60° disk has area 900π deg² in this formula. Substituting steradians changes the result.

```text
a = π (diameterDeg / 2)²
M = 0.1 for one adapted eye, 1 for two
F = luminanceCdM2 × a × M
x = (F / 846)^0.41
D₀ = 7.75 − 5.75 x / (x + 2)
D = D₀ + (ageYears − 28.58) (0.02132 − 0.009562 D₀)
A = π (D / 2)²
```

The constant 846 uses the same units as F, cd m⁻² deg². D is pupil diameter in mm and A is geometric pupil area in mm². The fitted reference age is 28.58 years. This implementation deliberately uses the printed precision of Eq. 21. Eq. 18 carries additional digits. Keep that distinction when comparing implementations.

## Verification and extrapolation

- [Figure 17, printed p. 9](https://escholarship.org/content/qt4fh0726w/qt4fh0726w.pdf#page=10) shows 4.839 mm for 1 cd/m², a 60° field, age 40 and binocular adaptation. The regression tolerance is half the last printed digit. Numerical agreement gives no physiological error bar.
- At F = 846 and the reference age, D = 7.75 − 5.75/3 mm. The independent analytic anchor and monocular, angular area and monotonicity checks are in [the test suite](../test/observer.test.mjs).
- The underlying Stanley and Davies field diameters ran from 0.4° to 25.4° (printed p. 3). The paper itself illustrates extension to a 60° field. This triggers a warning.
- The Winn et al. age data were monocular, at 10° and 9–4,400 cd/m² (printed p. 7). The unified equation generalises beyond those conditions. A warning marks that extension. Even a result without warnings has individual variability.
- Spectral effects, gaze and field position, nonuniformity, accommodation, the pupil reflex over time, retinal adaptation and brightness perception require separate evidence. See the discussion on printed pp. 10–12.

## Relative fields

`relativeField(patches)` accepts disjoint angular regions. Each has positive `areaDeg2` and nonnegative `relativeLuminance` on a common linear scale. The mean is the sum of area times relative luminance divided by total area. Weight pixels by angular coverage before aggregation. An encoded display value, absorbed sunlight in W/m² and a phase fraction are unsuitable inputs.

The result retains only field area and mean relative luminance. Many distributions share those two numbers. They cannot establish an equivalent uniform field or a pupil diameter. Passing this result to `steadyPupil` raises an error. Retain the original angular distribution and its calibration separately for future spatial models.
