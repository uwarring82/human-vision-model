# Human Vision Model

How much does a pupil change when the same observer looks at a larger patch of light? How much does adapting one eye instead of two change the result?

This small, dependency-free JavaScript model estimates the **steady-state pupil diameter** of an adult population for a centred, uniform, circular field. A separate function summarises relative light in a scene. It makes no pupil prediction. Both functions work in a browser and in Node.js.

**Research prototype · 0.1.0-dev.0** · [Scientific basis and limits](docs/model.md) · [Integration plan](docs/applications.md) · [Tests](test/observer.test.mjs) · [Next session](HANDOFF.md)

## Try it

Run from the repository root with Node.js 20 or newer. No installation or network connection is needed.

```sh
node --test
node examples/run.mjs
node tools/standalone.mjs > pupil.html
```

Open the generated `pupil.html` in a browser. Select **Figure 17** to reproduce the published example. Try changing the field size while holding luminance fixed. Each point is a separate equilibrium. Moving the slider quickly does not simulate the speed of the pupil reflex.

## Use the model

```js
import { steadyPupil, relativeField } from './src/observer.mjs';

const pupil = steadyPupil({
  kind: 'synthetic', luminanceCdM2: 1, diameterDeg: 60, ageYears: 40, eyes: 2
});
console.log(pupil.diameterMm.toFixed(3)); // 4.839
console.log(pupil.warnings);              // field size and age adjustment caveats

const scene = relativeField([
  { areaDeg2: 25, relativeLuminance: 1 },
  { areaDeg2: 75, relativeLuminance: 0.04 }
]);
console.log(scene.meanRelativeLuminance); // 0.28
```

The example is a check against [Watson & Yellott (2012), Figure 17](https://escholarship.org/content/qt4fh0726w/qt4fh0726w.pdf#page=10). Its agreement checks the transcription. It cannot establish an individual observer's pupil size, visual sensitivity or ability to see into a lunar shadow.

## Why this lives separately

[Moon Twin #54](https://github.com/uwarring82/moon-twin/issues/54#issuecomment-7764542198) asks what a visitor can see at the edge of Eagle's shadow. [Camera Archive #6](https://github.com/uwarring82/historical-camera-simulator/issues/6) asks what a photographer sees on a focusing screen. Both applications can describe light reaching the eye without embedding a display curve or film model in the physiology. [Earth Phases #17](https://github.com/uwarring82/earth-phases/issues/17) asks what extra observations an Earth-visibility prediction would need.

These are proposed applications. No application imports this prototype yet. The next experiment is to compare measured responses to two light histories with the same final field. There is no fitted temporal response, visor model or threshold of visibility in this version.

## Related

- [Moon Twin](https://github.com/uwarring82/moon-twin): a proposed user of this model, for the question of what a visitor can see at the edge of Eagle's shadow ([issue #54](https://github.com/uwarring82/moon-twin/issues/54)).
- [Earth Phases](https://github.com/uwarring82/earth-phases): its Earth views raise the question of what further observations a visibility prediction would need ([issue #17](https://github.com/uwarring82/earth-phases/issues/17)).
- [Camera Archive](https://github.com/uwarring82/historical-camera-simulator): a proposed application, for studying what a photographer sees on a focusing screen ([issue #6](https://github.com/uwarring82/historical-camera-simulator/issues/6)).
- OneSky (not public): a possible later user, for comparing one star field after bright and dim viewing.

None of these applications imports the model yet.

## Reuse

No licence has been selected for the original code or documentation. Public access alone does not grant a general redistribution licence. References retain their own terms. No publication to a package registry is configured.
