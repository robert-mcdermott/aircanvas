// Only visible drawing controls are reachable by hand. Camera, clearing,
// file downloads and presentation changes always require an explicit action.
export class Dwell {
  reset() {
    this.animation?.cancel()
    this.target = null
  }
  update(point) {
    const target = point && this.findButton(point)
    if (target === this.target) return
    this.reset()
    if (!target) return
    this.target = target
    this.animation = target.animate(
      [{ boxShadow: 'inset 0 0 0 1px #60f5cf' }, { boxShadow: 'inset 0 0 0 7px #60f5cf' }],
      850,
    )
    this.animation.onfinish = () => {
      if (this.target === target && target.getClientRects().length) target.click()
    }
  }

  // Reaching the very edge with a fingertip can put the palm outside the camera.
  // Extend the targets inward only over unused canvas, never over another control.
  findButton({ x, y }) {
    let element = document.elementFromPoint(x, y)
    if (element?.id === 'ink') {
      if (x < innerWidth * 0.12) {
        const bar = document.getElementById('toolbar').getBoundingClientRect()
        element = document.elementFromPoint(bar.left + bar.width / 2, y)
      } else if (y > innerHeight * 0.8 && innerWidth > 710) {
        const bar = document.getElementById('palette').getBoundingClientRect()
        element = document.elementFromPoint(x, bar.top + bar.height / 2)
      }
    }
    return element?.closest(
      '#toolbar button:not(#clear):enabled, #palette button, #shapeChoices button, #accept, #space',
    )
  }
}

export function preferences() {
  for (const id of [
    'mirror',
    'method',
    'steady',
    'reactions',
    'dwell',
    'smart',
    'glow',
    'delay',
    'avatarOffset',
    'avatarSize',
    'strength',
    'character',
    'coat',
    'shirt',
    'hat',
    'lights',
    'backdrop',
    'customKey',
    'economy',
  ]) {
    const input = document.getElementById(id)
    const key = 'aircanvas.' + id
    try {
      const saved = localStorage.getItem(key)
      if (saved !== null) {
        if (input.type === 'checkbox') input.checked = saved === 'true'
        else if (!input.options || [...input.options].some((o) => o.value === saved)) input.value = saved
      }
      input.addEventListener('change', () => {
        try {
          localStorage.setItem(key, input.type === 'checkbox' ? input.checked : input.value)
        } catch {
          /* Continue with session defaults. */
        }
      })
    } catch {
      /* Settings are optional in private browsing. */
    }
  }
}
