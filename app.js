import { bounds, clamp, distance, recognizeShape } from './src/geometry.js'
import { paint, hit, makeItem, moved, History } from './src/ink.js'
import { recognizeLetter } from './src/letters.js'
import { Avatar } from './src/avatar.js'
import { drawingFirst } from './src/rig.js'
import { HandInput, track } from './src/hands.js'
import { Dwell, preferences } from './src/controls.js'
import { Output } from './src/output.js'
import { effects } from './src/effects.js'

const $ = (id) => document.getElementById(id)
const icon = (name) => '<svg aria-hidden="true"><use href="./assets/icons.svg#' + name + '"></use></svg>'
const ink = $('ink'),
  ctx = ink.getContext('2d'),
  video = $('camera')
const editor = $('editor'),
  word = $('word')
const colors = {
  Mint: '#5af5cb',
  White: '#ffffff',
  Yellow: '#ffda54',
  Coral: '#ff716b',
  Pink: '#ff85ce',
  Violet: '#b392ff',
  Blue: '#61aeff',
}
const sizes = [3, 6, 11, 18]
const dwell = new Dwell()
preferences()
const output = new Output($('outputStatus'))
const avatar = new Avatar(output)
const fx = effects($('effects').getContext('2d'), Object.values(colors), output)
const tools = {
  move: ['Move', 'mouse-pointer-2', 'V'],
  pen: ['Pen', 'pencil', 'P'],
  marker: ['Highlighter', 'highlighter', 'H'],
  shape: ['Shapes', 'shapes', 'S'],
  text: ['Text', 'type', 'T'],
  write: ['Air writing', 'scan-text', 'W'],
  laser: ['Laser pointer', 'wand-sparkles', 'L'],
  eraser: ['Eraser', 'eraser', 'E'],
}
const shapes = {
  arrow: ['Arrow', 'arrow-up-right'],
  line: ['Line', 'minus'],
  rectangle: ['Rectangle', 'square'],
  ellipse: ['Ellipse', 'circle'],
  triangle: ['Triangle', 'triangle'],
}
const actions = {
  undo: ['Undo', 'undo-2', 'Z'],
  redo: ['Redo', 'redo-2', 'Y'],
  clear: ['Clear canvas', 'trash-2', 'C'],
}
let scene = 'demo',
  history = new History([{ type: 'demo' }])
let tool = 'pen',
  shape = 'arrow',
  color = colors.Mint,
  size = 6
let panel,
  toastTimer,
  draft,
  pointer,
  spaceHeld = false,
  presenting = false
let strokes = [],
  letterTimer,
  anchor,
  labelStyle
const hand = new HandInput()
const savedInk = document.createElement('canvas')
let cachedItems
let timerAnimation

