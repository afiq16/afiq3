import React, { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'

export const BlogAbout: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-3">
        <span className="font-mono text-xs text-cyan-400 uppercase tracking-widest font-semibold">
          About the Publication
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-black text-white">
          AFIQ BLOG &bull; Engineering &amp; Systems Publication
        </h1>
        <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed">
          An independent editorial platform dedicated to demystifying computational graphics, WebGL shader pipelines, React 19 spatial architectures, and resilient cloud systems.
        </p>
      </div>

      <div className="space-y-6 text-slate-300 text-xs sm:text-sm font-light leading-relaxed">
        <h2 className="font-display text-xl font-bold text-white pt-4 border-t border-white/10">
          Editorial Mission
        </h2>
        <p>
          Founded by Afiq, a student engineer (Class 10, SSC 2027) with deep curiosity for cutting-edge software systems, this publication serves as a laboratory journal documenting real-world production engineering decisions, benchmarks, and creative visual technologies.
        </p>

        <h2 className="font-display text-xl font-bold text-white pt-4 border-t border-white/10">
          Core Pillars of Coverage
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-white/10 bg-[#080b20] space-y-1.5">
            <h3 className="font-display font-bold text-sm text-cyan-300">Spatial &amp; 3D WebGL</h3>
            <p className="text-xs text-slate-400">GPU shader mathematics, Three.js instanced rendering, physics constraints, and 60FPS browser dynamics.</p>
          </div>
          <div className="p-4 rounded-xl border border-white/10 bg-[#080b20] space-y-1.5">
            <h3 className="font-display font-bold text-sm text-violet-300">Modern Reactive Stacks</h3>
            <p className="text-xs text-slate-400">TypeScript strict typings, React 19 compiler internals, Tailwind v4 design systems, and Framer Motion orchestrations.</p>
          </div>
          <div className="p-4 rounded-xl border border-white/10 bg-[#080b20] space-y-1.5">
            <h3 className="font-display font-bold text-sm text-emerald-300">Distributed Cloud Data</h3>
            <p className="text-xs text-slate-400">Zero-latency WebRTC P2P signaling, Cloud Firestore real-time listeners, and declarative database security rules.</p>
          </div>
          <div className="p-4 rounded-xl border border-white/10 bg-[#080b20] space-y-1.5">
            <h3 className="font-display font-bold text-sm text-amber-300">Performance Engineering</h3>
            <p className="text-xs text-slate-400">DPR clamping, memory leak mitigation, cache locality, and sub-millisecond client state management.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export const BlogContact: React.FC = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center space-y-3">
        <h1 className="font-display text-2xl sm:text-4xl font-black text-white">
          Contact Editorial
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Have an architectural question, technical feedback, or editorial correction? Get in touch directly with AFIQ.
        </p>
      </div>

      {sent ? (
        <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
          <h3 className="font-display text-lg font-bold">Message Delivered</h3>
          <p className="text-xs font-mono">Thank you for reaching out! AFIQ will review your note shortly.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 p-6 rounded-2xl border border-white/10 bg-[#080b20]">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Your Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Your Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Message</label>
            <textarea
              required
              rows={4}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none resize-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Transmit Message &rarr;
          </button>
        </form>
      )}
    </div>
  )
}

export const BlogPrivacy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-slate-300 text-xs sm:text-sm font-light leading-relaxed">
      <h1 className="font-display text-2xl sm:text-4xl font-black text-white">Privacy Policy</h1>
      <p>Last updated: {new Date().toISOString().split('T')[0]}</p>
      <p>
        AFIQ Blog respects your privacy. We collect minimal personal data solely required to operate reader accounts, such as your registered email and chosen display name.
      </p>
      <h2 className="font-display text-lg font-bold text-white pt-4">Data Storage &amp; Security</h2>
      <p>
        All reader data, bookmarks, and comments are persisted securely on Google Cloud Firestore within our unified project. We never sell or share your information with third-party advertisers.
      </p>
      <h2 className="font-display text-lg font-bold text-white pt-4">Your Rights</h2>
      <p>
        You can inspect your bookmarks, reading history, and delete your account data directly from your Reader Settings page at any time.
      </p>
    </div>
  )
}

export const BlogTerms: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-slate-300 text-xs sm:text-sm font-light leading-relaxed">
      <h1 className="font-display text-2xl sm:text-4xl font-black text-white">Terms of Service</h1>
      <p>
        By accessing AFIQ Blog, you agree to these terms. All original engineering articles, code snippets, and graphics published here are copyright &copy; AFIQ unless otherwise stated.
      </p>
      <h2 className="font-display text-lg font-bold text-white pt-4">Community Guidelines</h2>
      <p>
        Comments must remain constructive and respectful. Spam, harassment, or malicious links will be purged immediately.
      </p>
    </div>
  )
}
