// Web Audio API Synthesizer for cyber UI sound effects
// Completely offline, 0kb assets, ultra-fast

class SoundEngine {
  private ctx: AudioContext | null = null
  private enabled: boolean = false

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  public init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
  }

  public setEnabled(val: boolean) {
    this.enabled = val
    if (val) {
      this.init()
      this.playChirp(880, 0.08, 'sine')
    }
  }

  public isEnabled() {
    return this.enabled
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled)
    return this.enabled
  }

  // Futuristic hover blip
  public playHover() {
    if (!this.enabled || !this.ctx) return
    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(420, now)
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.04)

      gain.gain.setValueAtTime(0.025, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start(now)
      osc.stop(now + 0.04)
    } catch {
      // AudioContext policy suppression
    }
  }

  // Crisp futuristic click
  public playClick() {
    if (!this.enabled || !this.ctx) return
    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()

      osc.type = 'triangle'
      osc.frequency.setValueAtTime(600, now)
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.06)

      gain.gain.setValueAtTime(0.05, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start(now)
      osc.stop(now + 0.06)
    } catch {
      // AudioContext policy suppression
    }
  }

  // Success celebration tone
  public playSuccess() {
    if (!this.enabled || !this.ctx) return
    try {
      const now = this.ctx.currentTime
      const freqs = [523.25, 659.25, 783.99, 1046.50] // C5, E5, G5, C6
      freqs.forEach((freq, idx) => {
        if (!this.ctx) return
        const noteTime = now + idx * 0.08
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, noteTime)

        gain.gain.setValueAtTime(0.04, noteTime)
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.25)

        osc.connect(gain)
        gain.connect(this.ctx.destination)

        osc.start(noteTime)
        osc.stop(noteTime + 0.25)
      })
    } catch {
      // AudioContext policy suppression
    }
  }

  private playChirp(freq: number, duration: number, type: OscillatorType) {
    if (!this.ctx) return
    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()

      osc.type = type
      osc.frequency.setValueAtTime(freq, now)
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + duration)

      gain.gain.setValueAtTime(0.04, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start(now)
      osc.stop(now + duration)
    } catch {
      // Suppressed
    }
  }
}

export const sound = new SoundEngine()
