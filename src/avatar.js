import { track } from './hands.js'
import { rest, drive, ease, facePose, preview, mapLandmarks, smoothBody } from './rig.js'
import { landscape } from './landscape.js'
import { fox } from './fox.js'
import { presenter } from './presenter.js'
import { peanut } from './peanut.js'
import { robot } from './robot.js'

const $ = (id) => document.getElementById(id)
const avatar = $('avatar')
const ctx = avatar.getContext('2d', { alpha: false })
const video = $('camera')

const characters = {
  fox: { name: 'Fox', style: 'coat', render: fox },
  presenter: { name: 'Presenter', style: 'shirt', render: presenter },
  peanut: { name: 'Burnt Peanut', style: 'hat', render: peanut },
  robot: { name: 'Robot', style: 'lights', render: robot },
}

function setupPicker() {
  const choice = $('character')
  if (!Object.hasOwn(characters, choice.value)) choice.value = 'fox'
  const buttons = []
  const select = () => {
    const { name, style } = characters[choice.value]
    $('avatarTitle').textContent = name + ' avatar'
    avatar.setAttribute('aria-label', 'Animated ' + name)
    for (const button of buttons) button.setAttribute('aria-pressed', button.value === choice.value)
    for (const entry of Object.values(characters))
      $(entry.style).closest('label').hidden = entry.style !== style
  }
  for (const [id, { name, style, render }] of Object.entries(characters)) {
    const button = document.createElement('button')
    button.value = id
    button.setAttribute('aria-label', name)
    const portrait = document.createElement('canvas')
    portrait.width = 144
    portrait.height = 126
    portrait.setAttribute('aria-hidden', 'true')
    button.append(portrait, id === 'peanut' ? 'Peanut' : name)
    button.onclick = () => {
      choice.value = id
      choice.dispatchEvent(new Event('change'))
    }
    buttons.push(button)
    $('characters').append(button)
    const paint = () => {
      const pen = portrait.getContext('2d')
      pen.clearRect(0, 0, portrait.width, portrait.height)
      render(pen, {
        w: portrait.width,
        h: portrait.height,
        framing: id === 'presenter' ? 1.41 : 1.23,
        offset: 0,
        t: 0.32,
        pose: { ...rest, smileLeft: 0.48, smileRight: 0.48, roll: -0.05 },
        hands: [],
        [style]: $(style).value,
      })
    }
    $(style).addEventListener('change', paint)
    paint()
  }
  choice.addEventListener('change', select)
  select()
}

