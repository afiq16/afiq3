import React from 'react'
import { Hero3D } from './Hero3D'
import { sound } from '../utils/sound'
import type { ProfileSettings } from '../types'
import defaultAvatar from '../assets/afiq-avatar.png'
import { Sparkles, ExternalLink, Download, FileText, CreditCard } from 'lucide-react'

interface HeroProps {
  profile?: ProfileSettings
  onOpenResume?: () => void
  onOpenDigitalCard?: () => void
}

export const Hero: React.FC<HeroProps> = ({ profile, onOpenResume, onOpenDigitalCard }) => {
  const handleScrollTo = (id: string) => {
    sound.playClick()
    const target = document.getElementById(id)
    if (target) {
      const navbarHeight = 80
      const elementPosition = target.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - navbarHeight
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      })
    }
  }

  const name = profile?.name || 'AFIQ'
  const rawHeadline = profile?.headline || "HEY, I'M"
  const headline = /AI|Machine Learning/i.test(rawHeadline) ? "HEY, I'M" : rawHeadline

  const rawSubtitle = profile?.subtitle || 'Creative Developer | Modern Web & Spatial Engineer'
  const subtitle = /AI|Machine Learning/i.test(rawSubtitle)
    ? 'Creative Developer | Modern Web & Spatial Engineer'
    : rawSubtitle

  const rawTagline =
    profile?.tagline ||
    'Turning Ideas Into Extraordinary Digital Experiences through creative web engineering, 3D spatial graphics, and interactive design.'
  const tagline = /Machine Learning|AI Engineer/i.test(rawTagline)
    ? 'Turning Ideas Into Extraordinary Digital Experiences through creative web engineering, 3D spatial graphics, and interactive design.'
    : rawTagline

  const availability = profile?.availability || 'Available for Collaborations & Internships'

  // Extract prefix and name cleanly so "AFIQ." is never duplicated
  let prefix = headline
  let highlightName = name
  const nameRegex = new RegExp(`\\b${name}\\b\\.?$`, 'i')
  if (nameRegex.test(headline)) {
    prefix = headline.replace(nameRegex, '').trim()
    if (!prefix) prefix = "HEY, I'M"
  }

  // Avatar source resolution
  const avatarSrc =
    profile?.avatarUrl &&
    profile.avatarUrl.trim().length > 0 &&
    !profile.avatarUrl.includes('photo-1534528741775-53994a69daeb')
      ? profile.avatarUrl
      : defaultAvatar

  return (
    <section
      id="hero"
      aria-label="Hero Section"
      className="relative min-h-screen w-full flex flex-col items-center justify-between pt-6 sm:pt-20 pb-20 sm:pb-6 px-4 sm:px-6 overflow-hidden"
    >
      {/* 3D Background Scene Canvas */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <Hero3D />
      </div>

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center text-center pointer-events-none select-none my-auto py-2 sm:py-6 w-full">
        {/* Hologram Character Avatar Stage */}
        <div className="pointer-events-auto relative flex flex-col items-center mb-3">
          {/* Ambient Multi-Hue Holographic Glow */}
          <div className="absolute -inset-3 bg-gradient-to-tr from-cyan-500/30 via-sky-400/20 to-violet-600/35 rounded-full blur-2xl opacity-80 pointer-events-none animate-pulse" />

          {/* Main Avatar Orb */}
          <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full p-[2.5px] bg-gradient-to-tr from-cyan-400 via-sky-300 to-violet-500 shadow-[0_0_35px_rgba(0,240,255,0.35)]">
            <div className="w-full h-full rounded-full overflow-hidden bg-[#06081c] relative group">
              <img
                src={avatarSrc}
                alt={highlightName}
                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-cyan-400/10 via-transparent to-[#030014]/50 pointer-events-none" />
            </div>
          </div>

          {/* Status Pill directly below avatar */}
          <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#070b24]/90 border border-emerald-400/60 backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.25)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.9)]" />
            <span className="text-[9.5px] font-mono font-bold tracking-widest text-emerald-300 uppercase">
              {availability ? 'AVAILABLE FOR WORK' : 'ACTIVE DEV'}
            </span>
          </div>
        </div>

        {/* Minimal Kicker */}
        <div className="pointer-events-auto flex items-center justify-center gap-2 font-mono text-[10px] sm:text-xs text-cyan-400/90 font-semibold tracking-[0.25em] uppercase mb-1">
          <span>AFIQ // CREATIVE DEV</span>
          <span className="text-cyan-500/40">•</span>
          <span className="text-slate-400">CLASS 10</span>
        </div>

        {/* Massive, Confident Display Name */}
        <div className="relative mb-1">
          <h1 className="font-display text-5xl sm:text-7xl md:text-8xl font-black tracking-tight leading-[0.95]">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-cyan-400 drop-shadow-[0_0_35px_rgba(0,240,255,0.4)]">
              {highlightName.endsWith('.') ? highlightName : `${highlightName}.`}
            </span>
          </h1>
        </div>

        {/* Clean Subtitle & Tagline (Natural, breathable, NO borders) */}
        <p className="text-sm sm:text-lg font-semibold text-slate-100 tracking-wide mb-1.5 px-2">
          {subtitle.split('|')[0]?.trim() || 'Creative Developer'} &amp; {subtitle.split('|')[1]?.trim() || 'Modern Web Architect'}
        </p>

        <p className="max-w-md text-xs sm:text-sm text-slate-300/90 font-normal leading-relaxed mb-4 px-4 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
          {tagline}
        </p>

        {/* Action Buttons: 2 Primary Thumb-Friendly Pills */}
        <div className="pointer-events-auto flex flex-col items-center gap-2.5 w-full max-w-xs sm:max-w-md px-2">
          <div className="flex items-center justify-center gap-2.5 w-full">
            {/* Primary CTA */}
            <button
              onClick={() => handleScrollTo('projects')}
              onMouseEnter={() => sound.playHover()}
              className="flex-1 px-5 py-3 rounded-full font-mono text-xs sm:text-sm tracking-wider font-semibold text-white bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:via-sky-400 hover:to-blue-500 shadow-[0_0_25px_rgba(0,240,255,0.45)] hover:shadow-[0_0_35px_rgba(0,240,255,0.65)] transform hover:-translate-y-0.5 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
              <span>Explore Works</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-75" />
            </button>

            {/* Secondary CTA */}
            <button
              onClick={() => handleScrollTo('contact')}
              onMouseEnter={() => sound.playHover()}
              className="flex-1 px-5 py-3 rounded-full font-mono text-xs sm:text-sm tracking-wider font-semibold text-slate-100 hover:text-cyan-300 bg-slate-900/80 hover:bg-slate-800/90 border border-cyan-400/40 hover:border-cyan-400/80 backdrop-blur-xl shadow-[0_0_15px_rgba(0,240,255,0.15)] hover:shadow-[0_0_25px_rgba(0,240,255,0.3)] transform hover:-translate-y-0.5 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Let's Talk</span>
              <span className="text-cyan-400">&rarr;</span>
            </button>
          </div>

          {/* Quick Access Inline Micro Links (Compact & Elegant) */}
          <div className="flex items-center justify-center gap-3 font-mono text-[11px] text-slate-400 pt-0.5">
            {onOpenResume && (
              <button
                onClick={() => {
                  sound.playClick()
                  onOpenResume()
                }}
                className="hover:text-cyan-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3 text-emerald-400" />
                <span>Resume</span>
              </button>
            )}
            <span className="text-white/20">•</span>
            {onOpenDigitalCard && (
              <button
                onClick={() => {
                  sound.playClick()
                  onOpenDigitalCard()
                }}
                className="hover:text-cyan-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <CreditCard className="w-3 h-3 text-cyan-400" />
                <span>Digital ID</span>
              </button>
            )}
            {!onOpenResume && profile?.cvUrl && (
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={profile.cvFilename || 'AFIQ_Resume.pdf'}
                className="hover:text-cyan-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Download className="w-3 h-3 text-emerald-400" />
                <span>CV</span>
              </a>
            )}
          </div>

          {/* Minimal 3-Item Stats Highlight Bar */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 pt-3 mt-1 border-t border-white/[0.08] w-full text-center font-mono">
            <div>
              <div className="text-sm sm:text-base font-bold text-white tracking-tight">15+</div>
              <div className="text-[9px] text-cyan-400/80 uppercase tracking-wider">Works</div>
            </div>
            <div className="w-px h-5 bg-white/10" />
            <div>
              <div className="text-sm sm:text-base font-bold text-white tracking-tight">React 19</div>
              <div className="text-[9px] text-violet-400/80 uppercase tracking-wider">&amp; 3D</div>
            </div>
            <div className="w-px h-5 bg-white/10" />
            <div>
              <div className="text-sm sm:text-base font-bold text-emerald-400 tracking-tight">SSC '27</div>
              <div className="text-[9px] text-slate-400 uppercase tracking-wider">Rajshahi</div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <div className="relative z-10 flex flex-col items-center gap-1 pointer-events-auto pb-1">
        <button
          onClick={() => handleScrollTo('about')}
          onMouseEnter={() => sound.playHover()}
          className="flex flex-col items-center gap-1 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer group"
          aria-label="Scroll to About section"
        >
          <span className="font-mono text-[8px] sm:text-[9px] tracking-[0.25em] uppercase text-cyan-300/75 group-hover:text-cyan-300 transition-colors">
            SCROLL TO EXPLORE
          </span>
          <div className="w-3.5 h-6 rounded-full border border-cyan-500/30 group-hover:border-cyan-400/80 flex items-start justify-center p-0.5 transition-colors shadow-[0_0_12px_rgba(0,240,255,0.1)]">
            <div className="w-1 h-1 rounded-full bg-cyan-400 animate-bounce shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
          </div>
        </button>
      </div>
    </section>
  )
}
