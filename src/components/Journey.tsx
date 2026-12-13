import React from 'react'
import type { JourneyMilestone } from '../types'
import { sound } from '../utils/sound'
import {
  Sparkles,
  Atom,
  Terminal,
  BrainCircuit,
  Rocket,
  CheckCircle2,
  Clock,
  Compass,
} from 'lucide-react'

interface JourneyProps {
  milestones?: JourneyMilestone[]
}

export const Journey: React.FC<JourneyProps> = ({ milestones = [] }) => {
  if (!milestones || milestones.length === 0) {
    return null
  }

  const getPhaseIcon = (iconName: string) => {
    const props = { className: 'w-5 h-5' }
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles {...props} className="w-5 h-5 text-amber-400" />
      case 'Atom':
        return <Atom {...props} className="w-5 h-5 text-cyan-400" />
      case 'Terminal':
        return <Terminal {...props} className="w-5 h-5 text-emerald-400" />
      case 'BrainCircuit':
        return <BrainCircuit {...props} className="w-5 h-5 text-violet-400" />
      case 'Rocket':
        return <Rocket {...props} className="w-5 h-5 text-fuchsia-400" />
      default:
        return <Sparkles {...props} className="w-5 h-5 text-cyan-400" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" /> Mastered
          </span>
        )
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <Clock className="w-3 h-3 animate-spin" style={{ animationDuration: '6s' }} /> Active Exploration
          </span>
        )
      case 'Vision':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/30">
            <Compass className="w-3 h-3" /> Next Frontier
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <Sparkles className="w-3 h-3" /> {status}
          </span>
        )
    }
  }

  return (
    <section
      id="journey"
      aria-label="Learning Journey Section"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 max-w-5xl mx-auto flex flex-col"
    >
      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-3">
          <Compass className="w-3.5 h-3.5 text-cyan-400" />
          <span>Evolutionary Roadmap</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
          LEARNING <span className="gradient-text-cyber">&amp; EXPERIENCE</span>
        </h2>
        <p className="max-w-xl text-slate-400 text-sm sm:text-base font-light">
          A progression from foundational systems and web craftsmanship to modern 3D spatial web architectures and creative design.
        </p>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-transparent rounded-full mt-4" />
      </div>

      {/* Timeline Container */}
      <div className="relative">
        {/* Central Vertical Glowing Rail */}
        <div className="absolute left-4 sm:left-1/2 top-4 bottom-4 w-0.5 -translate-x-1/2 bg-gradient-to-b from-cyan-400 via-violet-500 to-fuchsia-500 shadow-[0_0_15px_#00f0ff]" />

        <div className="space-y-4 sm:space-y-5">
          {milestones.map((item, index) => {
            const isEven = index % 2 === 0
            return (
              <div
                key={item.id || item.phase}
                onMouseEnter={() => sound.playHover()}
                className={`relative flex flex-col sm:flex-row items-start sm:items-center ${
                  isEven ? 'sm:flex-row-reverse' : ''
                } group`}
              >
                {/* Timeline Node Orb in Center */}
                <div className="absolute left-4 sm:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#070921] border-2 border-cyan-400 flex items-center justify-center shadow-[0_0_20px_#00f0ff] z-10 group-hover:scale-125 transition-transform duration-300">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                </div>

                {/* Milestone Card */}
                <div
                  className={`w-full sm:w-[calc(50%-36px)] pl-11 sm:pl-0 ${
                    isEven ? 'sm:pr-0 sm:pl-7 text-left' : 'sm:pr-7 text-left'
                  }`}
                >
                  <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-white/10 group-hover:border-cyan-400/50 transition-all duration-300 shadow-xl group-hover:shadow-[0_0_30px_rgba(0,240,255,0.15)] transform group-hover:-translate-y-1">
                    {/* Header: Year, Status, Phase */}
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                          {getPhaseIcon(item.icon)}
                        </div>
                        <div>
                          <span className="font-mono text-xs text-cyan-400 font-bold tracking-wider">
                            {item.year}
                          </span>
                          <span className="font-mono text-[10px] sm:text-[11px] text-slate-500 ml-2">
                            {item.phase}
                          </span>
                        </div>
                      </div>
                      {getStatusBadge(item.status)}
                    </div>

                    {/* Title */}
                    <h3 className="font-display text-base sm:text-lg font-bold text-white group-hover:text-cyan-300 transition-colors mb-1.5">
                      {item.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-slate-300 font-light leading-relaxed mb-3">
                      {item.description}
                    </p>

                    {/* Skills Learned Badges */}
                    <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-white/5">
                      {item.skillsLearned.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/5 text-[10px] font-mono text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
