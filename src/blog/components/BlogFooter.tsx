import React, { useState } from 'react'
import { useBlogRouter } from '../router/BlogRouter'
import { useBlogTheme } from '../context/BlogThemeContext'
import { subscribeNewsletter } from '../services/blogService'
import { BookOpen, Send, CheckCircle2, ArrowLeft } from 'lucide-react'

export const BlogFooter: React.FC = () => {
  const { navigate } = useBlogRouter()
  const { theme, distractionFree } = useBlogTheme()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (distractionFree) {
    return null
  }

  const isDark = theme === 'dark'

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) return
    setSubmitting(true)
    try {
      await subscribeNewsletter(email.trim(), 'blog_footer')
      setSubscribed(true)
      setEmail('')
    } catch (_) {}
    setSubmitting(false)
  }

  return (
    <footer
      className={`border-t transition-colors ${
        isDark
          ? 'bg-[#05070f] border-white/10 text-slate-300'
          : 'bg-slate-50 border-slate-200 text-slate-700'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand & Editorial Mission */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  isDark ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-900 text-white'
                }`}
              >
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-display font-bold text-lg tracking-tight text-white">
                AFIQ BLOG
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 font-light leading-relaxed max-w-sm">
              An independent engineering journal &amp; technology publication. We document production systems architecture, WebGL shader math, distributed databases, and spatial frontend engineering.
            </p>
            <button
              onClick={() => navigate('/')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                isDark
                  ? 'bg-white/5 border border-white/10 text-cyan-300 hover:bg-white/10'
                  : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to 3D Portfolio</span>
            </button>
          </div>

          {/* Quick Nav Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-mono text-xs font-semibold tracking-wider uppercase text-slate-400">
              Publication
            </h4>
            <ul className="space-y-2 text-xs font-mono">
              <li>
                <button onClick={() => navigate('/blog/articles')} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  All Articles
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/blog/search')} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  Search &amp; Topics
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/blog/about')} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  About the Publication
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/blog/contact')} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  Contact Editorial
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/blog/privacy')} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/blog/terms')} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter Subscription */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-mono text-xs font-semibold tracking-wider uppercase text-slate-400">
              Newsletter Dispatch
            </h4>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              Get notified when new deep-dives into WebGL, React 19, or distributed systems go live. No spam, unsubscribe anytime.
            </p>

            {subscribed ? (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>You're subscribed! Check your inbox for updates.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    placeholder="engineer@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none transition-colors ${
                      isDark
                        ? 'bg-black/40 border-white/10 text-white focus:border-cyan-400 placeholder-slate-600'
                        : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500 placeholder-slate-400'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? '...' : <Send className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <p>&copy; {new Date().getFullYear()} AFIQ Blog &bull; Built on Google Cloud Firestore &bull; All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://github.com/afiq16" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 transition-colors">
              GitHub
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 transition-colors">
              Twitter / X
            </a>
            <button onClick={() => navigate('/blog/terms')} className="hover:text-cyan-400 transition-colors cursor-pointer">
              Terms
            </button>
            <button onClick={() => navigate('/blog/privacy')} className="hover:text-cyan-400 transition-colors cursor-pointer">
              Privacy
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
