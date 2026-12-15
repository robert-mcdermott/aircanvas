# Presenting with AirCanvas

## Set up a call

1. Run `npm start` and open [the studio](http://127.0.0.1:8000). For a real video feed, click **Start camera**. To stay behind an avatar from the beginning, choose **Avatar → Track me** instead. In **Settings**, choose the physical webcam. Selecting OBS Virtual Camera here could create a video feedback loop.
2. Pick a capture layout. For one screen, **Present** or **F** hides the controls and requests full screen. For a private toolbar, choose **Settings → Open OBS output** and capture the **AirCanvas Output** window. Double-click that window or press **F** inside it for full screen.
3. In OBS, add a window capture of the chosen browser window. On Mac, use [macOS Screen Capture](https://obsproject.com/kb/macos-screen-capture-source) with **Window Capture** as the method. Turn off **Show cursor**. If necessary, enable the option to show full-screen and hidden windows. Crop any remaining browser chrome and fit the image to the scene.
4. Check the OBS preview. Use a landscape studio close to the output aspect ratio, ideally 16:9. The separate output fills its window by cropping the edges when aspect ratios differ. Keep important marks away from the edges.
5. In OBS, click [Start Virtual Camera](https://obsproject.com/kb/virtual-camera-guide). In [Teams device settings](https://support.microsoft.com/en-us/teams/calls-devices/manage-your-call-settings-in-microsoft-teams), choose **OBS Virtual Camera** under **Video settings → Camera**. Keep your usual microphone selected. Turn off Teams backgrounds and blur if they obscure ink.
6. Type a short label like TEST and check that it reads correctly in OBS. AirCanvas mirrors the webcam by default and keeps lettering readable. Avoid flipping the entire image in OBS. If only your Teams preview reads backward, check the Teams self-view mirror setting.

Keep the studio open and leave **AirCanvas Output** visible, ideally on a second display. Teams can have keyboard focus. Focus the studio for shortcuts. The separate window follows the studio's background, ink and reactions. It excludes menus, editor controls and the hand reticle. Live strokes and recognized letters are visible as you work. Typed labels appear in the separate window when committed.

For a normal camera shot, press **C** to clear ink and **G** to pause active tracking. When finished, stop the OBS virtual camera and click **Stop camera** in AirCanvas. Closing the output window alone leaves the studio running.

### If the picture freezes

Open **Settings** in the studio. Below **Open OBS output**, AirCanvas shows the browser's camera playback or avatar drawing rate and the most recent interruption while that output window has been open. The rate describes the browser only. An avatar can still animate at rest when tracking is lost, so check **Avatar → Tracking face** too.

1. Move your head and compare **AirCanvas Output**, the OBS preview and the meeting preview. If the output is frozen, bring it back into view. AirCanvas uses the visible output window to drive tracking and animation when the studio is hidden. If both windows are hidden, the [browser can throttle timers](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) or stop painting. Keep the captured window unminimized.
2. If camera playback pauses, AirCanvas tries to resume the existing stream. If **Camera input stalled** persists, check the physical camera and stop and restart it in the studio. To reduce load, try **G** to pause hand tracking, **Avatar → Low power** for avatars, and a 1280 × 720 OBS scene at 30 fps.
3. If the output moves but OBS is frozen, reselect **AirCanvas Output** in the OBS capture source. On macOS use **macOS Screen Capture → Window Capture**. If the OBS preview moves but the meeting is frozen, restart the OBS virtual camera and reselect it in the meeting app.

## Avatar mode

Open **Avatar** and select a portrait. AirCanvas remembers the character and each style in this browser. Switching portraits keeps the current neutral pose, backdrop, framing and annotations.

| Avatar | Style |
| --- | --- |
| Fox | Ember, Arctic or Midnight coat |
| Presenter | Collared dress shirt in azure, sky blue or navy |
| Burnt Peanut | Spinning propeller cap or cowboy hat and poncho |
| Robot | Aqua, amber or violet lights that respond to mouth movement |

1. Select a character. With the camera off, **Try motion** plays a scripted sample. If the camera is already running, the avatar takes over immediately.
2. Click **Track me** and grant camera access. Look straight ahead with your eyes open, mouth relaxed and shoulders visible. Once the panel reports **Tracking face**, click **Set neutral pose**. Repeat after moving your camera. Calibration lasts until you change scenes or restart the camera.
3. Turn, nod, lean, blink, smile, raise a brow and speak. The mouth follows visible jaw and lip movements. The app does not capture audio. The rate in the panel counts face detections, independently of the OBS video frame rate.
4. Choose a style and backdrop. Adjust **Expression** for more or less exaggeration and **Size** and **Position** to leave room for notes. The fingertip follows camera coordinates even when you reposition the avatar. Keep your hand clear of your face and use the mirror setting that feels natural.
5. Close the panel to draw. **G** pauses detailed hand tracking and drawing gestures while face tracking continues. **Low power** lowers resolution and tracking frequency and skips shoulder and elbow detection. Raise one hand at a time for predictable pen control.
6. Use **Settings → Open OBS output** or **Present** as usual. **Stop camera** leaves the avatar in preview mode. To deliberately show real video, choose **Camera** from the scene menu.

The avatar is an illustrated upper-body rig. Its arms are estimates when elbows or wrists are out of frame. Hand occlusion or extreme head turns can interrupt tracking. When the face disappears, the avatar eases to rest. While Avatar is selected, the camera stays hidden and the OBS window receives the rendered avatar. The PNG export also uses the rendered avatar. The tracker loads local models and keeps the neutral pose in memory.

[Watch the fox motion preview](images/avatar-motion.mp4)

### Replace the avatar background in OBS

1. Open **Avatar → Backdrop** and choose **Chroma Green** under **OBS Chroma Key**. Green works well with the Presenter’s blue shirt. The other presets are **Chroma Blue** and **Chroma Magenta**. For any other shade, choose **Custom color** and click the swatch.
2. Capture **AirCanvas Output** in OBS. Put your replacement image or video below the AirCanvas source in the source list.
3. Add a [Chroma Key filter](https://obsproject.com/kb/chroma-key-filter) to the AirCanvas source. Set **Key Color Type** to the matching preset, or choose **Custom** and enter the displayed hex value. The [OBS presets](https://github.com/obsproject/obs-studio/blob/master/plugins/obs-filters/chroma-key-filter.c) use green `#00FF00`, blue `#0099FF` and magenta `#FF00FF`.
4. If parts of your ink or avatar disappear, reduce **Similarity** or switch to a color you aren't using. Dimming pauses on key backgrounds so the color stays uniform. Choose **Studio** to restore the gradient and previous dim setting.

## Get steadier ink

Use one hand with the wrist and fingertips visible against a contrasting background. Keep the hand roughly parallel to the camera and leave room around the edges of the shot. Use **Gestures** to change the input method.

| Method | Start drawing | Stop drawing |
| --- | --- | --- |
| Pinch | Touch thumb and index finger | Separate the fingertips |
| Point | Extend only your index finger | Open your hand |
| Space key | Aim with your index finger and hold Space | Release Space |

For precise starts and stops, try **Space key** first. Turn up stabilization for shaky lines or turn it down if the ink lags behind your hand. In Pinch or Space key mode, enable **Point to select tools** to choose a toolbar item or color by holding your index finger over it for about a second. Move away before selecting again. This works with the studio controls visible.

## Diagrams and writing

- **Pen** smooths ink. Finish a shape in one continuous stroke. For a single-stroke arrow, draw the shaft to the tip, one wing, back to the tip, then the other wing. Turn off **Settings → Smart shapes** for freehand sketches.
- **Shapes** lets you drag out arrows, lines, rectangles, ellipses and triangles. Hold Shift while dragging with a mouse for a square or circle. **Fill shapes** adds a translucent interior.
- **Text** places a typed label. Click or pinch at the starting position, type and press Enter. Esc cancels. Choose a stroke size before placing a label to change the text size.
- **Air writing** uses printed A–Z or 0–9. Make the strokes of one character close together in time. The bar below the word counts down until recognition. Pause for the letter to appear, then start the next one. You can reuse the same part of the camera frame. The label starts at the first character.
- Adjust **Letter pause** if a character is split or two letters merge. Use Backspace to remove a stroke or the last character, or edit the word field. Click **Space** to separate words, especially when the keyboard space bar controls drawing. Press Enter or click the checkmark to place the label. Switching to another tool also commits it.
- Letter recognition is a best guess from stroke geometry. It does not read cursive or continuous sentences. For names, equations and longer labels, use **Text**.
- **Move** drags a mark. **Eraser** removes whole marks. **Undo** reverses a clear. Changing backgrounds carries over your marks and starts a fresh undo history. The demo illustration stays with the demo scene.
- **Laser pointer** creates a fading trail. With gesture effects enabled, hold a peace sign for confetti or a thumbs-up for likes for about a second. Relax the pose before repeating.

## Studio shortcuts

| Keys | Action |
| --- | --- |
| F / Esc | Toggle presentation / exit presentation |
| G | Pause or resume hand tracking with the camera on |
| P / H / L | Pen / highlighter / laser |
| S | Shapes, then cycle the shape |
| T / W | Typed label / air writing |
| V / E | Move / eraser |
| 1–7 | Pick a color from left to right |
| Z / Y | Undo / redo |
| C | Clear the canvas |
| B / K | Confetti / likes |
| ? | Show or hide shortcuts |

On a touchscreen, tap with two fingers to exit presentation mode. The camera is optional for mouse, pen and touch input. If tracking cannot start, try an updated desktop Chrome or Edge browser, allow camera access and check that another app is not holding the device.
