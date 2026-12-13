import React from 'react'
import { Hero3D } from './Hero3D'
import { sound } from '../utils/sound'
import type { ProfileSettings } from '../types'
import { Sparkles, Code2, Layers, ExternalLink, Cpu, Download, FileText, CreditCard } from 'lucide-react'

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
      const navbarHeight = 100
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
    'Turning Ideas Into Extraordinary Digital Experiences through the intersection of creative web engineering, 3D spatial graphics, and interactive design.'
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

  return (
    <section
      id="hero"
      aria-label="Hero Section"
      className="relative min-h-screen w-full flex flex-col items-center justify-between pt-20 pb-6 px-4 sm:px-6"
    >
      {/* 3D Background Scene Canvas */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <Hero3D />
      </div>

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center pointer-events-none select-none my-auto py-2 sm:py-4">
        {/* Availability Badge */}
        <div
          onMouseEnter={() => sound.playHover()}
          className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-cyan-950/40 border border-cyan-400/30 backdrop-blur-xl mb-2 sm:mb-3 shadow-[0_0_20px_rgba(0,240,255,0.15)] group hover:border-cyan-400/60 transition-all cursor-default"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="font-mono text-xs text-cyan-200 tracking-wider">
            {availability}
          </span>
        </div>

        {/* Large 3D Animated Headline */}
        <div className="relative mb-2 sm:mb-3">
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[0.95]">
            <span className="block text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-300 drop-shadow-[0_12px_25px_rgba(0,0,0,0.85)]">
              {prefix}
            </span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-violet-400 drop-shadow-[0_0_30px_rgba(0,240,255,0.4)] transform hover:scale-[1.01] transition-transform duration-300">
              {highlightName.endsWith('.') ? highlightName : `${highlightName}.`}
            </span>
          </h1>
        </div>

        {/* Subtitle Pill with Frosted Glass Backdrop for Perfect Contrast */}
        <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 sm:px-5 py-1 sm:py-1.5 rounded-full bg-slate-950/80 border border-cyan-500/25 backdrop-blur-xl shadow-[0_4px_25px_rgba(0,0,0,0.7)] text-xs sm:text-sm font-mono mb-2.5 sm:mb-3 max-w-full">
          <span className="text-cyan-300 flex items-center gap-2 font-semibold tracking-wide">
            <Code2 className="w-3.5 h-3.5 text-cyan-400 drop-shadow-[0_0_8px_rgba(0,240,255,0.6)]" />
            {subtitle.split('|')[0]?.trim() || 'Creative Developer'}
          </span>
          {subtitle.includes('|') && (
            <>
              <span className="text-cyan-500/40 font-bold">•</span>
              <span className="text-violet-300 flex items-center gap-2 font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-violet-400 drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
                {subtitle.split('|')[1]?.trim() || 'Modern Web & Spatial Engineer'}
              </span>
            </>
          )}
        </div>

        {/* Telemetry Status Modules (Universal across Mobile, Tablet & Desktop - Zero overlap) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 w-full max-w-lg mx-auto mb-2.5 sm:mb-3 pointer-events-auto px-2">
          {/* Module 1: Rendering Core */}
          <div className="w-full sm:w-1/2 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#06041a]/90 border border-cyan-500/30 backdrop-blur-xl shadow-[0_4px_15px_rgba(0,240,255,0.12)] hover:border-cyan-400/60 hover:shadow-[0_0_20px_rgba(0,240,255,0.25)] transition-all text-left">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0 shadow-[0_0_8px_rgba(0,240,255,0.2)]">
              <Cpu className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="text-[9px] font-mono text-cyan-300/90 tracking-widest uppercase truncate">
                Rendering Core
              </div>
              <div className="text-xs font-semibold text-white tracking-tight truncate">
                Three.js &amp; GLSL Shaders
              </div>
            </div>
          </div>

          {/* Module 2: Spatial Dynamics */}
          <div className="w-full sm:w-1/2 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#06041a]/90 border border-violet-500/30 backdrop-blur-xl shadow-[0_4px_15px_rgba(139,92,246,0.12)] hover:border-violet-400/60 hover:shadow-[0_0_20px_rgba(139,92,246,0.25)] transition-all text-left">
            <div className="w-7 h-7 rounded-lg bg-violet-500/15 border border-violet-400/40 flex items-center justify-center text-violet-300 shrink-0 shadow-[0_0_8px_rgba(139,92,246,0.2)]">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="text-[9px] font-mono text-violet-300/90 tracking-widest uppercase truncate">
                Spatial Dynamics
              </div>
              <div className="text-xs font-semibold text-white tracking-tight truncate">
                React 19 &amp; Framer Motion
              </div>
            </div>
          </div>
        </div>

        {/* Tagline */}
        <p className="max-w-xl text-xs sm:text-sm text-slate-200 font-normal leading-relaxed mb-3.5 sm:mb-4 tracking-wide drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] px-2">
          {tagline}
        </p>

        {/* Action CTA Buttons */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 w-full sm:w-auto px-2 sm:px-0">
          {/* Explore My Work Button */}
          <button
            onClick={() => handleScrollTo('projects')}
            onMouseEnter={() => sound.playHover()}
            className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-mono text-xs sm:text-sm tracking-wider font-semibold text-white bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:via-sky-400 hover:to-blue-500 shadow-[0_0_20px_rgba(0,240,255,0.4)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-200 group-hover:rotate-12 transition-transform" />
            <span>Explore My Work</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>

          {/* Let's Connect Button */}
          <button
            onClick={() => handleScrollTo('contact')}
            onMouseEnter={() => sound.playHover()}
            className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-mono text-xs sm:text-sm tracking-wider font-semibold text-slate-100 hover:text-cyan-300 bg-slate-900/70 hover:bg-slate-800/80 border border-cyan-400/35 hover:border-cyan-400/80 backdrop-blur-xl shadow-[0_0_15px_rgba(0,240,255,0.12)] hover:shadow-[0_0_25px_rgba(0,240,255,0.3)] transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Let's Connect</span>
            <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">&rarr;</span>
          </button>

          {/* Dynamic Digital Resume Button */}
          {onOpenResume && (
            <button
              onClick={() => {
                sound.playClick()
                onOpenResume()
              }}
              onMouseEnter={() => sound.playHover()}
              className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-mono text-xs sm:text-sm tracking-wider font-semibold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-400/60 backdrop-blur-xl shadow-[0_0_15px_rgba(16,185,129,0.15)] hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>Digital Resume</span>
            </button>
          )}

          {/* Digital NFC / ID Card Button */}
          {onOpenDigitalCard && (
            <button
              onClick={() => {
                sound.playClick()
                onOpenDigitalCard()
              }}
              onMouseEnter={() => sound.playHover()}
              className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-mono text-xs sm:text-sm tracking-wider font-semibold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-400/60 backdrop-blur-xl shadow-[0_0_15px_rgba(0,240,255,0.15)] hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
              <span>Digital Card</span>
            </button>
          )}

          {/* Download CV Button (if configured in Admin and modal not used) */}
          {!onOpenResume && profile?.cvUrl && (
            <a
              href={profile.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              download={profile.cvFilename || 'AFIQ_Resume.pdf'}
              onMouseEnter={() => sound.playHover()}
              className="px-4.5 sm:px-5 py-2.5 sm:py-3 rounded-xl font-mono text-xs sm:text-sm tracking-wider font-semibold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-400/60 backdrop-blur-xl shadow-[0_0_15px_rgba(16,185,129,0.15)] hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Download CV</span>
            </a>
          )}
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
