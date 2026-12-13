import React, { useState, useEffect } from 'react'
import type { MaintenanceSettings, SocialLinkItem } from '../types'
import { sound } from '../utils/sound'
import {
  Clock,
  Radio,
  Shield,
  Sparkles,
  Lock,
  ExternalLink,
  CheckCircle2,
  Cpu,
  RefreshCw,
  Eye,
} from 'lucide-react'
import {
  GithubIcon,
  TwitterIcon,
} from './SocialIcons'

interface MaintenanceScreenProps {
  settings: MaintenanceSettings
  socialLinks?: SocialLinkItem[]
  isAdmin: boolean
  onOpenAdmin: () => void
  onTogglePreview?: () => void
  onDisableMaintenance?: () => Promise<void>
}

export const MaintenanceScreen: React.FC<MaintenanceScreenProps> = ({
  settings,
  socialLinks = [],
  isAdmin,
  onOpenAdmin,
  onTogglePreview,
  onDisableMaintenance,
}) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number
    hours: number
    minutes: number
    seconds: number
    isExpired: boolean
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false })

  const [isDisabling, setIsDisabling] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Calculate dynamic countdown if returnDateTime is provided
  useEffect(() => {
    if (!settings.returnDateTime) return

    const calculateTime = () => {
      const target = new Date(settings.returnDateTime!).getTime()
      const now = new Date().getTime()
      const difference = target - now

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true })
        return
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      setTimeLeft({ days, hours, minutes, seconds, isExpired: false })
    }

    calculateTime()
    const interval = setInterval(calculateTime, 1000)
    return () => clearInterval(interval)
  }, [settings.returnDateTime])

  const handleQuickDisable = async () => {
    if (!onDisableMaintenance) return
    sound.playClick()
    try {
      setIsDisabling(true)
      await onDisableMaintenance()
      sound.playSuccess()
      setToastMessage('Maintenance mode disabled. Normal site restored!')
      setTimeout(() => setToastMessage(null), 3000)
    } catch (err: any) {
      alert(`Error disabling maintenance: ${err.message}`)
    } finally {
      setIsDisabling(false)
    }
  }

  const getStatusBadge = () => {
    switch (settings.statusType) {
      case 'emergency':
        return {
          label: 'EMERGENCY MAINTENANCE PROTOCOL',
          color: 'from-rose-500/20 to-red-500/10 border-rose-500/40 text-rose-300',
          dot: 'bg-rose-400',
        }
      case 'upgrade':
        return {
          label: 'CORE ENGINE & 3D UPGRADE',
          color: 'from-violet-500/20 to-purple-500/10 border-violet-500/40 text-violet-300',
          dot: 'bg-violet-400',
        }
      case 'scheduled':
      default:
        return {
          label: 'SCHEDULED SYSTEM OPTIMIZATION',
          color: 'from-amber-500/20 to-orange-500/10 border-amber-500/40 text-amber-300',
          dot: 'bg-amber-400',
        }
    }
  }

  const badge = getStatusBadge()

  return (
    <div className="relative min-h-screen w-full bg-[#030014] text-slate-100 flex flex-col justify-between overflow-hidden select-none font-sans">
      {/* 1. Cyber Ambient Background & Scanlines */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-cyan-500/10 blur-[130px]" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-violet-600/10 blur-[140px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-amber-500/5 blur-[160px]" />
        
        {/* Futuristic Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(0, 240, 255, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.4) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />

        {/* Diagonal Cyber Stripes */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-80 animate-pulse" />
      </div>

      {/* 2. Admin Control Bar (Visible ONLY when logged-in as admin) */}
      {isAdmin && (
        <div className="relative z-50 w-full bg-amber-500/10 border-b border-amber-500/30 backdrop-blur-xl px-4 py-2.5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5 text-xs font-mono text-amber-300">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span className="font-bold uppercase tracking-wider">
              Admin Mode: Maintenance is Active for Public Visitors
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onTogglePreview && (
              <button
                onClick={() => {
                  sound.playClick()
                  onTogglePreview()
                }}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Public Site</span>
              </button>
            )}

            <button
              onClick={handleQuickDisable}
              disabled={isDisabling}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isDisabling ? 'animate-spin' : ''}`} />
              <span>Turn Off Maintenance</span>
            </button>

            <button
              onClick={() => {
                sound.playClick()
                onOpenAdmin()
              }}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-cyan-400" />
              <span>Open Dashboard</span>
            </button>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono shadow-xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 3. Main Center Content — Inspired by eFootball Maintenance Experience */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12 max-w-4xl mx-auto text-center">
        {/* Animated Hologram Graphic / Server Core */}
        <div className="relative mb-8 group">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#080d1a] to-[#121c33] border border-amber-500/40 flex items-center justify-center shadow-[0_0_50px_rgba(245,158,11,0.2)] relative overflow-hidden">
            {/* Spinning radar sweep */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-amber-500/20 via-transparent to-transparent animate-spin duration-[4000ms]" />
            <div className="relative z-10 p-5 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-center">
              <Cpu className="w-10 h-10 text-amber-400 animate-pulse" />
            </div>
          </div>

          {/* Floating Orbiting Ring */}
          <div className="absolute -inset-2 rounded-3xl border border-amber-400/20 animate-ping opacity-40 pointer-events-none" />
        </div>

        {/* Status Protocol Pill */}
        <div
          className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r border text-xs font-mono uppercase tracking-widest mb-6 ${badge.color}`}
        >
          <span className={`w-2 h-2 rounded-full ${badge.dot} animate-pulse`} />
          <Radio className="w-3.5 h-3.5" />
          <span className="font-bold">{badge.label}</span>
        </div>

        {/* High-Impact Headline */}
        <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight uppercase mb-4 leading-tight">
          {settings.title || 'MAINTENANCE IN PROGRESS'}
        </h1>

        {/* Explanatory Narrative */}
        <p className="max-w-2xl text-slate-300 text-sm sm:text-base font-light leading-relaxed mb-8">
          {settings.description ||
            'We are currently rolling out critical infrastructure updates, 3D graphics improvements, and portfolio upgrades. The platform will be back online shortly.'}
        </p>

        {/* eFootball Style: Technical Telemetry & Countdown Box */}
        <div className="w-full max-w-2xl p-6 sm:p-8 rounded-2xl glass-panel border border-white/10 shadow-2xl relative overflow-hidden mb-8 text-left">
          {/* Subtle Cyber Corner Lines */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-400/40 rounded-tl-xl" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-400/40 rounded-br-xl" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Left: Estimated Time info */}
            <div className="space-y-3 border-b md:border-b-0 md:border-r border-white/10 pb-6 md:pb-0 md:pr-6">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400 uppercase tracking-wider">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Estimated Completion</span>
              </div>

              {settings.returnDateTime ? (
                <div>
                  <div className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {new Date(settings.returnDateTime).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                  <div className="text-sm font-mono text-cyan-300 mt-0.5">
                    {new Date(settings.returnDateTime).toLocaleTimeString(undefined, {
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZoneName: 'short',
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-sm font-mono text-slate-300 italic">
                  Maintenance is ongoing. Standby for live resumption.
                </div>
              )}

              <div className="text-[11px] font-mono text-slate-500">
                Region: Global Edge CDN • Service: AFIQ Portfolio
              </div>
            </div>

            {/* Right: Live Countdown Clock (Only if enabled and valid) */}
            {settings.showCountdown && settings.returnDateTime && !timeLeft.isExpired ? (
              <div className="space-y-2 text-center md:text-left">
                <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Time Remaining
                </div>

                <div className="grid grid-cols-4 gap-2 text-center font-mono">
                  <div className="p-2.5 rounded-xl bg-black/50 border border-amber-500/20">
                    <div className="text-2xl font-black text-amber-300">
                      {String(timeLeft.days).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-slate-400">Days</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/50 border border-amber-500/20">
                    <div className="text-2xl font-black text-amber-300">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-slate-400">Hours</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/50 border border-amber-500/20">
                    <div className="text-2xl font-black text-amber-300">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-slate-400">Mins</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/50 border border-amber-500/20 animate-pulse">
                    <div className="text-2xl font-black text-amber-400">
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-slate-400">Secs</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-center md:text-left">
                <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  System Health
                </div>
                <div className="flex items-center gap-2 text-emerald-400 font-mono text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Databases &amp; Assets Intact</span>
                </div>
                <p className="text-[11px] font-mono text-slate-500">
                  Automated verification running in background.
                </p>
              </div>
            )}
          </div>

          {/* Update Notice Highlight */}
          {settings.announcementNotice && (
            <div className="mt-6 pt-4 border-t border-white/10 flex items-start gap-2.5 text-xs text-slate-300 font-mono">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>{settings.announcementNotice}</span>
            </div>
          )}
        </div>

        {/* Selected Social Links */}
        {settings.allowedSocials !== false && (
          <div className="flex flex-col items-center gap-3">
            <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
              Stay Connected While We Upgrade
            </span>
            <div className="flex items-center gap-3">
              {socialLinks && socialLinks.length > 0 ? (
                socialLinks
                  .filter((s) => s.published)
                  .map((s) => (
                    <a
                      key={s.id || s.name}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-xl glass-panel border border-white/10 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all cursor-pointer"
                      title={s.name}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ))
              ) : (
                <>
                  <a
                    href="https://github.com/afiq16"
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl glass-panel border border-white/10 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all cursor-pointer"
                    title="GitHub"
                  >
                    <GithubIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="https://x.com/afiq_dev"
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl glass-panel border border-white/10 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all cursor-pointer"
                    title="Twitter / X"
                  >
                    <TwitterIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="mailto:contact.afiq16@gmail.com"
                    className="p-3 rounded-xl glass-panel border border-white/10 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all cursor-pointer"
                    title="Email"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {/* 4. Elegant Footer with discreet Administrator Login Link */}
      <footer className="relative z-10 w-full max-w-4xl mx-auto px-4 py-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
        <div>
          &copy; {new Date().getFullYear()} AFIQ. All rights reserved.
        </div>

        {/* Discreet Admin Login Link */}
        <button
          onClick={() => {
            sound.playClick()
            onOpenAdmin()
          }}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer text-[11px]"
        >
          <Lock className="w-3 h-3" />
          <span>Administrator Access</span>
        </button>
      </footer>
    </div>
  )
}
