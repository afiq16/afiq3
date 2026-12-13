import React from 'react'
import { STATS } from '../data/portfolioData'
import type { ProfileSettings, StatItem } from '../types'
import { sound } from '../utils/sound'
import defaultAvatar from '../assets/afiq-avatar.png'
import {
  Sparkles,
  MapPin,
  FolderGit2,
  GitCommit,
  Layers,
  Terminal,
  ShieldCheck,
  Cpu,
  Download,
  GraduationCap,
  FileText,
  CreditCard,
} from 'lucide-react'
import type { EducationItem } from '../types'

interface AboutProps {
  onOpenTerminal: () => void
  profile?: ProfileSettings
  stats?: StatItem[]
  onOpenResume?: () => void
  onOpenDigitalCard?: () => void
}

export const About: React.FC<AboutProps> = ({
  onOpenTerminal,
  profile,
  stats = STATS,
  onOpenResume,
  onOpenDigitalCard,
}) => {
  const getStatIcon = (iconName: string) => {
    switch (iconName) {
      case 'FolderGit2':
        return <FolderGit2 className="w-5 h-5 text-cyan-400" />
      case 'GitCommit':
        return <GitCommit className="w-5 h-5 text-violet-400" />
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-amber-400" />
      case 'Layers':
        return <Layers className="w-5 h-5 text-emerald-400" />
      default:
        return <Sparkles className="w-5 h-5 text-cyan-400" />
    }
  }

  const name = profile?.name || 'AFIQ'
  const location = profile?.location || 'Dhaka, Bangladesh • Remote Global'
  const availability = profile?.availability || 'Open to Opportunities'
  const bio =
    profile?.bio ||
    "Hi, I'm AFIQ — a passionate student developer with an unrelenting curiosity for how software can both look extraordinary and think intelligently."

  return (
    <section
      id="about"
      aria-label="About Me Section"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col"
    >
      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 font-mono text-xs uppercase tracking-widest mb-3">
          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
          <span>Identity &amp; Philosophy</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
          CRAFTING THE <span className="gradient-text-cyber">FUTURE WEB</span>
        </h2>
        <div className="w-16 h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-transparent rounded-full" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Holographic Cyber Identity Card */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="relative group h-full rounded-2xl p-4 sm:p-5 glass-panel-glow border border-cyan-500/25 flex flex-col justify-between overflow-hidden shadow-[0_0_35px_rgba(0,240,255,0.08)]">
            {/* Ambient Corner Accents */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Corner Cyber HUD Accents */}
            <div className="absolute top-3 left-3 text-cyan-400/40 font-mono text-[11px] select-none pointer-events-none">
              ┌
            </div>
            <div className="absolute top-3 right-3 text-cyan-400/40 font-mono text-[11px] select-none pointer-events-none">
              ┐
            </div>
            <div className="absolute bottom-3 left-3 text-cyan-400/40 font-mono text-[11px] select-none pointer-events-none">
              └
            </div>
            <div className="absolute bottom-3 right-3 text-cyan-400/40 font-mono text-[11px] select-none pointer-events-none">
              ┘
            </div>

            {/* Top ID Bar */}
            <div className="flex items-center justify-between pb-3.5 border-b border-cyan-500/20">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_#00f0ff]" />
                <span className="font-mono text-xs font-semibold tracking-widest text-cyan-300 uppercase">
                  OPERATOR // {name}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[10px]">
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 font-semibold tracking-wider">
                  MALE DEV
                </span>
                <span className="text-slate-500">AF-2026</span>
              </div>
            </div>

            {/* Holographic Avatar Section */}
            <div className="py-2 sm:py-3 flex flex-col items-center text-center">
              <div className="relative mb-2.5">
                {/* Rotating Cyber Halo Ring */}
                <div
                  className="absolute -inset-2 rounded-full border border-dashed border-cyan-400/40 animate-spin"
                  style={{ animationDuration: '24s' }}
                />
                <div className="absolute -inset-3.5 rounded-full border border-violet-500/25" />

                {/* Avatar Visualizer */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-gradient-to-tr from-[#0b0e28] via-[#10173d] to-[#1a1340] border-2 border-cyan-400/70 shadow-[0_0_25px_rgba(0,240,255,0.3)] flex items-center justify-center group/avatar">
                  <img
                    src={
                      profile?.avatarUrl &&
                      profile.avatarUrl.trim().length > 0 &&
                      !profile.avatarUrl.includes('photo-1534528741775-53994a69daeb')
                        ? profile.avatarUrl
                        : defaultAvatar
                    }
                    alt={`${name} - Creative Developer`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover/avatar:scale-105"
                  />
                  {/* Subtle Scanline Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent animate-pulse pointer-events-none" />
                </div>

                {/* Online Status Beacon */}
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-emerald-400/60 shadow-[0_0_12px_rgba(16,185,129,0.5)] flex items-center gap-1.5 z-10 backdrop-blur-md">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                  </span>
                  <span className="font-mono text-[8px] font-bold text-emerald-300 uppercase tracking-wider whitespace-nowrap">
                    Active Dev
                  </span>
                </div>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white mb-0.5 tracking-tight">
                {name}
              </h3>
              <p className="font-mono text-[11px] text-cyan-400 tracking-wider mb-2 font-medium">
                Creative Developer &bull; Modern Web &amp; Spatial Engineer
              </p>

              {/* Location & Academic Batch Badges */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2">
                <div className="flex items-center gap-1 text-[11px] text-slate-300 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/10">
                  <MapPin className="w-3 h-3 text-violet-400" />
                  <span>{location}</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-cyan-300 bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-500/30 font-mono">
                  <GraduationCap className="w-3 h-3 text-cyan-400" />
                  <span>Class 10 (SSC '27)</span>
                </div>
              </div>

              {/* Tech Mastery Chips */}
              <div className="flex flex-wrap justify-center gap-1 max-w-sm">
                {['Modern Web', 'Three.js 3D', 'React 19', 'Python', 'Firebase'].map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-[9px] font-mono rounded-md bg-slate-900/90 border border-cyan-500/20 text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Live Status Diagnostics */}
            <div className="pt-3 border-t border-cyan-500/20 space-y-1.5 font-mono text-xs">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="w-3 h-3 text-violet-400" />
                  Academic Profile:
                </span>
                <span className="text-white font-medium">Class 10 (SSC 2027)</span>
              </div>
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  Core Runtime:
                </span>
                <span className="text-cyan-300 font-medium">Python 3.12 &bull; React 19</span>
              </div>
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  Availability:
                </span>
                <span className="text-emerald-400 font-medium truncate max-w-[180px]" title={availability}>
                  {availability}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Bio Narrative & Stats Counters */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          {/* Narrative Glass Card */}
          <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 shadow-xl space-y-3">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <span>Bridging Aesthetic Code with Spatial Interactivity</span>
            </h3>

            <p className="text-slate-300 leading-relaxed text-xs sm:text-sm font-light">
              {bio}
            </p>

            <p className="text-slate-300 leading-relaxed text-xs sm:text-sm font-light">
              Driven by curiosity ignited in <span className="text-cyan-300 font-medium">Class 5</span> and hands-on rigor since <span className="text-cyan-300 font-medium">2022</span>, I build production-grade web applications blending <span className="text-white font-semibold">TypeScript, React 19, Tailwind v4, Three.js 3D, and Firebase Firestore</span>. Looking forward, my creative ambition expands into <strong className="text-pink-400 font-semibold">Video Editing, Motion Graphics &amp; Spatial Design</strong>.
            </p>

            {/* Quick interactive actions (Terminal, Digital Resume, Digital Card) */}
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => {
                  sound.playClick()
                  onOpenTerminal()
                }}
                onMouseEnter={() => sound.playHover()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-mono text-xs tracking-wider transition duration-200 cursor-pointer"
              >
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span>Interactive Terminal &bull; $ afiq --bio</span>
              </button>

              {onOpenResume && (
                <button
                  onClick={() => {
                    sound.playClick()
                    onOpenResume()
                  }}
                  onMouseEnter={() => sound.playHover()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-mono text-xs tracking-wider transition duration-200 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Dynamic Resume (CV)</span>
                </button>
              )}

              {onOpenDigitalCard && (
                <button
                  onClick={() => {
                    sound.playClick()
                    onOpenDigitalCard()
                  }}
                  onMouseEnter={() => sound.playHover()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30 text-violet-300 font-mono text-xs tracking-wider transition duration-200 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4 text-violet-400" />
                  <span>AFIQ Cyber Card</span>
                </button>
              )}

              {!onOpenResume && profile?.cvUrl && (
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={profile.cvFilename || 'AFIQ_Resume.pdf'}
                  onMouseEnter={() => sound.playHover()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-mono text-xs tracking-wider transition duration-200 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Download CV</span>
                </a>
              )}
            </div>

            {/* Academic Milestones (if configured in Admin) */}
            {Array.isArray(profile?.education) && profile.education.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 font-semibold">
                  <GraduationCap className="w-4 h-4 text-cyan-400" />
                  <span>Academic Milestones</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(profile.education as EducationItem[]).map((edu, idx) => (
                    <div
                      key={edu.id || idx}
                      className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-0.5"
                    >
                      <div className="text-xs font-semibold text-white">{edu.institution}</div>
                      <div className="text-[11px] text-cyan-300">{edu.degree}</div>
                      {edu.startDate && (
                        <div className="text-[10px] text-slate-500 font-mono">{edu.startDate}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Core Metrics & Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                onMouseEnter={() => sound.playHover()}
                className="glass-panel p-2.5 sm:p-3 rounded-xl border border-white/10 hover:border-cyan-400/40 transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="p-1.5 w-fit rounded-lg bg-white/5 mb-2 group-hover:bg-cyan-500/10 transition-colors">
                  {getStatIcon(stat.icon)}
                </div>
                <div>
                  <div className="font-display text-xl sm:text-2xl font-extrabold text-white group-hover:text-cyan-300 transition-colors tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-300 mt-0.5">
                    {stat.label}
                  </div>
                  <div className="text-[9px] text-slate-500 font-mono mt-0.5">
                    {stat.subtext}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