function notify(message, duration = 3200) {
  if (presenting) return
  $('toast').textContent = message
  $('toast').hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('toast').hidden = true), duration)
}
function showPanel(id) {
  if (panel) $(panel).hidden = true
  panel = id
  if (id) $(id).hidden = false
  document
    .querySelectorAll('[data-panel]')
    .forEach((btn) => btn.setAttribute('aria-expanded', btn.dataset.panel === id))
  $('tip').hidden = true
  $('toast').hidden = true
}
function button(parent, id, name, content, click) {
  const b = document.createElement('button')
  b.id = id
  b.innerHTML = content
  b.setAttribute('aria-label', name)
  b.onclick = click
  $(parent).append(b)
  return b
}
function buildUI() {
  document.querySelectorAll('[data-icon]').forEach((svg) => {
    svg.innerHTML = '<use href="./assets/icons.svg#' + svg.dataset.icon + '"></use>'
    svg.setAttribute('aria-hidden', 'true')
  })
  document.querySelectorAll('[data-panel]').forEach((btn) => {
    btn.onclick = () => showPanel(btn.dataset.panel === panel ? null : btn.dataset.panel)
  })
  document.querySelectorAll('h2').forEach((h) => {
    const b = button(h.parentNode.id, 'close-' + h.parentNode.id, 'Close', icon('x'), () => showPanel())
    h.append(b)
  })
  for (const [id, [name, symbol, key]] of Object.entries({ ...tools, ...actions })) {
    if (id === 'undo') $('toolbar').append(document.createElement('hr'))
    const b = button('toolbar', id, name, icon(symbol), () => (id in tools ? choose(id, true) : action(id)))
    if (id === 'shape' || id === 'write') b.dataset.more = ''
    b.onmouseenter = () => {
      const box = b.getBoundingClientRect()
      const tip = $('tip')
      tip.style.left = box.right + 20 + 'px'
      tip.style.top = box.top + box.height / 2 + 'px'
      tip.innerHTML = name + '<kbd>' + key + '</kbd>'
      tip.hidden = !!panel
    }
    b.onmouseleave = () => ($('tip').hidden = true)
  }
  for (const [id, [name, symbol]] of Object.entries(shapes)) {
    button('shapeChoices', 'shape-' + id, name, icon(symbol) + name, () => {
      shape = id
      choose('shape')
    })
  }
  for (const [name, value] of Object.entries(colors)) {
    const b = button('colors', 'ink-' + name, name, '', () => {
      color = value
      sync()
    })
    b.title = name + ' (' + $('colors').children.length + ')'
    b.style.setProperty('--color', value)
  }
  sizes.forEach((value, i) => {
    const b = button('sizes', 'size-' + value, ['Fine', 'Medium', 'Bold', 'Extra bold'][i], '', () => {
      size = value
      sync()
    })
    b.style.setProperty('--width', [5, 9, 14, 20][i] + 'px')
    b.title = b.ariaLabel
  })
  for (const [name, , key] of [
    ...Object.values(tools),
    ...Object.values(actions),
    ['Present', '', 'F'],
    ['Gestures', '', 'G'],
    ['Next shape', '', 'S'],
    ['Confetti', '', 'B'],
    ['Likes', '', 'K'],
    ['Ink color', '', '1–7'],
    ['Shortcuts', '', '?'],
  ]) {
    $('commands').insertAdjacentHTML('beforeend', '<div>' + name + '<kbd>' + key + '</kbd></div>')
  }
  sync()
}

function sync() {
  const pressed = (id, yes) => $(id).setAttribute('aria-pressed', yes)
  Object.keys(tools).forEach((id) => pressed(id, id === tool))
  Object.keys(shapes).forEach((id) => pressed('shape-' + id, id === shape))
  Object.entries(colors).forEach(([name, v]) => pressed('ink-' + name, v === color))
  sizes.forEach((v) => pressed('size-' + v, v === size))
  $('shape').innerHTML = icon(tool === 'shape' ? shapes[shape][1] : 'shapes')
  $('undo').disabled = !history.past.length
  $('redo').disabled = !history.future.length
  $('clear').disabled = !history.items.length
  $('wordBar').hidden = tool !== 'write'
  ink.style.cursor = { move: 'grab', text: 'text' }[tool] || 'crosshair'
}

function choose(id, menu = false) {
  finish()
  if (tool === 'write' && id !== 'write') placeWord()
  if (!editor.hidden) finishText(true)
  tool = id
  const name = { shape: 'shapes', write: 'writing' }[id]
  showPanel(menu && panel !== name ? name : null)
  sync()
}
function action(id) {
  finish()
  showPanel()
  if (id === 'clear') {
    cancelWord()
    if (history.items.length) history.commit([])
  } else history[id]()
  sync()
  render()
}
function add(item) {
  history.commit([...history.items, makeItem(item)])
  sync()
  render()
}
function render() {
  ctx.clearRect(0, 0, innerWidth, innerHeight)
  // Rasterize committed marks once per edit. Live strokes only redraw their preview.
  const items = draft?.preview || history.items
  if (cachedItems !== items) {
    const base = savedInk.getContext('2d')
    base.clearRect(0, 0, innerWidth, innerHeight)
    for (const item of items) paint(base, item)
    cachedItems = items
  }
  ctx.drawImage(savedInk, 0, 0, savedInk.width, savedInk.height, 0, 0, innerWidth, innerHeight)
  for (const stroke of strokes) paint(ctx, stroke)
  if (draft?.ink) paint(ctx, makeItem(draft.ink))
  if (word.value && anchor) paint(ctx, makeItem(textItem(word.value, anchor, labelStyle)))
  output.copy('ink')
}
let previousWidth = innerWidth,
  previousHeight = innerHeight
