// One classic worker per enabled model. Each can run at its own rate without
// blocking the stroke stream or queueing stale camera frames.
let model, kind
async function load(config) {
  const vision = await import('../assets/vision/vision_bundle.mjs')
  const base = new URL('../assets/vision/vision_wasm_internal', self.location)
  kind = config.kind
  const [Task, file, options] = {
    face: [
      vision.FaceLandmarker,
      'face_landmarker',
      {
        numFaces: 1,
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
      },
    ],
    pose: [vision.PoseLandmarker, 'pose_landmarker_lite', { numPoses: 1 }],
    hand: [
      vision.HandLandmarker,
      'hand_landmarker',
      {
        numHands: config.twoHands ? 2 : 1,
        minHandDetectionConfidence: 0.6,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.55,
      },
    ],
  }[kind]
  model = await Task.createFromOptions(
    { wasmLoaderPath: base + '.js', wasmBinaryPath: base + '.wasm' },
    {
      baseOptions: { modelAssetPath: new URL('../assets/' + file + '.task', self.location).href },
      runningMode: 'VIDEO',
      ...options,
    },
  )
  postMessage({ ready: true })
}

function detect(frame, time) {
  const result = model.detectForVideo(frame, time)
  if (kind === 'hand') return result.landmarks
  if (kind === 'pose') return result.landmarks[0]?.slice(11, 17) || null
  const points = result.faceLandmarks[0]
  const matrix = result.facialTransformationMatrixes[0]?.data
  if (!points || !matrix) return null
  return {
    matrix,
    center: points[168],
    width: Math.hypot(points[454].x - points[234].x, points[454].z - points[234].z),
    scores: Object.fromEntries(result.faceBlendshapes[0].categories.map((c) => [c.categoryName, c.score])),
  }
}
self.onmessage = async ({ data }) => {
  try {
    if (data.kind) await load(data)
    else postMessage({ result: detect(data.frame, data.time) })
  } catch (error) {
    postMessage({ error: String(error) })
  } finally {
    data.frame?.close()
  }
}
