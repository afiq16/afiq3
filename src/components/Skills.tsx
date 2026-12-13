import React, { useState } from 'react'
import type { Skill } from '../types'
import { SkillCard } from './SkillCard'
import { sound } from '../utils/sound'
import { Cpu, Sparkles } from 'lucide-react'

interface SkillsProps {
  skills?: Skill[]
}

export const Skills: React.FC<SkillsProps> = ({ skills = [] }) => {
  if (!skills || skills.length === 0) {
    return null
  }

  const [activeCategory, setActiveCategory] = useState<string>('All')

  const uniqueCategories = Array.from(new Set(skills.map((s) => s.category)))
  const categories = ['All', ...uniqueCategories]

  const filteredSkills =
    activeCategory === 'All'
      ? skills
      : skills.filter((s) => s.category === activeCategory)

  const handleCategoryChange = (cat: string) => {
    sound.playClick()
    setActiveCategory(cat)
  }

  return (
    <section
      id="skills"
      aria-label="Skills Section"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col"
    >
      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-3">
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span>Technical Capabilities</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
          STACK &amp; <span className="gradient-text-cyber">PROFICIENCIES</span>
        </h2>
        <p className="max-w-xl text-slate-400 text-sm sm:text-base font-light">
          Hover over the 3D cards to experience the interactive tilt, specular glare, and detailed technology competencies.
        </p>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-transparent rounded-full mt-4" />
      </div>

      {/* Category Filter Pills */}
      {categories.length > 2 && (
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6 flex-wrap">
          {categories.map((cat) => {
            const isActive = activeCategory === cat
            return (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                onMouseEnter={() => sound.playHover()}
                className={`px-5 py-2 rounded-xl font-mono text-xs tracking-wider transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-[0_0_20px_rgba(0,240,255,0.3)] font-semibold border border-transparent'
                    : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/10'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      )}

      {/* Skills Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredSkills.map((skill) => (
          <SkillCard key={skill.id || skill.name} skill={skill} />
        ))}
      </div>

      {/* Bottom Knowledge Tagline */}
      <div className="mt-8 sm:mt-10 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl glass-panel border border-white/10 text-xs font-mono text-slate-400">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Continuously mastering modern web frameworks, WebGL 3D shaders, and creative motion design.</span>
        </div>
      </div>
    </section>
  )
}
