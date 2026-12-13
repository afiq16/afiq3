import React, { useState } from 'react'
import type { Project } from '../types'
import { sound } from '../utils/sound'
import {
  ExternalLink,
  Flame,
  Award,
  Zap,
  ShieldCheck,
  Layers,
  Sparkles,
} from 'lucide-react'
import { GithubIcon } from './SocialIcons'

interface FeaturedProjectProps {
  project?: Project
}

export const FeaturedProject: React.FC<FeaturedProjectProps> = ({ project }) => {
  if (!project) {
    return null
  }

  const [activeTab, setActiveTab] = useState<'overview' | 'architecture' | 'metrics'>('overview')

  const handleTabChange = (tab: 'overview' | 'architecture' | 'metrics') => {
    sound.playClick()
    setActiveTab(tab)
  }

  const architecture = project.architecture || [
    'Modular React 19 Frontend with Tailwind CSS and Three.js',
    'Real-time Cloud Firestore with WebSockets telemetry',
    'Edge-optimized Canvas asset compression & CDN caching',
  ]

  const metrics = project.metrics || ['100% Client Uptime', 'Zero Cold Start', 'Sub-50ms Response']

  return (
    <section
      id="featured"
      aria-label="Featured Project Section"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col"
    >
      {/* Ambient background bloom */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-r from-cyan-500/10 via-violet-600/10 to-transparent blur-[140px] pointer-events-none -z-10" />

      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-3">
          <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>Flagship Production Showcase</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
          FEATURED <span className="gradient-text-cyber">INNOVATION</span>
        </h2>
        <p className="max-w-xl text-slate-400 text-sm sm:text-base font-light">
          A deep dive into AFIQ’s premier deployed application, built to solve real-world problems with modern web &amp; cloud database architectures.
        </p>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-transparent rounded-full mt-4" />
      </div>

      {/* Full-Width Featured Showcase Container */}
      <div className="rounded-3xl glass-panel border border-cyan-500/30 overflow-hidden relative shadow-[0_0_50px_rgba(0,240,255,0.08)]">
        {/* Top Status Bar */}
        <div className="px-5 py-3 border-b border-white/10 bg-white/[0.02] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="font-mono text-xs font-semibold text-emerald-400 tracking-wider uppercase">
              {project.badge || 'FLAGSHIP ARCHITECTURE'}
            </span>
          </div>

          {/* Interactive Preview Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10">
            {(['overview', 'architecture', 'metrics'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                onMouseEnter={() => sound.playHover()}
                className={`px-3 py-1 rounded-lg text-xs font-mono capitalize transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,240,255,0.2)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Narrative & Details (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <span className="font-mono text-xs text-cyan-400 uppercase tracking-widest font-semibold block mb-2">
                {project.category}
              </span>
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-white mb-2">
                {project.title}
              </h3>
              <p className="font-mono text-sm text-violet-300 font-medium mb-6">
                {project.subtitle}
              </p>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-light mb-6">
                {project.longDescription || project.description}
              </p>

              {/* Design Concept Callout Box */}
              {project.designConcept && (
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 mb-8">
                  <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 mb-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="font-semibold uppercase tracking-wider">Design Concept &amp; Impact</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-400 font-light leading-relaxed">
                    {project.designConcept}
                  </p>
                </div>
              )}

              {/* Tech Stack Chips */}
              <div className="mb-8">
                <span className="text-xs font-mono text-slate-500 uppercase tracking-wider block mb-2.5">
                  Production Tech Stack
                </span>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-lg text-xs font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 shadow-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-white/10">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sound.playClick()}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-mono text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_25px_rgba(0,240,255,0.4)] transition-all flex items-center gap-2"
                >
                  <span>Launch Live App</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sound.playClick()}
                  className="px-6 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-slate-200 font-mono text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-2"
                >
                  <GithubIcon className="w-4 h-4" />
                  <span>GitHub Source</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Visual Interactive Canvas (5 cols) */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-cyan-500/30 bg-[#08041a] p-6 shadow-2xl">
              {/* Dynamic View based on Active Tab */}
              {activeTab === 'overview' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-mono text-xs text-slate-400">PROJECT TELEMETRY</span>
                    <span className="font-mono text-xs text-cyan-400 font-bold">ONLINE</span>
                  </div>

                  {project.image && (
                    <div className="relative h-48 w-full rounded-xl overflow-hidden border border-white/10">
                      <img
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#08041a] via-transparent to-transparent" />
                    </div>
                  )}

                  <div className="p-4 rounded-xl bg-gradient-to-br from-violet-950/40 to-cyan-950/20 border border-violet-500/30 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-mono text-violet-300">Category &bull; Status</div>
                      <div className="font-display text-lg font-bold text-white">{project.category}</div>
                    </div>
                    <Award className="w-8 h-8 text-amber-400" />
                  </div>
                </div>
              )}

              {activeTab === 'architecture' && (
                <div className="space-y-3">
                  <div className="border-b border-white/10 pb-2 mb-3">
                    <span className="font-mono text-xs text-cyan-400 uppercase font-semibold">
                      System Topology
                    </span>
                  </div>
                  {architecture.map((item: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/30 border border-white/10 flex items-start gap-2.5 text-xs text-slate-300"
                    >
                      <Layers className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                      <span className="font-mono text-[11px] leading-relaxed">{item}</span>
                    </div>
                  ))}
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-mono flex items-center gap-2 mt-4">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Zero Data Leaks • Encrypted User State</span>
                  </div>
                </div>
              )}

              {activeTab === 'metrics' && (
                <div className="space-y-4">
                  <div className="border-b border-white/10 pb-2">
                    <span className="font-mono text-xs text-cyan-400 uppercase font-semibold">
                      Performance Benchmarks
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {metrics.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center gap-2.5"
                      >
                        <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span className="font-mono text-xs text-slate-300">
                          {typeof m === 'string' ? m : `${m.label}: ${m.value}`}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs font-mono text-cyan-200 flex items-center gap-2">
                    <Zap className="w-4 h-4 shrink-0 text-cyan-400" />
                    <span>Real-time Firebase Firestore websockets enabled.</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
