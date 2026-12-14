# AirCanvas

Draw on your camera feed during a call. Use one hand, a mouse, a stylus or a touchscreen. A separate output window lets OBS capture the picture while you keep the controls in front of you.

![AirCanvas studio with the demo presenter and a hand-drawn idea](docs/images/aircanvas-screenshot.png)

## Try it

With Node.js 18 or newer, run the following from the project directory.

```sh
npm start
```

Open [AirCanvas on localhost](http://127.0.0.1:8000) in desktop Chrome or Edge. The server listens on the local machine. No install, build, account or API key is required.

- **Explore** the demo with the mouse. Press **C** to clear the example, or choose **Blackboard** from the scene menu.
- **Start camera** and allow access. Pinch thumb and index finger together, move, then release. Try **Gestures → Draw with → Space key** for precise diagrams. Point your index finger and hold Space only while drawing.
- **Press G** to pause or resume hand tracking during a conversation. **C** clears ink and **Z** undoes the last edit.
- **Press F** for a clean full-screen picture. For a separate capture window, choose **Settings → Open OBS output**. See the [OBS and Teams guide](docs/USAGE.md).

## Avatar mode

Select **Avatar → Track me** to present as an animated fox. Look straight ahead and click **Set neutral pose**. The fox follows your head, eyes, brows, mouth and upper body while drawing and effects remain available. Try **Avatar → Try motion** with the camera off for a [six-second sample](docs/images/avatar-motion.mp4). See the [avatar guide](docs/USAGE.md#avatar-mode) for calibration and performance tips.

## Tools

The pen smooths strokes and recognizes lines, arrows, triangles, rectangles and ellipses. The shapes tool gives you explicit control. Move and erase whole marks, type labels, highlight a region, or draw attention with a fading laser trail. Hold a peace sign for confetti or give a thumbs-up for a burst of likes.

**Air writing** recognizes printed capitals and digits, one character at a time. Pause between letters, correct the preview and press Enter. Use typed labels for long sentences, lowercase or symbols.

## How it runs

Camera frames stay in the browser. The app requests video only. Each enabled MediaPipe tracker processes one frame at a time in a dedicated worker. Face and pose models load only for live avatar tracking. Shape and block-letter recognition use local geometry and templates. The app remembers selected preferences in browser storage. It keeps drawings in memory until you reload. Use **Save frame as PNG** for a local copy.

The page can also be served as static files over HTTPS. Include `index.html`, `styles.css`, `app.js`, `src/` and `assets/`. Serve JavaScript modules and WebAssembly with their proper MIME types. Camera tracking requires a secure context such as HTTPS or localhost and a browser supporting WebAssembly SIMD, workers and OffscreenCanvas.

Run `npm test` to exercise shape and letter recognition, camera projection, gestures, tracking loss and undo history. Tests also cover facial movement, calibration, mirroring, smoothing and two-hand ordering. See the [roadmap](ROADMAP.md) for remaining hardware checks.

## Credits

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.22-rc.20250304) version 0.10.22-rc.20250304, [Apache 2.0](assets/vision/LICENSE.txt). The app uses the SIMD runtime and Google's [Hand Landmarker model, float16 v1](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task), [Face Landmarker v1](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) and [Pose Landmarker Lite v1](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task).
- [Lucide](https://lucide.dev) icons from lucide-static 0.545.0, [license](assets/LICENSE-Lucide.txt).
- [DM Sans](assets/LICENSE-DM-Sans.txt) and [Caveat](assets/LICENSE-Caveat.txt) from Fontsource, SIL Open Font License.
- The demo presenter is an AI-generated still. The example drawing is rendered separately in the browser.
