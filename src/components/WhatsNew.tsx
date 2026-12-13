import React, { useState } from 'react'
import type { Announcement, SiteVersionSettings } from '../types'
import { sound } from '../utils/sound'
import {
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Tag,
  Rocket,
  CheckCircle2,
  Cpu,
  Clock,
} from 'lucide-react'

interface WhatsNewProps {
  announcements?: Announcement[]
  siteVersion?: SiteVersionSettings
  onOpenModal?: () => void
}

export const WhatsNew: React.FC<WhatsNewProps> = ({
  announcements = [],
  siteVersion,
  onOpenModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  const version = siteVersion?.version || 'v2.5.0'
  const releaseName = siteVersion?.releaseName || 'AFIQ Quantum Core'
  const releaseDate = siteVersion?.releasedAt || '2026-12-13'
  const channel = siteVersion?.channel || 'production'

  const categories = ['All', 'Update', 'Release', 'Milestone', 'Notice']

  const filtered = announcements.filter((item) => {
    if (!item.published) return false
    if (selectedCategory === 'All') return true
    return item.category?.toLowerCase() === selectedCategory.toLowerCase()
  })

  // Format date nicely
  const formatDate = (dStr?: string) => {
    if (!dStr) return 'Recent'
    try {
      const d = new Date(dStr)
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return dStr
    }
  }

  return (
    <section
      id="whats-new"
      aria-label="What's New and Releases Section"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full overflow-hidden"
    >
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-br from-cyan-500/10 via-violet-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Section Header */}
      <div className="relative z-10 text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-3">
        {/* Cyber Version & Release Status Badge */}
        <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1 rounded-full bg-[#060a1d]/80 border border-cyan-400/30 backdrop-blur-xl shadow-[0_0_20px_rgba(0,240,255,0.15)]">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="font-mono text-[11px] sm:text-xs font-bold text-cyan-300 tracking-wider">
            SYS.VER // {version}
          </span>
          <span className="text-slate-600 font-mono">•</span>
          <span className="font-mono text-[10px] sm:text-[11px] text-emerald-400 uppercase font-semibold">
            {channel} Ready
          </span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-300 tracking-tight">
          What&apos;s New &amp; Releases
        </h2>

        <p className="font-mono text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto">
          Direct stream of new feature deployments, creative additions, and platform upgrades
          synchronized live through Firebase Cloud.
        </p>

        {/* System Version Spec Card */}
        {siteVersion && (
          <div className="mt-4 p-3.5 sm:p-4 rounded-2xl bg-[#070c24]/80 border border-white/10 backdrop-blur-md max-w-xl mx-auto text-left shadow-lg space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-400/30">
                  <Rocket className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-mono text-[10px] text-cyan-400 uppercase tracking-wider font-bold">
                    Active Architecture Engine
                  </div>
                  <div className="font-display font-bold text-sm text-white">
                    {releaseName}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="font-mono text-[10px] text-slate-400 block">Released:</span>
                <span className="font-mono text-xs text-amber-300 font-semibold">{releaseDate}</span>
              </div>
            </div>

            {siteVersion.changelogSummary && (
              <p className="font-mono text-[11px] text-slate-300 pt-1 border-t border-white/5 leading-relaxed">
                {siteVersion.changelogSummary}
              </p>
            )}

            {siteVersion.features && siteVersion.features.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1.5">
                {siteVersion.features.slice(0, 4).map((feat, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-950/60 text-cyan-300 border border-cyan-500/20"
                  >
                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                    <span>{feat}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center justify-center flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              sound.playClick()
              setSelectedCategory(cat)
            }}
            className={`px-4 py-1.5 rounded-xl font-mono text-xs transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-bold shadow-[0_0_15px_rgba(0,240,255,0.35)]'
                : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Announcements & Additions */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className={`group relative rounded-3xl p-6 bg-[#060a1c]/90 border transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden shadow-lg ${
                item.isImportant
                  ? 'border-amber-500/50 shadow-[0_0_25px_rgba(245,158,11,0.15)] hover:border-amber-400'
                  : 'border-white/10 hover:border-cyan-500/50 hover:shadow-[0_0_25px_rgba(0,240,255,0.15)]'
              }`}
            >
              {/* Corner Glow Accent */}
              <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-400/5 group-hover:bg-cyan-400/15 rounded-full blur-xl transition-all pointer-events-none" />

              <div className="space-y-4">
                {/* Meta Header */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                      item.category?.toLowerCase() === 'release'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : item.category?.toLowerCase() === 'milestone'
                        ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                        : item.category?.toLowerCase() === 'notice'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    }`}
                  >
                    <Tag className="w-3 h-3" />
                    <span>{item.category || 'Update'}</span>
                  </span>

                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    <span>{formatDate(item.date)}</span>
                  </div>
                </div>

                {/* Important Ribbon */}
                {item.isImportant && (
                  <div className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-300 font-bold bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-md">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Featured System Upgrade</span>
                  </div>
                )}

                {/* Title */}
                <h3 className="font-display font-bold text-lg text-white group-hover:text-cyan-300 transition-colors leading-snug">
                  {item.title}
                </h3>

                {/* Optional Image */}
                {item.imageUrl && (
                  <div className="w-full h-36 rounded-xl overflow-hidden border border-white/10 bg-black/40">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                )}

                {/* Content */}
                <p className="font-sans text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {item.content}
                </p>
              </div>

              {/* Action Footer */}
              <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Verified Deploy
                </span>
                {onOpenModal && (
                  <button
                    onClick={() => {
                      sound.playClick()
                      onOpenModal()
                    }}
                    className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors cursor-pointer group-hover:translate-x-0.5 transform"
                  >
                    <span>View Modal</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 rounded-3xl bg-[#060a1c]/60 border border-white/10 text-center max-w-xl mx-auto space-y-4 backdrop-blur-md">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-400 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(0,240,255,0.2)]">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div className="font-display font-bold text-lg text-white">
            No Active Announcements in {selectedCategory}
          </div>
          <p className="font-mono text-xs text-slate-400 leading-relaxed">
            All system channels are nominal. Switch categories or check back soon for the next
            release cycle.
          </p>
        </div>
      )}

      {/* Global View All / Modal Trigger Button */}
      {onOpenModal && announcements.length > 0 && (
        <div className="mt-12 text-center">
          <button
            onClick={() => {
              sound.playClick()
              onOpenModal()
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500/20 via-violet-500/20 to-pink-500/20 hover:from-cyan-500/30 hover:to-violet-500/30 border border-cyan-400/40 text-cyan-200 hover:text-white font-mono text-xs font-bold transition-all shadow-[0_0_20px_rgba(0,240,255,0.15)] cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Open System Announcements Drawer ({announcements.length})</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      )}
    </section>
  )
}
