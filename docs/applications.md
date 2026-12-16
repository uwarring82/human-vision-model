# Applications and handoff · 16 December 2026

The shared boundary is light arriving at the eye. Each application owns its geometry, external optics, provenance and rendering. The model accepts neither display settings nor a simulation clock. The current [two synthetic examples](../examples/fields.mjs) test the arithmetic of a common relative scale. They do not read production data.

| Application | First comparison | Information still needed |
| --- | --- | --- |
| [Moon Twin #54](https://github.com/uwarring82/moon-twin/issues/54#issuecomment-7764542198) | At fixed UTC, compare two viewing histories ending on the same patch in Eagle’s shadow. Keep linear and logarithmic views at common exposure. | Angular luminance before camera compensation, visor configuration, scatter and light outside the central field |
| [Camera Archive #6](https://github.com/uwarring82/historical-camera-simulator/issues/6) | Apply the same relative patches to a mock Rolleiflex focusing screen. Keep film response, proof and export independent. | Scene calibration, finder transmission, angular extent, observer geometry |
| [Earth Phases #17](https://github.com/uwarring82/earth-phases/issues/17) | Preserve disk geometry and illuminated fraction when changing display scale. | Angular radiance across Earth, surrounding sky and ground, cloud assumptions |
| OneSky, future application | Compare the same star field after bright and dim observing histories. | Background sky luminance, angular and spectral response, detection criterion and independently measured thresholds |

## First shared test

On one synthetic linear scale, a 25 deg² patch at 1 and 75 deg² at 0.04 give mean 0.28. Four equal 25 deg² cells at 1, 0.04, 0.04 and 0.04 give the same answer. The test only checks weighting. It leaves the spatial arrangement, adaptation and observer response open.

## Next experiment

1. Preserve the angular light distribution, gaze, optical configuration and units at each time sample. Use elapsed observer seconds even with lunar UTC paused. Keep prior illumination explicit.
2. Select an independently sourced dynamic pupil model and separate observations for checking its response to step changes. Test initial conditions, darkening and brightening separately, latency, recovery and dependence on time step. Never fit a time constant to a narrative.
3. Treat retinal sensitivity and task visibility as separate outcomes. Compare the same final view after different histories. A change to the display curve must leave the underlying simulated observer state intact.
4. Record the model revision, data rights, sources, uncertainty and limitations with each result. A missing model must leave each application usable.

Engineering records can document optical losses and their validity intervals. Attributed testimony can motivate scenarios. [Apollo 11 at 109:27:13](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.step.html) is one example. Keep the live exchange and later debrief annotations distinct. Neither supplies a quantitative pupil measurement.