function resize() {
  finish()
  const dpr = Math.min(devicePixelRatio, 2)
  cachedItems = null
  for (const canvas of [ink, savedInk, $('effects')]) {
    canvas.width = Math.round(innerWidth * dpr)
    canvas.height = Math.round(innerHeight * dpr)
    canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  hand.reset()
  if (anchor)
    anchor = { x: (anchor.x * innerWidth) / previousWidth, y: (anchor.y * innerHeight) / previousHeight }
  previousWidth = innerWidth
  previousHeight = innerHeight
  fx.cursor(null)
  avatar.resize()
  output.layout()
  output.background()
  render()
}

// Both tracked and pointer strokes use this path, including previews and history.
function begin(p, source) {
  if (draft || !editor.hidden) return
  showPanel()
  if (tool === 'text') return startText(p)
  draft = { source, start: p, last: p }
  if (tool === 'move') {
    draft.index = history.items.findLastIndex((i) => hit(ctx, i, p, true))
    return
  }
  if (tool === 'eraser') {
    draft.preview = history.items
    erase(p)
    return
  }
  if (tool === 'laser') return fx.laser(p, color, true)
  if (tool === 'write') {
    clearTimeout(letterTimer)
    timerAnimation?.cancel()
    if (!anchor) {
      anchor = p
      labelStyle = textStyle()
    }
  }
  draft.ink = {
    type: tool === 'shape' ? shape : tool,
    points: [p],
    color,
    size: tool === 'marker' ? size * 4 + 10 : tool === 'write' ? 4 : size,
    glow: $('glow').checked,
    fill: $('fill').checked,
  }
  extend(p)
}
function erase(p) {
  const i = draft.preview.findLastIndex((item) => hit(ctx, item, p, false))
  if (i >= 0) draft.preview = draft.preview.filter((_, j) => i !== j)
  render()
}
function extend(p, constrain = false) {
  const d = draft
  const a = d.start
  d.last = p
  if (tool === 'laser') return fx.laser(p, color, false)
  if (tool === 'eraser') return erase(p)
  if (tool === 'move') {
    if (d.index < 0) return
    d.preview = [...history.items]
    d.preview[d.index] = moved(history.items[d.index], p.x - a.x, p.y - a.y)
  } else if (tool === 'shape') {
    if (constrain && ['rectangle', 'ellipse'].includes(shape)) {
      const side = Math.max(Math.abs(p.x - a.x), Math.abs(p.y - a.y))
      p = { x: a.x + (p.x < a.x ? -side : side), y: a.y + (p.y < a.y ? -side : side) }
    }
    d.ink.points = shape === 'triangle' ? [{ x: (p.x + a.x) / 2, y: a.y }, { x: a.x, y: p.y }, p] : [a, p]
  } else if (distance(d.ink.points.at(-1), p) > 0.9) d.ink.points.push(p)
  render()
}
function finish(cancel = false) {
  if (!draft) return
  const d = draft
  draft = null
  if (!cancel && d.preview && d.preview !== history.items) history.commit(d.preview)
  if (!cancel && d.ink) {
    const item = d.ink
    if (tool === 'write') {
      if (item.points.length > 1) strokes.push(makeItem(item))
      if (strokes.length) {
        const delay = +$('delay').value
        timerAnimation = $('timer').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], delay)
        letterTimer = setTimeout(readLetter, delay)
      }
    } else if (
      !(tool === 'shape' && distance(d.start, d.last) < 5) &&
      !(d.source === 'hand' && item.points.length < 2)
    ) {
      if (tool === 'pen' && $('smart').checked) Object.assign(item, recognizeShape(item.points))
      add(item)
    }
  }
  sync()
  render()
}

