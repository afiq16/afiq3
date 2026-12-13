import React from 'react'
import { sound } from '../utils/sound'
import type { ProfileSettings } from '../types'
import { ArrowUp, Sparkles, Send } from 'lucide-react'

interface CinematicOutroProps {
  profile?: ProfileSettings
}

export const CinematicOutro: React.FC<CinematicOutroProps> = ({ profile }) => {
  const scrollToTop = () => {
    sound.playClick()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const brandName = profile?.fullName ? profile.fullName.toUpperCase() : 'AFIQ'
  const tagline = profile?.tagline || 'Let’s Create Something Extraordinary.'

  return (
    <section
      aria-label="Cinematic Outro"
      className="relative py-8 sm:py-16 px-4 sm:px-6 max-w-6xl mx-auto overflow-hidden text-center flex flex-col items-center justify-center"
    >
      {/* Ambient background portal & glowing mesh */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-r from-cyan-500/15 via-violet-600/15 to-pink-500/15 blur-[160px] pointer-events-none -z-10" />

      {/* Small Cyber Telemetry Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-4 sm:mb-6 shadow-[0_0_20px_rgba(0,240,255,0.2)]">
        <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
        <span>END OF MISSION ARCHIVE // THANKS FOR VISITING</span>
      </div>

      {/* Main Outro Heading */}
      <h2 className="font-display text-3xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white mb-4 sm:mb-6 uppercase">
        THANKS FOR EXPLORING <br />
        <span className="gradient-text-cyber">MY WORLD.</span>
      </h2>

      {/* Supporting Text */}
      <p className="font-mono text-sm sm:text-xl text-violet-300 font-medium tracking-wide max-w-2xl mb-6 sm:mb-12">
        {tagline}
      </p>

      {/* Monumental Brand Monogram & Centerpiece */}
      <div className="relative my-4 sm:my-8 group select-none">
        <div
          className="font-display text-6xl sm:text-9xl md:text-[13rem] font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-200/80 to-transparent opacity-90 transition-transform duration-700 group-hover:scale-105"
          style={{
            textShadow: '0 0 60px rgba(0, 240, 255, 0.4), 0 0 120px rgba(139, 92, 246, 0.3)',
          }}
        >
          {brandName}
        </div>
      </div>

      {/* Interactive Outro CTA Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-4 sm:mt-8">
        <a
          href="#contact"
          onClick={() => sound.playClick()}
          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white font-mono text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>Initiate Collaboration</span>
          <Send className="w-3.5 h-3.5" />
        </a>

        <button
          onClick={scrollToTop}
          onMouseEnter={() => sound.playHover()}
          className="px-6 py-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-400/40 text-slate-300 hover:text-white font-mono text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>Back to Top</span>
          <ArrowUp className="w-4 h-4 text-cyan-400" />
        </button>
      </div>

      {/* Bottom Closing Decorative Line */}
      <div className="w-full max-w-md h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent mt-16" />
    </section>
  )
}
