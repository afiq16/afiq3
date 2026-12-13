import React from 'react'
import { sound } from '../utils/sound'
import type { ProfileSettings, Skill, Project } from '../types'
import {
  X,
  Printer,
  Mail,
  MapPin,
  Globe,
  GraduationCap,
  Briefcase,
  Code2,
  CheckCircle2,
} from 'lucide-react'

interface DigitalResumeModalProps {
  isOpen: boolean
  onClose: () => void
  profile?: ProfileSettings
  skills?: Skill[]
  projects?: Project[]
}

export const DigitalResumeModal: React.FC<DigitalResumeModalProps> = ({
  isOpen,
  onClose,
  profile,
  skills = [],
  projects = [],
}) => {
  if (!isOpen) return null

  const handlePrint = () => {
    sound.playClick()
    window.print()
  }

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3)

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-lg flex items-center justify-center p-4 sm:p-6 animate-fade-in print:p-0 print:bg-white print:static print:z-auto">
      <div className="w-full max-w-4xl bg-[#080d1a] border border-cyan-500/30 rounded-3xl p-6 sm:p-10 shadow-2xl max-h-[92vh] overflow-y-auto space-y-8 scrollbar-thin print:border-none print:shadow-none print:bg-white print:text-black print:max-h-none print:p-8">
        {/* Top Control Bar (Hidden when printing) */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-mono text-xs uppercase text-cyan-300 font-bold tracking-wider">
              Dynamic Digital Resume • Verified Curriculum Vitae
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold font-mono text-xs flex items-center gap-2 transition cursor-pointer shadow-lg shadow-cyan-500/20"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>

            <button
              onClick={() => {
                sound.playClick()
                onClose()
              }}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Resume Canvas */}
        <div className="space-y-8 print:text-black">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6 print:border-black/20">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight print:text-black">
                {profile?.fullName || 'AFIQ'}
              </h1>
              <p className="text-sm font-mono text-cyan-400 font-bold mt-1 print:text-cyan-700">
                Creative Developer & Modern Web & Spatial Engineer
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-xl font-sans print:text-slate-700">
                Dedicated secondary school software engineer specializing in 3D spatial graphics, WebRTC real-time systems, and high-performance WebGL interfaces.
              </p>
            </div>

            <div className="space-y-1.5 text-xs font-mono text-slate-400 print:text-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 print:text-black" />
                <span>Rajshahi, Bangladesh</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-cyan-400 print:text-black" />
                <span>{profile?.email || 'contact@afiq.dev'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-cyan-400 print:text-black" />
                <span>afiq.dev (Official Spatial Portfolio)</span>
              </div>
            </div>
          </div>

          {/* Education Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wider font-bold print:text-black">
              <GraduationCap className="w-4 h-4" />
              <span>Academic Foundation</span>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 print:border-black/20 print:bg-slate-50 space-y-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h3 className="font-bold text-white text-sm print:text-black">
                  Rajshahi Govt. Model School & College
                </h3>
                <span className="text-xs font-mono text-cyan-300 print:text-cyan-800 font-semibold">
                  Secondary School Certificate (SSC 2027 Candidate)
                </span>
              </div>
              <p className="text-xs text-slate-400 print:text-slate-700 font-sans">
                Class 10 • Science Stream • Actively engineering production-grade web systems and spatial user interfaces alongside secondary academic excellence.
              </p>
            </div>
          </div>

          {/* Core Technical Stack */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-violet-400 uppercase tracking-wider font-bold print:text-black">
              <Code2 className="w-4 h-4" />
              <span>Technical Competencies</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(skills && skills.length > 0
                ? skills.slice(0, 8).map((s) => ({ name: s.name, badge: s.masteryBadge || s.category }))
                : [
                    { name: 'TypeScript & JavaScript', badge: 'Production Master' },
                    { name: 'React 19 & Tailwind v4', badge: 'Core Framework' },
                    { name: 'Three.js & WebGL', badge: 'Spatial Graphics' },
                    { name: 'Cloud Firestore v13', badge: 'Real-time DB' },
                    { name: 'WebRTC & P2P', badge: 'P2P Video Suite' },
                    { name: 'Python Core', badge: 'Backend Automation' },
                    { name: 'Vite & Build Tooling', badge: 'Modern Bundlers' },
                    { name: 'Deterministic Security', badge: 'Firestore Rules' },
                  ]
              ).map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/10 print:border-black/20 print:bg-slate-50 space-y-0.5"
                >
                  <span className="text-xs font-bold text-white print:text-black block">
                    {item.name}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 print:text-slate-600 block">
                    {item.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Flagship Engineering Projects */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-wider font-bold print:text-black">
              <Briefcase className="w-4 h-4" />
              <span>Flagship Engineering Showcase</span>
            </div>

            <div className="space-y-3">
              {featuredProjects.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-white/[0.02] border border-white/10 print:border-black/20 print:bg-slate-50 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-white text-sm print:text-black">{p.title}</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 print:border-black/20 print:text-black">
                        {p.category}
                      </span>
                    </div>
                    {p.year && (
                      <span className="text-xs font-mono text-slate-400 print:text-slate-600">
                        {p.year}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 print:text-slate-800 leading-relaxed font-sans">
                    {p.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {p.tags?.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10 print:border-black/20 print:text-black"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verification Footnote */}
          <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/20 print:border-black/20 print:bg-white flex items-center justify-between text-xs font-mono text-slate-400 print:text-black">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 print:text-black" />
              <span>Verified Identity • Afiq (Creative Developer, Rajshahi)</span>
            </div>
            <span>SSC Batch 2027</span>
          </div>
        </div>
      </div>
    </div>
  )
}