const textStyle = () => ({ size: [28, 42, 58, 78][sizes.indexOf(size)], color })
function textItem(text, p, style) {
  ctx.font = '700 ' + style.size + 'px DM, sans-serif'
  const measured = ctx.measureText(text).width
  const width = Math.min(innerWidth - 16, measured)
  if (width < measured) style = { ...style, size: (style.size * width) / measured }
  return {
    type: 'text',
    text,
    ...style,
    width,
    points: [
      {
        x: clamp(p.x, 8, innerWidth - width - 8),
        y: clamp(p.y, style.size * 0.6, innerHeight - style.size * 0.6),
      },
    ],
  }
}
function startText(p) {
  anchor = p
  labelStyle = textStyle()
  editor.hidden = false
  editor.value = ''
  editor.style.color = color
  editor.style.fontSize = labelStyle.size + 'px'
  editor.oninput = () => {
    const item = textItem(editor.value, p, labelStyle)
    const width = Math.min(innerWidth - 16, Math.max(100, item.width + 30))
    editor.style.width = width + 'px'
    editor.style.left = Math.min(p.x - 6, innerWidth - width - 8) + 'px'
    editor.style.top = item.points[0].y - editor.offsetHeight / 2 + 'px'
  }
  editor.oninput()
  editor.focus()
}
function finishText(save) {
  if (editor.hidden) return
  editor.hidden = true
  editor.blur()
  if (save && editor.value.trim()) add(textItem(editor.value.trim(), anchor, labelStyle))
  anchor = null
}
function readLetter() {
  clearTimeout(letterTimer)
  timerAnimation?.cancel()
  if (!strokes.length) return
  const points = strokes.map((s) => s.points)
  if (!word.value) {
    const { x, y, h } = bounds(points.flat())
    anchor = { x, y: y + h / 2 }
  }
  if (word.value.length < 40) word.value += recognizeLetter(points, $('alphabet').value === 'numbers')
  strokes = []
  word.scrollLeft = word.scrollWidth
  render()
}
function cancelWord() {
  clearTimeout(letterTimer)
  timerAnimation?.cancel()
  strokes = []
  word.value = ''
  anchor = null
  render()
}
function placeWord() {
  readLetter()
  if (word.value.trim())
    add(
      textItem(
        word.value.trim(),
        anchor || { x: innerWidth * 0.35, y: innerHeight / 2 },
        labelStyle || textStyle(),
      ),
    )
  cancelWord()
}
$('accept').onclick = placeWord
$('cancel').onclick = cancelWord
$('space').onclick = () => {
  readLetter()
  word.value += ' '
}
$('alphabet').onchange = () => {
  word.placeholder = $('alphabet').value === 'letters' ? 'Print A–Z' : 'Print 0–9'
}
editor.onblur = () => finishText(true)
word.onfocus = readLetter
word.oninput = render

