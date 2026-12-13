import React, { useState, useEffect } from 'react'
import { X, Sliders, MousePointer, Sparkles, Volume2, VolumeX, RotateCcw, Check } from 'lucide-react'

interface VisitorPreferencesModalProps {
  isOpen: boolean
  onClose: () => void
}

export const VisitorPreferencesModal: React.FC<VisitorPreferencesModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [cursorEnabled, setCursorEnabled] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [clearedNotice, setClearedNotice] = useState(false)

  useEffect(() => {
    // Read current settings
    const storedCursor = localStorage.getItem('afiq_cursor_enabled') !== 'false'
    const storedMotion = localStorage.getItem('afiq_reduced_motion') === 'true'
    const storedSound = localStorage.getItem('afiq_sound_enabled') !== 'false'

    setCursorEnabled(storedCursor)
    setReducedMotion(storedMotion)
    setSoundEnabled(storedSound)
  }, [isOpen])

  const toggleCursor = () => {
    const next = !cursorEnabled
    setCursorEnabled(next)
    localStorage.setItem('afiq_cursor_enabled', String(next))
    window.dispatchEvent(new CustomEvent('afiq_preferences_changed', { detail: { cursor: next } }))
  }

  const toggleMotion = () => {
    const next = !reducedMotion
    setReducedMotion(next)
    localStorage.setItem('afiq_reduced_motion', String(next))
    if (next) {
      document.documentElement.classList.add('reduce-motion')
    } else {
      document.documentElement.classList.remove('reduce-motion')
    }
    window.dispatchEvent(new CustomEvent('afiq_preferences_changed', { detail: { motion: next } }))
  }

  const toggleSound = () => {
    const next = !soundEnabled
    setSoundEnabled(next)
    localStorage.setItem('afiq_sound_enabled', String(next))
    window.dispatchEvent(new CustomEvent('afiq_preferences_changed', { detail: { sound: next } }))
  }

  const handleClearPreferences = () => {
    localStorage.removeItem('afiq_cursor_enabled')
    localStorage.removeItem('afiq_reduced_motion')
    localStorage.removeItem('afiq_sound_enabled')
    setCursorEnabled(true)
    setReducedMotion(false)
    setSoundEnabled(true)
    document.documentElement.classList.remove('reduce-motion')
    window.dispatchEvent(new CustomEvent('afiq_preferences_changed', { detail: { reset: true } }))
    setClearedNotice(true)
    setTimeout(() => setClearedNotice(false), 2500)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-md bg-[#0a061c]/95 border border-cyan-500/30 rounded-2xl p-6 sm:p-7 shadow-[0_0_50px_rgba(0,240,255,0.15)] text-white overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Top Glow Line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-syne text-white flex items-center gap-2">
                Visitor Experience
              </h3>
              <p className="text-xs text-white/50">Personalize your browsing preferences</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Options List */}
        <div className="space-y-4">
          {/* Custom Cursor Option */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-cyan-500/20 transition-all">
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-cyan-400/10 flex items-center justify-center text-cyan-400">
                <MousePointer className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white/90">Cyber Custom Cursor</p>
                <p className="text-xs text-white/50">Smooth neon aura following cursor</p>
              </div>
            </div>
            <button
              onClick={toggleCursor}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${
                cursorEnabled ? 'bg-cyan-500' : 'bg-white/20'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
                  cursorEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Reduced Motion Option */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-cyan-500/20 transition-all">
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-violet-400/10 flex items-center justify-center text-violet-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white/90">Reduced Motion</p>
                <p className="text-xs text-white/50">Minimizes heavy animations & 3D tilt</p>
              </div>
            </div>
            <button
              onClick={toggleMotion}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${
                reducedMotion ? 'bg-violet-500' : 'bg-white/20'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
                  reducedMotion ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Sound Feedback Option */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-cyan-500/20 transition-all">
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-400/10 flex items-center justify-center text-emerald-400">
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-white/90">Interactive Audio</p>
                <p className="text-xs text-white/50">Futuristic clicks & feedback chimes</p>
              </div>
            </div>
            <button
              onClick={toggleSound}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${
                soundEnabled ? 'bg-emerald-500' : 'bg-white/20'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
                  soundEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
          <button
            onClick={handleClearPreferences}
            className="text-xs text-white/50 hover:text-white flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {clearedNotice ? 'Reset to Defaults' : 'Reset Defaults'}
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white text-xs font-semibold hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            Save & Close
          </button>
        </div>
      </div>
    </div>
  )
}
