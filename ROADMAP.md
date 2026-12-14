# AirCanvas roadmap

## Camera-driven avatar mode

The first version is available through **Avatar** in the studio. The original fox uses local face, hand and upper-body landmarks. It supports a camera-free preview, a neutral pose, three coats and backgrounds, framing adjustments, expression gain and a low-power setting. See [Avatar mode](docs/USAGE.md#avatar-mode) for setup and limitations.

## Next checks and improvements

- Run an extended OBS Virtual Camera and Teams session on a physical laptop. Compare latency and frame pacing with low power on and off.
- Test winks, speech and side views in varied lighting and with glasses. Tune calibration and expression ranges using those observations.
- Refine wrist and elbow motion when hands cross, leave the camera frame or cover the face. Keep the drawing fingertip aligned with the ink.
- Explore additional original characters with the same tracking inputs.

**Privacy requirement** — Keep camera frames local. While Avatar is selected, never show the raw feed during startup, switching cameras, tracking loss, model failure, or recovery. Continue to test the separate output window and saved frames.