function releasePointer() {
  if (draft?.source === 'pointer') finish()
  pointer = undefined
}
ink.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) {
    if (presenting && e.pointerType === 'touch') togglePresent()
    return
  }
  if (draft?.source === 'hand') finish()
  if (document.activeElement === word) word.blur()
  if (panel) {
    showPanel()
    if (tool !== 'write' && tool !== 'shape') return
  }
  // Avoid the native canvas focus action blurring the editor we just opened.
  if (tool === 'text') {
    e.preventDefault()
    if (!editor.hidden) {
      finishText(true)
      return
    }
  }
  ink.setPointerCapture(e.pointerId)
  pointer = e.pointerId
  begin({ x: e.clientX, y: e.clientY }, 'pointer')
}
ink.onpointermove = (e) => {
  if (pointer === e.pointerId && draft?.source === 'pointer')
    extend({ x: e.clientX, y: e.clientY }, e.shiftKey)
}
ink.onpointerup = (e) => {
  if (pointer !== e.pointerId) return
  if (draft?.source === 'pointer') extend({ x: e.clientX, y: e.clientY }, e.shiftKey)
  releasePointer()
}
ink.onlostpointercapture = (e) => {
  if (pointer === e.pointerId) releasePointer()
}
document.addEventListener('pointerdown', (e) => {
  if (panel && e.target !== ink && !e.target.closest('.panel,[data-panel]')) showPanel()
})
window.addEventListener('resize', resize)
window.addEventListener('blur', () => {
  spaceHeld = false
  releasePointer()
  resetHand()
})

let stopWorker,
  cameraRequest = 0
function resetHand() {
  dwell.reset()
  if (draft?.source === 'hand') finish()
  hand.reset()
  fx.cursor(null)
}
let wrist
function handFrame(results) {
  const hands = drawingFirst(results, wrist)
  const landmarks = hands[0]
  wrist = landmarks?.[0]
  if (avatar.active) avatar.setHands(hands)

  const status = landmarks ? 'Hand detected' : 'Ready · Raise one hand into view'
  if ($('trackingStatus').textContent !== status) $('trackingStatus').textContent = status
  if (
    pointer !== undefined ||
    !editor.hidden ||
    document.activeElement === word ||
    (panel && !['writing', 'shapes'].includes(panel))
  ) {
    resetHand()
    return
  }
  const method = $('method').value
  const result = hand.update(
    landmarks,
    {
      vw: video.videoWidth,
      vh: video.videoHeight,
      w: innerWidth,
      h: innerHeight,
      mirror: $('mirror').checked,
      steady: +$('steady').value,
      method,
      space: spaceHeld,
      reactions: $('reactions').checked,
    },
    performance.now(),
  )
  if (!result) return
  const { pos, down, trigger, show } = result
  if (avatar.active && pos) avatar.setHands(hands, pos)
  const aiming =
    !document.hidden &&
    !presenting &&
    method !== 'point' &&
    $('dwell').checked &&
    result.pointing &&
    !down &&
    !draft
  dwell.update(aiming ? pos : null)
  if (trigger) fx.burst(trigger, pos)
  if (!down) {
    if (draft?.source === 'hand') finish()
  } else if (!draft) begin(pos, 'hand')
  else extend(pos)
  fx.cursor(show && (!presenting || down || tool === 'laser') ? { ...pos, color, down } : null)
}
function setTracking(on) {
  stopWorker?.()
  stopWorker = undefined
  resetHand()
  wrist = null
  avatar.setHands([])
  const enabled = on && liveCamera()
  $('tracking').checked = enabled
  $('gestureButton').classList.toggle('on', enabled)
  $('trackingStatus').textContent = !liveCamera()
    ? 'Turn on your camera to use gestures.'
    : enabled
      ? 'Loading local tracker…'
      : 'Tracking paused. Press G to enable.'
  if (!enabled) {
    spaceHeld = false
    return
  }
  function failed(error) {
    console.error('Hand tracking:', error)
    setTracking(false)
    $('trackingStatus').textContent = 'Tracking failed. Try Chrome or Edge with WebAssembly SIMD support.'
    notify('Tracking unavailable. Mouse and touch still work.')
  }
  try {
    stopWorker = track(video, handFrame, failed, { frames: output.frames, twoHands: avatar.active })
  } catch (error) {
    failed(error)
  }
}
$('tracking').onchange = () => {
  if (!liveCamera()) startCamera(true)
  else setTracking($('tracking').checked)
}
$('dwell').onchange = () => {
  $('dwellLabel').hidden = $('method').value === 'point'
  $('dwellHelp').hidden = $('dwellLabel').hidden || !$('dwell').checked
}
$('method').onchange = () => {
  resetHand()
  $('dwell').onchange()
  $('how').textContent = {
    pinch: 'Touch thumb and index finger to draw. Separate them to lift the pen.',
    point: 'Extend only your index finger to draw. Open your hand to stop.',
    space: 'Aim with your index finger. Hold Space to draw and release to stop.',
  }[$('method').value]
}
$('method').onchange()
$('mirror').onchange = () => {
  video.classList.toggle('mirror', $('mirror').checked)
  output.background()
  resetHand()
}
$('mirror').onchange()
function updateBackdrop() {
  const preset = scene === 'avatar' ? $('backdrop').value : ''
  const custom = preset === 'custom'
  const color = custom ? $('customKey').value : preset.startsWith('#') ? preset : ''
  $('keyDetails').hidden = !color
  $('keyHex').textContent = color.toUpperCase()
  $('customKey').hidden = !custom
  $('keySwatch').hidden = custom
  $('keySwatch').style.backgroundColor = color
  // Keep the exact key RGB on every output without losing the user's dim setting.
  avatar.keyColor = color
  $('dim').disabled = !!color
  $('shade').style.opacity = color ? 0 : $('dim').value / 100
  $('stage').classList.toggle('keyed', !!color)
}
for (const id of ['backdrop', 'customKey', 'dim']) {
  $(id).oninput = () => {
    updateBackdrop()
    output.background()
  }
}

