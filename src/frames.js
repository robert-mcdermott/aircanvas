// Move outstanding callbacks too. A request already waiting in a hidden
// document may never fire until that document becomes visible again.
export class FrameClock {
  constructor(studio) {
    this.studio = studio
    this.pending = new Map()
    this.reschedule = () => {
      for (const [job, cancel] of this.pending) {
        cancel()
        this.schedule(job)
      }
    }
    studio.document.addEventListener('visibilitychange', this.reschedule)
  }

  setOutput(win) {
    this.outputDocument?.removeEventListener('visibilitychange', this.reschedule)
    this.output = win
    this.outputDocument = win?.document
    this.outputDocument?.addEventListener('visibilitychange', this.reschedule)
    this.reschedule()
  }

  request(callback) {
    const job = { callback }
    this.schedule(job)
    return job
  }

  cancel(job) {
    this.pending.get(job)?.()
    this.pending.delete(job)
  }

  schedule(job) {
    const { studio, output, outputDocument } = this
    const tick = () => {
      if (this.pending.get(job) !== cancel) return
      this.pending.delete(job)
      // Window timestamps have different origins. Tracking and animation
      // must stay on the studio timeline across every window switch.
      job.callback(studio.performance.now())
    }
    let cancel
    const hidden = studio.document.hidden
    const useOutput = hidden && output && !output.closed && !outputDocument.hidden
    if (hidden && !useOutput && (output || this.presenting)) {
      // Best effort only. The browser may also throttle timers or stop painting.
      const id = studio.setTimeout(tick, 1000 / 30)
      cancel = () => studio.clearTimeout(id)
    } else {
      const host = useOutput ? output : studio
      const id = host.requestAnimationFrame(tick)
      cancel = () => host.cancelAnimationFrame(id)
    }
    this.pending.set(job, cancel)
  }
}
