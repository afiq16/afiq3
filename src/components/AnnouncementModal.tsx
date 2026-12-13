import React, { useState } from 'react'
import type { Announcement } from '../types'
import { sound } from '../utils/sound'
import {
  Megaphone,
  X,
  Calendar,
  Sparkles,
  Star,
  Bell,
} from 'lucide-react'

interface AnnouncementModalProps {
  announcements: Announcement[]
  isOpen: boolean
  onClose: () => void
}

export const AnnouncementModal: React.FC<AnnouncementModalProps> = ({
  announcements,
  isOpen,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  if (!isOpen) return null

  const categories = ['All', 'Update', 'Release', 'Milestone', 'Maintenance', 'Notice']

  const filtered = announcements.filter((item) => {
    if (selectedCategory === 'All') return true
    return item.category?.toLowerCase() === selectedCategory.toLowerCase()
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-[#060913]/95 border border-white/10 shadow-[0_0_50px_rgba(0,240,255,0.15)] overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-b from-cyan-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-gradient-to-t from-violet-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="relative z-10 flex items-center justify-between p-6 border-b border-white/10 bg-[#080d1a]/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Updates & Announcements
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  {announcements.length} Available
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Official changelogs, architecture updates, and milestones from AFIQ.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick()
              onClose()
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Pills */}
        <div className="relative z-10 px-6 py-3 border-b border-white/5 bg-white/[0.02] flex items-center gap-2 overflow-x-auto scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                sound.playClick()
                setSelectedCategory(cat)
              }}
              className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 shadow-sm'
                  : 'bg-white/5 border border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="relative z-10 flex-1 overflow-y-auto p-6 space-y-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Bell className="w-8 h-8 mx-auto text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-300">No updates in this category</p>
              <p className="text-xs text-slate-500">Check back soon for new project announcements.</p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all backdrop-blur-xl ${
                  item.isImportant
                    ? 'bg-gradient-to-r from-amber-500/10 via-[#080d1a]/80 to-[#080d1a]/80 border-amber-500/30'
                    : 'bg-[#080d1a]/70 border-white/10 hover:border-cyan-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {item.category}
                    </span>

                    {item.isImportant && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        <Star className="w-3 h-3 fill-amber-300" />
                        Important
                      </span>
                    )}

                    <span className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Calendar className="w-3 h-3" />
                      {item.date}
                    </span>
                  </div>
                </div>

                <h4 className="text-base font-bold text-white mb-2 leading-snug">
                  {item.title}
                </h4>

                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {item.content}
                </p>

                {item.imageUrl && (
                  <div className="mt-3">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="max-h-52 w-full object-cover rounded-xl border border-white/10"
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="relative z-10 px-6 py-4 border-t border-white/10 bg-[#080d1a]/80 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-mono text-[11px]">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AFIQ Official Broadcast Channel</span>
          </span>

          <button
            type="button"
            onClick={() => {
              sound.playClick()
              onClose()
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