function stopStream(stream) {
  stream?.getTracks().forEach((track) => track.stop())
}
function liveCamera() {
  return (scene === 'camera' || scene === 'avatar') && !!video.srcObject
}
function updateCameraButton() {
  const live = liveCamera()
  const name = live ? 'Stop camera' : scene === 'avatar' ? 'Track me' : 'Start camera'
  $('start').innerHTML = icon(live ? 'video-off' : 'video') + '<span>' + name + '</span>'
  $('start').setAttribute('aria-label', name)
  $('start').disabled = false
  $('connectAvatar').disabled = false
}
function switchScene(next, keepStream = next === 'camera' || next === 'avatar', gestures = true) {
  showPanel()
  finish()
  cancelWord()
  cameraRequest++
  // Detach raw video from both stages synchronously before initializing any rig.
  video.hidden = true
  output.background()
  avatar.stop()
  if (!keepStream) {
    stopStream(video.srcObject)
    video.srcObject = null
  }
  if (next !== scene || next === 'demo') {
    const items = history.items.filter((item) => item.type !== 'demo')
    history = new History(next === 'demo' ? [{ type: 'demo' }, ...items] : items)
  }
  scene = next
  const live = liveCamera()
  setTracking(false)
  $('demo').hidden = scene !== 'demo'
  video.hidden = scene !== 'camera'
  updateBackdrop()
  if (scene === 'avatar') avatar.activate(live)
  output.background()
  $('source').querySelector('span').textContent = {
    camera: 'Camera on',
    avatar: live ? 'Avatar live' : 'Avatar preview',
    board: 'Blackboard',
    demo: 'Demo scene',
  }[scene]
  $('source').classList.toggle('live', live)
  updateCameraButton()
  if (live) setTracking(gestures)
  sync()
  render()
}
async function devices() {
  if (!navigator.mediaDevices?.enumerateDevices) return
  const list = await navigator.mediaDevices.enumerateDevices()
  const select = $('devices')
  const selected = video.srcObject?.getVideoTracks()[0]?.getSettings().deviceId || select.value
  select.replaceChildren(new Option('Default camera', ''))
  for (const d of list.filter((d) => d.kind === 'videoinput' && d.deviceId)) {
    select.add(new Option(d.label || 'Camera ' + select.length, d.deviceId))
  }
  select.value = selected
  if (select.selectedIndex < 0) select.selectedIndex = 0
}
async function startCamera(gestures = true, mode = scene === 'avatar' ? 'avatar' : 'camera') {
  showPanel()
  const request = ++cameraRequest
  $('start').disabled = true
  $('connectAvatar').disabled = true
  $('start').querySelector('span').textContent = 'Connecting…'
  let stream
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Camera requires localhost or HTTPS.')
    const id = $('devices').value
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        frameRate: { ideal: 30 },
        ...(id ? { deviceId: { exact: id } } : { facingMode: 'user' }),
      },
    })
    if (request !== cameraRequest) return stopStream(stream)
    setTracking(false)
    stopStream(video.srcObject)
    video.srcObject = stream
    await video.play()
    if (request !== cameraRequest) return stopStream(stream)
    switchScene(mode, true, gestures)
    stream.getVideoTracks()[0].onended = () => {
      if (video.srcObject !== stream) return
      switchScene(scene === 'avatar' ? 'avatar' : 'board', false)
      notify('Camera disconnected. Choose a camera in Settings.')
    }
    devices().catch(() => {})
    if (mode === 'avatar') showPanel('avatarPanel')
    else if (gestures) notify($('how').textContent, 4500)
  } catch (error) {
    stopStream(stream)
    if (request !== cameraRequest) return
    if (video.srcObject === stream) switchScene(scene === 'avatar' ? 'avatar' : 'board', false)
    updateCameraButton()
    $('tracking').checked = !!stopWorker
    const message =
      {
        NotAllowedError: 'Camera blocked. Allow access in your browser and try again.',
        NotFoundError: 'No camera found. Connect a camera or use the blackboard.',
        OverconstrainedError: 'Camera unavailable. Choose a different camera in Settings.',
        NotReadableError: 'Camera busy. Close other apps using it and try again.',
      }[error.name] || error.message
    notify(message, 6000)
    devices().catch(() => {})
  }
}
$('devices').onchange = () => {
  if (liveCamera()) startCamera(!!stopWorker)
}
$('useDemo').onclick = () => switchScene('demo')
$('board').onclick = () => switchScene('board')
$('useCamera').onclick = () =>
  liveCamera() ? switchScene('camera', true, !!stopWorker) : startCamera(true, 'camera')