// All detection is performed against the hidden video. Only the rendered
// artwork is sent to the output window and to snapshots.
export class Avatar {
  constructor(output) {
    this.output = output
    this.pose = { ...rest }
    this.active = false
    this.hands = []
    $('calibrate').onclick = () => {
      if (!this.face) return
      this.neutral = { ...this.face }
      this.centeredUntil = performance.now() + 1400
      this.status('Centered · Tracking face')
    }
    $('tryMotion').onclick = () => {
      this.demoStart = this.demoStart ? null : performance.now()
      this.controls()
    }
    $('economy').onchange = () => {
      if (!this.active) return
      this.resize()
      if (this.live) this.startModels()
    }
  }
  status(message) {
    if ($('faceStatus').textContent !== message) $('faceStatus').textContent = message
  }
  controls() {
    $('calibrate').disabled = !this.face
    $('tryMotion').hidden = this.live
    $('tryMotion').textContent = this.demoStart ? 'Stop preview' : 'Try motion'
    $('connectAvatar').hidden = this.live
    $('avatarButton').classList.toggle('selected', this.active)
    if (!this.live) this.status(this.demoStart ? 'Motion preview · Camera off' : 'Camera off')
  }
  activate(live) {
    if (!$('characters').childElementCount) setupPicker()
    this.stop()
    this.active = true
    this.live = live
    avatar.hidden = false
    this.resize()
    this.controls()
    if (live) this.startModels()
    this.draw(performance.now())
  }
  stopModels() {
    this.stopFace?.()
    this.stopBody?.()
    this.face = this.body = null
    this.faceTime = this.bodyTime = this.centeredUntil = 0
    $('calibrate').disabled = true
    this.stopFace = this.stopBody = null
  }
  stop() {
    this.output.frames.cancel(this.frame)
    this.stopModels()
    this.active = this.live = false
    this.hands = []
    this.neutral = this.demoStart = null
    this.pose = { ...rest }
    this.background = null
    avatar.hidden = true
    this.controls()
  }
  startModels() {
    this.stopModels()
    const economy = $('economy').checked
    this.status('Loading local face tracker…')
    let frames = 0,
      since = performance.now(),
      rate = ''
    this.poseError = false
    const failed = (error) => {
      console.warn('Face tracking unavailable', error)
      this.face = null
      this.controls()
      this.status('Face tracking unavailable · Restart tracking to retry')
    }
    try {
      this.stopFace = track(
        video,
        (result) => {
          const now = performance.now()
          if (result) {
            this.face = facePose(result)
            this.faceTime = now
            frames++
            if (now - since >= 1000) {
              rate = ' · ' + Math.round((frames * 1000) / (now - since)) + ' fps'
              frames = 0
              since = now
            }
            if (now > (this.centeredUntil || 0))
              this.status('Tracking face' + rate + (this.poseError ? ' · Pose unavailable' : ''))
            $('calibrate').disabled = false
          } else if (!this.face) this.status('Looking for your face…')
        },
        failed,
        { frames: this.output.frames, kind: 'face', width: economy ? 512 : 800, fps: economy ? 15 : 30 },
      )
    } catch (error) {
      failed(error)
    }
    if (!economy) {
      const poseFailed = (error) => {
        console.warn('Pose tracking unavailable', error)
        this.poseError = true
      }
      try {
        this.stopBody = track(
          video,
          (body) => {
            if (!body || body[0].visibility < 0.55 || body[1].visibility < 0.55) return
            const now = performance.now()
            this.body = smoothBody(this.body, body, now - this.bodyTime)
            this.bodyTime = now
          },
          poseFailed,
          { frames: this.output.frames, kind: 'pose', width: 512, fps: 12 },
        )
      } catch (error) {
        poseFailed(error)
      }
    }
  }
  resize() {
    if (!this.active) return
    const ratio = Math.min(
      devicePixelRatio,
      ($('economy').checked ? 960 : 1920) / innerWidth,
      1440 / innerHeight,
    )
    avatar.width = Math.round(innerWidth * ratio)
    avatar.height = Math.round(innerHeight * ratio)
    this.background = null
  }
  setHands(hands, tip) {
    this.hands = hands
    this.tip = tip
    this.handsTime = performance.now()
  }
  draw(now) {
    if (!this.active) return
    this.frame = this.output.frames.request((t) => this.draw(t))
    const dt = now - (this.last || 0)
    if (this.background && dt < ($('economy').checked ? 48 : 30)) return
    this.last = now
    const w = innerWidth,
      h = innerHeight
    const mirror = $('mirror').checked
    if (this.face && now - this.faceTime > 360) {
      this.face = null
      $('calibrate').disabled = true
      this.status('Looking for your face…')
    }
    const target = this.demoStart
      ? preview((now - this.demoStart) / 1000)
      : drive(this.face, this.neutral, mirror, +$('strength').value / 100)
    if (!this.face && !this.demoStart) {
      const blink = Math.max(0, 1 - Math.abs((now % 4700) - 4400) / 120)
      target.blinkLeft = target.blinkRight = blink
      target.smileLeft = target.smileRight = 0.2
    }
    ease(this.pose, target, Math.min(dt, 120))
    const theme = this.keyColor || $('backdrop').value
    if (!this.background || this.theme !== theme) {
      this.theme = theme
      this.background = landscape(avatar.width, avatar.height, this.theme)
    }
    ctx.resetTransform()
    ctx.drawImage(this.background, 0, 0)
    ctx.scale(avatar.width / w, avatar.height / h)
    const project = (points) => mapLandmarks(points, video, w, h, mirror)
    const hands = this.live && now - this.handsTime < 180 ? this.hands.map(project) : []
    if (hands.length && this.tip) hands[0][8] = this.tip
    const body = this.body && now - this.bodyTime < 420 ? project(this.body) : null
    const { render, style } = characters[$('character').value]
    render(ctx, {
      w,
      h,
      pose: this.pose,
      [style]: $(style).value,
      offset: +$('avatarOffset').value / 100,
      framing: +$('avatarSize').value / 100,
      body,
      hands,
      t: now / 1000,
    })
    this.output.copy('avatar')
  }
}
