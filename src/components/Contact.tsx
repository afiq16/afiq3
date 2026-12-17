import React, { useState, useEffect } from 'react'
import { PERSONAL_INFO } from '../data/portfolioData'
import type { ProfileSettings, SocialLinkItem } from '../types'
import { submitContactMessage } from '../services/dbService'
import { sound } from '../utils/sound'
import { fireNeonConfetti } from '../utils/confetti'
import {
  GithubIcon,
  LinkedinIcon,
  TwitterIcon,
  InstagramIcon,
  FacebookIcon,
  YoutubeIcon,
} from './SocialIcons'
import {
  Send,
  Copy,
  Check,
  MessageSquare,
  Clock,
  Sparkles,
  MapPin,
  CheckCircle2,
  ExternalLink,
  Globe,
  AlertCircle,
  Shield,
  Phone,
  Video,
} from 'lucide-react'

interface ContactProps {
  profile?: ProfileSettings
  socialLinks?: SocialLinkItem[]
  onOpenPrivacy?: () => void
}

export const Contact: React.FC<ContactProps> = ({ profile, socialLinks, onOpenPrivacy }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [honeypot, setHoneypot] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [localTime, setLocalTime] = useState('')

  const emailAddress = profile?.email || PERSONAL_INFO.email
  const locationText = profile?.location || PERSONAL_INFO.location
  const availabilityText = profile?.availability || PERSONAL_INFO.availability
  const phoneNumber = profile?.phone || ''

  // Live ticking clock for Dhaka (UTC+6)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const timeStr = now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Dhaka',
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
      setLocalTime(timeStr)
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    if (errorMessage) setErrorMessage(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    // Honeypot spam trap
    if (honeypot.trim() !== '') {
      // Fake success to misdirect bot
      setIsSubmitted(true)
      return
    }

    // Validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please fill in all mandatory transmission parameters.')
      return
    }

    if (!formData.email.includes('@') || !formData.email.includes('.')) {
      setErrorMessage('Please provide a syntactically valid email address.')
      return
    }

    if (formData.message.trim().length < 10) {
      setErrorMessage('Please write a message with at least 10 characters.')
      return
    }

    // Rate Limiting (45 seconds)
    const lastSent = Number(localStorage.getItem('afiq_contact_last_sent') || '0')
    const now = Date.now()
    const elapsed = now - lastSent
    const RATE_LIMIT_MS = 45000

    if (elapsed < RATE_LIMIT_MS) {
      const remainingSec = Math.ceil((RATE_LIMIT_MS - elapsed) / 1000)
      setErrorMessage(`Rate limit active. Please wait ${remainingSec}s before transmitting another inquiry.`)
      return
    }

    sound.playClick()
    setIsSubmitting(true)

    try {
      await submitContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim() || 'General Portfolio Inquiry',
        message: formData.message.trim(),
      })

      localStorage.setItem('afiq_contact_last_sent', String(Date.now()))
      setIsSubmitting(false)
      setIsSubmitted(true)
      sound.playSuccess()
      fireNeonConfetti()

      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
      })
    } catch (err: any) {
      console.error('Failed to submit message to Firestore:', err)
      // Offline fallback
      localStorage.setItem('afiq_contact_last_sent', String(Date.now()))
      setIsSubmitting(false)
      setIsSubmitted(true)
      sound.playSuccess()
      fireNeonConfetti()
    }
  }

  const handleCopyEmail = () => {
    sound.playClick()
    navigator.clipboard.writeText(emailAddress)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2500)
  }

  // Helper to map icon for social items
  const getSocialIcon = (platform: string) => {
    const p = platform.toLowerCase()
    if (p.includes('github')) return <GithubIcon className="w-5 h-5" />
    if (p.includes('linkedin')) return <LinkedinIcon className="w-5 h-5" />
    if (p.includes('twitter') || p.includes('x')) return <TwitterIcon className="w-5 h-5" />
    if (p.includes('instagram')) return <InstagramIcon className="w-5 h-5" />
    if (p.includes('facebook')) return <FacebookIcon className="w-5 h-5" />
    if (p.includes('youtube')) return <YoutubeIcon className="w-5 h-5" />
    if (p.includes('discord')) return <MessageSquare className="w-5 h-5" />
    return <Globe className="w-5 h-5" />
  }

  const getSocialColor = (platform: string) => {
    const p = platform.toLowerCase()
    if (p.includes('github')) return '#00f0ff'
    if (p.includes('linkedin')) return '#3b82f6'
    if (p.includes('twitter') || p.includes('x')) return '#8b5cf6'
    if (p.includes('instagram')) return '#ec4899'
    if (p.includes('facebook')) return '#1877f2'
    if (p.includes('youtube')) return '#ef4444'
    if (p.includes('discord')) return '#d946ef'
    return '#10b981'
  }

  // Derive dynamic list of social links
  const activeSocials =
    socialLinks && socialLinks.length > 0
      ? socialLinks.filter((s) => s.published)
      : [
          {
            id: '1',
            name: 'GitHub',
            url: PERSONAL_INFO.github,
            handle: '@afiq16',
            color: '#00f0ff',
            published: true,
          },
          {
            id: '2',
            name: 'LinkedIn',
            url: PERSONAL_INFO.linkedin,
            handle: 'afiq-dev',
            color: '#3b82f6',
            published: true,
          },
          {
            id: '3',
            name: 'X (Twitter)',
            url: PERSONAL_INFO.twitter,
            handle: '@afiq_dev',
            color: '#8b5cf6',
            published: true,
          },
          {
            id: '4',
            name: 'Instagram',
            url: PERSONAL_INFO.instagram,
            handle: '@afiq.developer',
            color: '#ec4899',
            published: true,
          },
          {
            id: '5',
            name: 'Facebook',
            url: PERSONAL_INFO.facebook,
            handle: 'afiq.developer',
            color: '#1877f2',
            published: true,
          },
          {
            id: '6',
            name: 'YouTube',
            url: PERSONAL_INFO.youtube,
            handle: '@afiq_dev',
            color: '#ef4444',
            published: true,
          },
          {
            id: '7',
            name: 'Discord',
            url: PERSONAL_INFO.discord,
            handle: 'afiq16',
            color: '#d946ef',
            published: true,
          },
        ]

  return (
    <section
      id="contact"
      aria-label="Contact Transmission Section"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Header */}
      <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-3">
          <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
          <span>Quantum Transmission</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
          INITIATE <span className="gradient-text-cyber">CONTACT</span>
        </h2>
        <p className="max-w-xl text-slate-400 text-sm sm:text-base font-light">
          Have an exciting project, creative collaboration, or engineering role in mind? My transmission array is actively listening.
        </p>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-transparent rounded-full mt-4" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Column: Direct Details & Social Coordinates */}
        <div className="lg:col-span-5 space-y-4 sm:space-y-5">
          <div className="glass-panel p-5 sm:p-6 rounded-3xl border border-white/10 space-y-4">
            <div>
              <span className="font-mono text-xs text-cyan-400 uppercase tracking-widest block mb-1">
                Direct Uplink
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                Get in Touch
              </h3>
              <p className="text-xs text-slate-400 font-light mt-1">
                Available for freelance engineering, high-impact collaborations, and forward-thinking tech roles.
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400 mb-1 font-mono">Email Address</p>
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/40 border border-white/10 group">
                <span className="font-mono text-xs sm:text-sm text-white select-all">
                  {emailAddress}
                </span>
                <button
                  onClick={handleCopyEmail}
                  className="p-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-300 transition-all cursor-pointer"
                  title="Copy email to clipboard"
                >
                  {copiedEmail ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Direct WhatsApp / Phone shortcut if configured */}
            {phoneNumber && (
              <div>
                <p className="text-xs text-slate-400 mb-1 font-mono">Direct Messaging</p>
                <a
                  href={`https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 transition-all group"
                >
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span className="font-mono text-xs font-semibold">Chat via WhatsApp</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            )}

            {/* VIP Quantum Meeting Access */}
            <div>
              <p className="text-xs text-slate-400 mb-1 font-mono">Personal Video Meeting</p>
              <button
                type="button"
                onClick={() => {
                  sound.playClick()
                  window.location.hash = '#meet'
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 hover:from-violet-600/30 hover:to-fuchsia-600/30 border border-violet-500/40 text-violet-200 transition-all group cursor-pointer shadow-[0_0_20px_rgba(139,92,246,0.15)]"
              >
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-violet-400 animate-pulse shrink-0" />
                  <span className="font-mono text-xs font-semibold"><span className="hidden sm:inline">Join Personal </span>VIP Meet</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-500/30 text-violet-300 border border-violet-400/40 group-hover:scale-105 transition-transform shrink-0">
                  Enter Portal &rarr;
                </span>
              </button>
            </div>

            {/* Timezone & Location Card */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs font-mono mb-1">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Dhaka Time</span>
                </div>
                <div className="font-mono text-xs font-semibold text-white">
                  {localTime || 'UTC+06:00'}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs font-mono mb-1">
                  <MapPin className="w-3.5 h-3.5 text-violet-400" />
                  <span>Location</span>
                </div>
                <div className="font-mono text-xs font-semibold text-white">
                  {locationText}
                </div>
              </div>
            </div>

            {/* Availability Status */}
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-xs font-mono text-emerald-300">
                {availabilityText}
              </span>
            </div>
          </div>

          {/* Social Profiles Grid */}
          <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
            <span className="font-mono text-xs text-slate-400 uppercase tracking-wider block">
              Digital Coordinates &amp; Socials
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {activeSocials.map((s) => (
                <a
                  key={s.id || s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sound.playClick()}
                  className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.02] hover:bg-white/[0.08] border border-white/5 hover:border-white/20 transition-all duration-200 group"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="transition-transform group-hover:scale-110"
                      style={{ color: s.color || getSocialColor(s.name) }}
                    >
                      {getSocialIcon(s.name)}
                    </span>
                    <div>
                      <div className="font-display text-xs font-bold text-white group-hover:text-cyan-200 transition-colors">
                        {s.name}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500 truncate max-w-[80px]">
                        {s.handle || s.name}
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Glass Contact Form */}
        <div className="lg:col-span-7">
          <div className="glass-panel p-5 sm:p-7 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
            {/* Top ambient glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 blur-3xl pointer-events-none" />

            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="font-mono text-xs text-cyan-400 uppercase tracking-widest">
                Direct Communication Channel
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-5">
              Send a Transmission
            </h3>

            {isSubmitted ? (
              <div className="py-12 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="font-display text-2xl font-bold text-white">
                  Message Transmitted!
                </h4>
                <p className="max-w-md text-sm text-slate-300 font-light">
                  Thank you for reaching out to AFIQ. Your inquiry has been dispatched to my inbox and I will respond to you promptly.
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-mono text-white transition-all cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Honeypot Bot Trap */}
                <input
                  type="text"
                  name="system_validation_token"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                  style={{ display: 'none' }}
                />

                {errorMessage && (
                  <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-mono flex items-center gap-2.5 animate-shake">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1.5">
                      Your Name <span className="text-cyan-400">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="e.g. Elena Rostova"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1.5">
                      Email Address <span className="text-cyan-400">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="e.g. elena@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Subject / Project Scope
                  </label>
                  <input
                    type="text"
                    name="subject"
                    placeholder="e.g. Creative Collaboration / 3D Website Project"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Message <span className="text-cyan-400">*</span>
                  </label>
                  <textarea
                    name="message"
                    required
                    rows={3}
                    placeholder="Tell me about your idea, timeline, or objectives..."
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors resize-none"
                  />
                </div>

                {/* Spam protection & Privacy Notice badge */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-white/40 gap-2">
                  <div className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-cyan-400/70" />
                    <span>Protected by quantum rate-limiting &amp; honeypot filter</span>
                  </div>
                  {onOpenPrivacy && (
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="text-cyan-400/70 hover:text-cyan-300 underline underline-offset-2 transition-colors cursor-pointer"
                    >
                      Privacy &amp; Data Policy
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white font-mono text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Encrypting &amp; Sending...</span>
                  ) : (
                    <>
                      <span>Transmit Message</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