$('start').onclick = () =>
  liveCamera() ? switchScene(scene === 'avatar' ? 'avatar' : 'board', false) : startCamera()
$('connectAvatar').onclick = () => startCamera(true, 'avatar')
function openAvatar() {
  if (scene !== 'avatar') switchScene('avatar', true, !liveCamera() || !!stopWorker)
  showPanel(panel === 'avatarPanel' ? null : 'avatarPanel')
}
$('useAvatar').onclick = openAvatar
for (const id of ['confetti', 'like'])
  $(id).onclick = () => {
    showPanel()
    fx.burst(id)
  }
$('output').onclick = () => {
  showPanel()
  if (!output.open()) notify('Allow pop-ups to open the OBS output window.')
}
window.addEventListener('pagehide', () => {
  avatar.stop()
  stopWorker?.()
  if (output.active()) output.win.close()
  stopStream(video.srcObject)
})
$('save').onclick = () => {
  showPanel()
  const frame = document.createElement('canvas')
  frame.width = ink.width
  frame.height = ink.height
  const c = frame.getContext('2d')
  c.fillStyle = '#16191f'
  c.fillRect(0, 0, frame.width, frame.height)
  if (scene === 'avatar') c.drawImage($('avatar'), 0, 0, frame.width, frame.height)
  else if (scene !== 'board') {
    const src = scene === 'demo' ? $('demo') : video
    const w = src.videoWidth || src.naturalWidth,
      h = src.videoHeight || src.naturalHeight
    const r = Math.max(frame.width / w, frame.height / h)
    c.save()
    c.translate(frame.width / 2, frame.height / 2)
    if (scene === 'camera' && $('mirror').checked) c.scale(-1, 1)
    const x = scene === 'demo' && innerWidth / innerHeight <= 1.05 ? 0.31 : 0.5
    c.drawImage(src, -frame.width / 2 + (frame.width - w * r) * x, (-h * r) / 2, w * r, h * r)
    c.restore()
  }
  c.fillStyle = 'rgba(0,0,0,' + Number($('shade').style.opacity) + ')'
  c.fillRect(0, 0, frame.width, frame.height)
  c.drawImage(ink, 0, 0)
  const a = document.createElement('a')
  a.download = 'AirCanvas-' + Date.now() + '.png'
  a.href = frame.toDataURL()
  a.click()
}
function present(on) {
  showPanel()
  if (on) document.activeElement?.blur()
  resetHand()
  presenting = on
  output.frames.presenting = on
  output.frames.reschedule()
  $('stage').classList.toggle('present', on)
  render()
}
function togglePresent() {
  present(!presenting)
  if (presenting) document.documentElement.requestFullscreen?.().catch(() => {})
  else if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
}
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) present(false)
})
$('present').onclick = togglePresent
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase()
  if (e.isComposing) return
  if (e.target === editor || e.target === word) {
    if (key === 'enter' || key === 'escape') {
      e.preventDefault()
      if (e.target === editor) finishText(key === 'enter')
      else {
        key === 'enter' ? placeWord() : cancelWord()
        word.blur()
      }
    }
    return
  }
  if (e.target.matches('select,input')) {
    if (key === 'escape') showPanel()
    return
  }
  if (e.ctrlKey || e.metaKey) {
    if (key === 'z' || key === 'y') {
      e.preventDefault()
      action(e.shiftKey || key === 'y' ? 'redo' : 'undo')
    }
    return
  }
  if (e.altKey) return
  if (key === ' ' && stopWorker && $('method').value === 'space') {
    e.preventDefault()
    spaceHeld = true
    return
  }
  if (e.repeat) return
  if (key === 'escape') {
    if (presenting) togglePresent()
    else if (panel) showPanel()
    else if (draft) finish(true)
    else if (tool === 'write') cancelWord()
    return
  }
  if (tool === 'write') {
    if (key === 'enter') {
      e.preventDefault()
      placeWord()
      return
    }
    if (key === 'backspace') {
      if (strokes.length) strokes.pop()
      else word.value = word.value.slice(0, -1)
      render()
      return
    }
    if (key === ' ') {
      e.preventDefault()
      $('space').click()
      return
    }
  }
  const id = Object.keys(tools).find((t) => tools[t][2].toLowerCase() === key)
  if (id) {
    if (id === 'shape' && tool === 'shape') {
      const list = Object.keys(shapes)
      shape = list[(list.indexOf(shape) + 1) % list.length]
    }
    choose(id)
    if (id === 'write') notify('Print one capital at a time. Pause between letters. Enter places the word.')
    return
  }
  if (/^[1-7]$/.test(key)) {
    color = Object.values(colors)[+key - 1]
    sync()
  }
  if (key === 'g' && liveCamera()) {
    setTracking(!stopWorker)
    notify(stopWorker ? 'Hand tracking on' : 'Hand tracking paused', 1300)
  }
  if (key === 'g' && !liveCamera() && !presenting) showPanel('gestures')
  if (key === '?') {
    if (!presenting) showPanel(panel === 'help' ? null : 'help')
  }
  if (key === 'f') togglePresent()
  if (key === 'z') action(e.shiftKey ? 'redo' : 'undo')
  if (key === 'y') action('redo')
  if (key === 'c') action('clear')
  if (key === 'b') fx.burst('confetti')
  if (key === 'k') fx.burst('like')
})
window.addEventListener('keyup', (e) => {
  if (e.key === ' ') {
    spaceHeld = false
    if ($('method').value === 'space') resetHand()
  }
})
buildUI()
$('avatarButton').onclick = openAvatar
resize()
devices().catch(() => {})
// Canvas caches the initial glyphs even after a web font finishes loading.
Promise.allSettled([document.fonts.load('700 113px Caveat'), document.fonts.ready]).then(() => {
  cachedItems = null
  render()
})
