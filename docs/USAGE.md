# Presenting with AirCanvas

## Set up a call

1. Run `npm start` and open [the studio](http://127.0.0.1:8000). Click **Start camera**. In **Settings**, choose the physical webcam. Selecting OBS Virtual Camera here could create a video feedback loop.
2. Pick a capture layout. For one screen, **Present** or **F** hides the controls and requests full screen. For a private toolbar, choose **Settings → Open OBS output** and capture the **AirCanvas Output** window. Double-click that window or press **F** inside it for full screen.
3. In OBS, add a window capture of the chosen browser window. On Mac, use [macOS Screen Capture](https://obsproject.com/kb/macos-screen-capture-source) with **Window Capture** as the method. Turn off **Show cursor**. If necessary, enable the option to show full-screen and hidden windows. Crop any remaining browser chrome and fit the image to the scene.
4. Check the OBS preview. Use a landscape studio close to the output aspect ratio, ideally 16:9. The separate output fills its window by cropping the edges when aspect ratios differ. Keep important marks away from the edges.
5. In OBS, click [Start Virtual Camera](https://obsproject.com/kb/virtual-camera-guide). In [Teams device settings](https://support.microsoft.com/en-us/teams/calls-devices/manage-your-call-settings-in-microsoft-teams), choose **OBS Virtual Camera** under **Video settings → Camera**. Keep your usual microphone selected. Turn off Teams backgrounds and blur if they obscure ink.
6. Type a short label like TEST and check that it reads correctly in OBS. AirCanvas mirrors the webcam by default and keeps lettering readable. Avoid flipping the entire image in OBS. If only your Teams preview reads backward, check the Teams self-view mirror setting.

Keep the studio open and visible for hand processing. Focus the studio for tool shortcuts. The separate window follows the studio's background, ink and reactions. It excludes menus, editor controls and the hand reticle. Live strokes and recognized letters are visible as you work. Typed labels appear in the separate window when committed.

For a normal camera shot, press **C** to clear ink and **G** to pause active tracking. When finished, stop the OBS virtual camera and click **Stop camera** in AirCanvas. Closing the output window alone leaves the studio running.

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
