import React, { useEffect } from 'react'
import type { CreativeWork } from '../types'
import { sound } from '../utils/sound'
import { X, ChevronLeft, ChevronRight, Tag, Calendar } from 'lucide-react'

interface LightboxModalProps {
  work: CreativeWork | null
  works: CreativeWork[]
  onClose: () => void
  onSelectWork: (work: CreativeWork) => void
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  work,
  works,
  onClose,
  onSelectWork,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!work) return
      if (e.key === 'Escape') {
        sound.playClick()
        onClose()
      } else if (e.key === 'ArrowRight') {
        handleNext()
      } else if (e.key === 'ArrowLeft') {
        handlePrev()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [work, works])

  if (!work) return null

  const currentIndex = works.findIndex((w) => w.id === work.id)

  const handleNext = () => {
    sound.playHover()
    const nextIndex = (currentIndex + 1) % works.length
    onSelectWork(works[nextIndex])
  }

  const handlePrev = () => {
    sound.playHover()
    const prevIndex = (currentIndex - 1 + works.length) % works.length
    onSelectWork(works[prevIndex])
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-xl animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative max-w-5xl w-full max-h-[92vh] flex flex-col rounded-3xl glass-panel border border-cyan-500/40 bg-[#060212]/95 overflow-hidden shadow-[0_0_80px_rgba(0,240,255,0.15)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
              {work.category}
            </span>
            <span className="font-mono text-xs text-slate-400">
              {currentIndex + 1} / {works.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playClick()
                onClose()
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Artwork Showcase Canvas */}
        <div className="relative flex-1 min-h-[300px] max-h-[60vh] flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-black/50">
          <img
            src={work.image}
            alt={work.title}
            className="max-h-full max-w-full object-contain rounded-xl shadow-2xl transition-all duration-300"
          />

          {/* Navigation Arrows */}
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white transition-all hover:scale-110 cursor-pointer"
            title="Previous Artwork"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white transition-all hover:scale-110 cursor-pointer"
            title="Next Artwork"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Footer Meta & Description */}
        <div className="p-6 border-t border-white/10 bg-white/[0.02]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
            <div>
              <h3 className="font-display text-2xl font-bold text-white mb-1">
                {work.title}
              </h3>
              <p className="text-xs font-mono text-violet-300">
                Context: {work.clientOrContext}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                {work.year}
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-300 font-light leading-relaxed mb-4">
            {work.description}
          </p>

          <div className="flex flex-wrap gap-2">
            {work.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-lg text-xs font-mono bg-white/5 border border-white/10 text-slate-300 flex items-center gap-1.5"
              >
                <Tag className="w-3 h-3 text-cyan-400" />
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
