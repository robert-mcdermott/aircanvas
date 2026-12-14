# AirCanvas roadmap

## Camera-driven avatar mode

Let a presenter replace their camera image with an expressive avatar while continuing to draw and use gestures. Keep the existing full-screen OBS workflow.

1. Prototype a local face tracker that estimates head rotation and facial expressions. Map head turns, blinking, smiles, brow movement and mouth opening onto an original rigged avatar.
2. Add an Avatar background next to Camera and Blackboard, with a neutral-pose calibration step. Keep labels, drawings, laser trails and reactions in front. Let the user adjust framing and expression strength.
3. Extend the rig to shoulders, arms and hands with pose and hand landmarks. Align the drawing fingertip with the ink cursor.
4. Test sustained tracking and rendering alongside OBS. Measure lag and dropped frames, especially on laptops. Support reduced detail when necessary.

**Privacy and reliability** — Process camera frames locally. On tracking loss, ease back to a neutral pose. If assets fail or the camera disconnects, show a safe placeholder. Never reveal the real feed in avatar mode, even during startup, recovery or scene changes.

**Ready when** a presenter can speak, blink, turn, point, draw and trigger effects in a Teams call with readable ink and no studio controls or raw camera frames visible in the OBS output.
