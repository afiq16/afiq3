import React, { useState, useEffect } from 'react'
import {
  subscribeGuestbook,
  createGuestbookEntry,
  likeGuestbookEntry,
  BASELINE_GUESTBOOK_ENTRIES,
} from '../services/dbService'
import { sound } from '../utils/sound'
import type { GuestbookEntry } from '../types'
import {
  Globe2,
  MessageSquare,
  Send,
  Star,
  MapPin,
  CheckCircle2,
} from 'lucide-react'

const AVATAR_GRADIENTS = [
  'from-cyan-400 to-blue-500',
  'from-violet-400 to-purple-600',
  'from-emerald-400 to-teal-600',
  'from-pink-400 to-rose-600',
  'from-amber-400 to-orange-500',
]

const TECH_BADGES = ['React', 'Three.js', 'WebRTC', 'TypeScript', 'Tailwind', 'Python', 'Rust']

export const GlobalGuestbook: React.FC = () => {
  const [entries, setEntries] = useState<GuestbookEntry[]>(BASELINE_GUESTBOOK_ENTRIES)
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [message, setMessage] = useState('')
  const [techBadge, setTechBadge] = useState('React')
  const [selectedGradient, setSelectedGradient] = useState(AVATAR_GRADIENTS[0])
  const [submitting, setSubmitting] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const unsub = subscribeGuestbook((list) => {
      if (list && list.length > 0) {
        setEntries(list)
      }
    })
    return () => unsub()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !message.trim()) return

    sound.playClick()
    setSubmitting(true)
    try {
      await createGuestbookEntry({
        name: name.trim(),
        location: location.trim() || 'Global Coordinate',
        message: message.trim(),
        techBadge,
        avatarColor: selectedGradient,
      })

      sound.playSuccess()
      setToastMessage('Cyber signature broadcasted to Global Guestbook!')
      setTimeout(() => setToastMessage(null), 4000)

      setName('')
      setLocation('')
      setMessage('')
    } catch (err: any) {
      alert(`Error signing guestbook: ${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleStar = async (entry: GuestbookEntry) => {
    if (starredIds[entry.id]) return

    sound.playClick()
    setStarredIds((prev) => ({ ...prev, [entry.id]: true }))
    setEntries((prev) =>
      prev.map((item) => (item.id === entry.id ? { ...item, stars: (item.stars || 0) + 1 } : item))
    )
    await likeGuestbookEntry(entry.id)
  }

  return (
    <section id="guestbook" className="relative scroll-mt-24 sm:scroll-mt-28 lg:scroll-mt-32 py-6 sm:py-8 lg:py-10 px-4 sm:px-8 max-w-7xl mx-auto z-10">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs flex items-center gap-2 shadow-2xl backdrop-blur-xl animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-xs">
          <Globe2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>INNOVATION 06 • GLOBAL CYBER SIGNATURES</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Global Guestbook
        </h2>
        <p className="text-slate-400 text-sm font-sans leading-relaxed">
          Leave your permanent mark on Afiq's cyber signature board. Synced worldwide in real-time across Cloud Firestore.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Form */}
        <div className="lg:col-span-5 rounded-3xl glass-panel border border-white/10 bg-[#060913]/80 p-6 sm:p-8 space-y-5 shadow-2xl">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-white text-base">Sign the Guestbook</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Your Name / Handle *</label>
              <input
                type="text"
                required
                placeholder="e.g. Kenji Tanaka"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Your City / Country</label>
              <input
                type="text"
                placeholder="e.g. Tokyo, Japan"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Primary Tech Stack</label>
              <select
                value={techBadge}
                onChange={(e) => setTechBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#030014] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-emerald-400"
              >
                {TECH_BADGES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">Avatar Aura</label>
              <div className="flex items-center gap-2">
                {AVATAR_GRADIENTS.map((grad, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedGradient(grad)}
                    className={`w-7 h-7 rounded-full bg-gradient-to-tr ${grad} transition-transform ${
                      selectedGradient === grad ? 'scale-125 ring-2 ring-white shadow-lg' : 'opacity-60'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Cyber Message *</label>
              <textarea
                rows={3}
                required
                placeholder="Drop an encouraging word, thoughts on the 3D spatial UI, or a greeting from your city..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:outline-none focus:border-emerald-400 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-extrabold font-mono text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Broadcasting...' : 'Broadcast Signature'}</span>
            </button>
          </form>
        </div>

        {/* Right: Realtime Signature Stream */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-2">
            <span>LIVE SIGNATURE STREAM ({entries.length})</span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Realtime Synced</span>
            </span>
          </div>

          <div className="space-y-3.5 max-h-[580px] overflow-y-auto pr-1 scrollbar-thin">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="p-5 rounded-2xl glass-panel border border-white/10 bg-[#060913]/60 hover:border-emerald-500/30 transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${
                        entry.avatarColor || 'from-cyan-400 to-blue-500'
                      } flex items-center justify-center text-black font-extrabold text-sm shadow-md`}
                    >
                      {entry.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{entry.name}</span>
                        {entry.verified && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            Verified
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-500" />
                          {entry.location}
                        </span>
                        <span>•</span>
                        <span className="text-cyan-400">{entry.techBadge}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleStar(entry)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition cursor-pointer ${
                      starredIds[entry.id]
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                        : 'bg-white/5 text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        starredIds[entry.id] ? 'fill-amber-400 text-amber-400' : ''
                      }`}
                    />
                    <span>{entry.stars || 1}</span>
                  </button>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans pl-12">
                  "{entry.message}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
