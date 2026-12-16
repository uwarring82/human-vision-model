# Human Vision Model handoff · 16 December 2026

**Next task — [issue #1](https://github.com/uwarring82/human-vision-model/issues/1).** Can we test how two different light histories affect pupil diameter after the observer reaches the same final luminance? Start with a controlled light step. The first deliverable is a short feasibility assessment and a comparison plan that another person can reproduce.

## Resume from a known state

Fetch current `main`, check [open pull requests](https://github.com/uwarring82/human-vision-model/pulls) and read any new discussion on #1. At handoff, #1 was the only open issue and there were no open PRs. The last verified implementation before this documentation change was [`8fa726b`](https://github.com/uwarring82/human-vision-model/commit/8fa726b79ed86010a68350454463d8ad6809c387) with [passing CI](https://github.com/uwarring82/human-vision-model/actions/runs/49757693086). Compare any intervening changes before relying on these results.

From the repository root with Node.js 20 or newer, run the following offline.

```sh
node --test
node examples/run.mjs
node tools/standalone.mjs > pupil.html
```

- All 10 [tests](test/observer.test.mjs) passed. The [examples](examples/fields.mjs) returned **4.839 mm** for Watson & Yellott’s Figure 17 and a relative mean of **0.28** over 100 deg² for each mock scene.
- Open the generated page. **Figure 17** should show 4.839 mm with extrapolation warnings. **Reset** should restore 4.53 mm. The [workflow](.github/workflows/observer.yml) checks the build. Browser interactions were checked separately in Chromium at widths of 320, 390 and 1280 pixels.

## First investigation for #1

| Starting point | What to check |
| --- | --- |
| [Pamplona et al. (2009), §5.2, Eqs. 16–17](https://www.npsg.uwaterloo.ca/resources/docs/a106-pamplona.pdf#page=5) | Candidate dynamic model. Trace the stimulus units, latency, integration step and equilibrium assumptions. It uses Moon and Spencer for the reference observer. Substituting Watson & Yellott would change the model. |
| [Coutinho et al. (2025), Figs. 1–2 and Methods](https://doi.org/10.1162/jocn_a_02296) · [reported OSF archive](https://osf.io/vrch6/) | Candidate measurements. Check which transitions share a final luminance. The 32° × 25° screen included a fixation dot, steps lasted 5.2 s, and the age range included 19. Assess geometry, duration and age eligibility explicitly. |

These are leads. The raw files, reuse terms and independence from model development remain unverified. No dynamic model has been selected or fitted.

1. Record source versions, file identifiers, rights, calibration, sampling, timing, adaptation history, blink exclusions and measurement uncertainty. Check for overlap with data used to derive parameters. Keep a record of what is unavailable.
2. Count usable transitions by starting and ending luminance. Pick a common endpoint approached from both directions if the data support it. Keep both eyes and repeated trials of each participant together when reserving participants for testing.
3. Before fitting, specify the split, the pre-step constant baseline, the equilibrium comparator, response-onset rule, diameter residuals in mm and timing residuals in seconds. Report constriction and dilation separately. Check whether the observation window supports a recovery estimate.
4. Leave a dated assessment in `docs/` linked to #1. State which comparison is feasible, what assumptions it needs and the next test. If evidence is insufficient, identify the missing measurement. Leave #1 open while its validation tasks remain.

## Preserve the scientific boundary

[The current API](src/observer.mjs) implements [adult equilibrium estimates](docs/model.md) for uniform circular fields, ages 20–83. Figure 17 checks equation transcription. Model uncertainty remains unknown. `relativeField` discards spatial structure. Its output cannot establish pupil size in millimetres. Pupil size alone cannot establish visibility.

[Moon Twin #54](https://github.com/uwarring82/moon-twin/issues/54#issuecomment-7764542198) and [Camera Archive #6](https://github.com/uwarring82/historical-camera-simulator/issues/6) are proposed consumers. Keep external optics and display curves in the applications. Future dynamics should use elapsed observer seconds and be invariant to frame rate and lunar clock speed. The [application notes](docs/applications.md) cover Earth Phases and OneSky. No application integration has shipped. The repository is public and the owner has yet to select a reuse licence.
