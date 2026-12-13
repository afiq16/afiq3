import React from 'react'
import { X, ShieldCheck, Database, Cookie, Lock, EyeOff } from 'lucide-react'

interface PrivacyPolicyModalProps {
  isOpen: boolean
  onClose: () => void
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-2xl bg-[#09061c]/95 border border-cyan-500/30 rounded-2xl p-6 sm:p-8 shadow-[0_0_50px_rgba(0,240,255,0.15)] text-white max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Top Glow Line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-syne text-white">Privacy & Transparency</h3>
              <p className="text-xs text-white/50">How your data and privacy are safeguarded</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Sections */}
        <div className="space-y-6 text-sm text-white/80 leading-relaxed font-sans">
          {/* Section 1 */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2.5 text-cyan-400 font-semibold mb-2">
              <EyeOff className="w-4 h-4" />
              <span>Zero Invasive Tracking</span>
            </div>
            <p className="text-xs text-white/70">
              AFIQ&apos;s portfolio does not use invasive surveillance pixels, third-party marketing trackers, or cross-site fingerprinting. We do not sell or monetize visitor information.
            </p>
          </div>

          {/* Section 2 */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2.5 text-violet-400 font-semibold mb-2">
              <Database className="w-4 h-4" />
              <span>Local Storage Preferences</span>
            </div>
            <p className="text-xs text-white/70">
              Features such as your cursor preference, reduced motion setting, bookmarked projects, and project appreciation clicks are stored strictly inside your own browser using standard Web LocalStorage. You can reset these at any time via the Visitor Experience settings.
            </p>
          </div>

          {/* Section 3 */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2.5 text-emerald-400 font-semibold mb-2">
              <Cookie className="w-4 h-4" />
              <span>Anonymous Analytics</span>
            </div>
            <p className="text-xs text-white/70">
              Anonymous session counters measure overall page traffic and broad device types (Desktop vs Mobile) to ensure optimal rendering performance across devices. No personally identifiable IP or location history is logged.
            </p>
          </div>

          {/* Section 4 */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2.5 text-amber-400 font-semibold mb-2">
              <Lock className="w-4 h-4" />
              <span>Inquiries & Communication</span>
            </div>
            <p className="text-xs text-white/70">
              When you send a message through the contact form or submit a review, your provided name, email, and message are encrypted in transit and stored securely in Cloud Firestore, accessible solely by AFIQ for communication purposes.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between">
          <span className="text-[11px] text-white/40">Last updated: December 2026</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-semibold transition-all"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  )
}
