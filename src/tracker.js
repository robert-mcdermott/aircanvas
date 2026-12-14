// Classic worker for the MediaPipe WASM loader's importScripts call.
let model
async function load() {
  const { HandLandmarker } = await import('../assets/vision/vision_bundle.mjs')
  const base = new URL('../assets/vision/vision_wasm_internal', self.location)
  model = await HandLandmarker.createFromOptions(
    {
      wasmLoaderPath: base + '.js',
      wasmBinaryPath: base + '.wasm',
    },
    {
      baseOptions: { modelAssetPath: new URL('../assets/hand_landmarker.task', self.location).href },
      runningMode: 'VIDEO',
      numHands: 1,
      minHandDetectionConfidence: 0.6,
      minHandPresenceConfidence: 0.55,
      minTrackingConfidence: 0.55,
    },
  )
  postMessage({ ready: true })
}

self.onmessage = async ({ data }) => {
  try {
    if (data === 'load') await load()
    else {
      const result = model.detectForVideo(data.frame, data.time)
      postMessage({ hand: result.landmarks[0] || null })
    }
  } catch (error) {
    postMessage({ error: String(error) })
  } finally {
    data.frame?.close()
  }
}
