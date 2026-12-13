import React from 'react'
import { PERSONAL_INFO } from '../data/portfolioData'
import type { ProfileSettings, SocialLinkItem } from '../types'
import { sound } from '../utils/sound'
import {
  GithubIcon,
  LinkedinIcon,
  TwitterIcon,
  InstagramIcon,
  FacebookIcon,
  YoutubeIcon,
} from './SocialIcons'
import { ArrowUp, Heart, Globe, MessageSquare, Sliders, ShieldCheck } from 'lucide-react'

interface FooterProps {
  profile?: ProfileSettings
  socialLinks?: SocialLinkItem[]
  visibleSections?: string[]
  onOpenPreferences?: () => void
  onOpenPrivacy?: () => void
  onOpenResume?: () => void
  onOpenDigitalCard?: () => void
}

export const Footer: React.FC<FooterProps> = ({
  profile,
  socialLinks,
  visibleSections,
  onOpenPreferences,
  onOpenPrivacy,
  onOpenResume,
  onOpenDigitalCard,
}) => {
  const scrollToTop = () => {
    sound.playClick()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const allNavLinks = [
    { name: 'About', href: '#about', id: 'about' },
    { name: 'Services', href: '#services', id: 'services' },
    { name: 'Skills', href: '#skills', id: 'skills' },
    { name: 'Featured', href: '#featured', id: 'featured' },
    { name: 'Projects', href: '#projects', id: 'projects' },
    { name: 'Digital Lab', href: '#digital-lab', id: 'digital-lab' },
    { name: 'Knowledge', href: '#knowledge-hub', id: 'knowledge-hub' },
    { name: 'Creative', href: '#creative', id: 'creative' },
    { name: 'Journey', href: '#journey', id: 'journey' },
    { name: 'Guestbook', href: '#guestbook', id: 'guestbook' },
    { name: "What's New", href: '#whats-new', id: 'whats-new' },
    { name: 'Reviews', href: '#reviews', id: 'reviews' },
    { name: 'Blog', href: '#blog', id: 'blog' },
    { name: 'Contact', href: '#contact', id: 'contact' },
  ]

  const navLinks = visibleSections
    ? allNavLinks.filter((link) => visibleSections.includes(link.id))
    : allNavLinks

  const brandName = profile?.fullName ? profile.fullName.toUpperCase() : 'AFIQ'
  const brandInitials = brandName.slice(0, 2)
  const rawSubtitle = profile?.subtitle || 'CREATIVE DEVELOPER • MODERN WEB & SPATIAL DESIGN'
  const subtitle = /AI|Machine Learning/i.test(rawSubtitle)
    ? 'CREATIVE DEVELOPER • MODERN WEB & SPATIAL DESIGN'
    : rawSubtitle

  const getSocialIcon = (platform: string) => {
    const p = platform.toLowerCase()
    if (p.includes('github')) return <GithubIcon className="w-4 h-4" />
    if (p.includes('linkedin')) return <LinkedinIcon className="w-4 h-4" />
    if (p.includes('twitter') || p.includes('x')) return <TwitterIcon className="w-4 h-4" />
    if (p.includes('instagram')) return <InstagramIcon className="w-4 h-4" />
    if (p.includes('facebook')) return <FacebookIcon className="w-4 h-4" />
    if (p.includes('youtube')) return <YoutubeIcon className="w-4 h-4" />
    if (p.includes('discord')) return <MessageSquare className="w-4 h-4" />
    return <Globe className="w-4 h-4" />
  }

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
        ]

  return (
    <footer className="relative border-t border-white/10 bg-[#02020d] pt-12 sm:pt-16 pb-28 sm:pb-32 px-4 sm:px-6 md:px-8 overflow-hidden">
      {/* Ambient Cyber Lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[250px] bg-cyan-500/[0.04] blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[200px] bg-violet-600/[0.03] blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto flex flex-col gap-10 sm:gap-12 relative z-10">
        {/* Main Grid: 3 Clean Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 pb-10 border-b border-white/10">
          {/* Column 1: Brand & Identity (md:col-span-5) */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#080d2b] border border-cyan-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.25)] group">
                <span className="font-display font-extrabold text-base gradient-text-cyber tracking-wider">
                  {brandInitials}
                </span>
              </div>
              <div>
                <span className="font-display font-extrabold text-2xl text-white tracking-wider">
                  {brandName}
                </span>
                <p className="font-mono text-[11px] text-cyan-400/90 font-medium tracking-wide">
                  {subtitle}
                </p>
              </div>
            </div>

            <p className="text-slate-400 text-sm font-sans leading-relaxed max-w-sm">
              Class 10 Developer (SSC 2027 batch) crafting modern spatial web applications, 3D interactive experiences, and creative visual designs.
            </p>

            <div className="flex items-center gap-2 pt-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="font-mono text-xs text-emerald-400 font-medium">
                Open for Creative Projects &amp; Collaborations
              </span>
            </div>
          </div>

          {/* Column 2: Navigation Links (md:col-span-4) */}
          <div className="md:col-span-4 flex flex-col gap-3">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan-400 font-bold">
              // Navigation
            </span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-1">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    if (link.href === '#blog') {
                      sound.playClick()
                      return
                    }
                    e.preventDefault()
                    sound.playClick()
                    const target = document.querySelector(link.href)
                    target?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  onMouseEnter={() => sound.playHover()}
                  className="group flex items-center gap-2 font-mono text-xs text-slate-400 hover:text-cyan-300 transition-colors"
                >
                  <span className="text-cyan-500/50 group-hover:text-cyan-400 transition-colors">/</span>
                  <span>{link.name}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Column 3: Connect & Socials (md:col-span-3) */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan-400 font-bold">
              // Connect Online
            </span>
            <div className="flex items-center gap-2 flex-wrap pt-1">
              {activeSocials.map((s) => (
                <a
                  key={s.id || s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.name} Profile`}
                  title={s.name}
                  className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/40 text-slate-400 hover:text-cyan-300 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-[0_0_15px_rgba(0,240,255,0.2)]"
                >
                  {getSocialIcon(s.name)}
                </a>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={scrollToTop}
                onMouseEnter={() => sound.playHover()}
                title="Scroll Back to Top"
                className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/40 text-slate-300 hover:text-cyan-300 font-mono text-xs transition duration-200 cursor-pointer"
              >
                <span>BACK TO TOP</span>
                <ArrowUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright, Crafted With Love, & Legal Links */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-2 text-center sm:text-left flex-wrap justify-center sm:justify-start">
            <span>&copy; {new Date().getFullYear()} {brandName}. All rights reserved.</span>
            <span className="hidden sm:inline text-slate-600">&bull;</span>
            <span className="text-slate-400 flex items-center gap-1">
              Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" /> for Modern Web &amp; Creative Visual Design
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            {onOpenResume && (
              <button
                onClick={() => {
                  sound.playClick()
                  onOpenResume()
                }}
                className="text-slate-400 hover:text-emerald-300 transition cursor-pointer"
              >
                Dynamic Resume
              </button>
            )}

            {onOpenDigitalCard && (
              <button
                onClick={() => {
                  sound.playClick()
                  onOpenDigitalCard()
                }}
                className="text-slate-400 hover:text-cyan-300 transition cursor-pointer"
              >
                Digital Card
              </button>
            )}

            {onOpenPrivacy && (
              <button
                onClick={() => {
                  sound.playClick()
                  onOpenPrivacy()
                }}
                className="flex items-center gap-1.5 text-slate-400 hover:text-cyan-300 transition cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Privacy</span>
              </button>
            )}

            {onOpenPreferences && (
              <button
                onClick={() => {
                  sound.playClick()
                  onOpenPreferences()
                }}
                className="flex items-center gap-1.5 text-slate-400 hover:text-cyan-300 transition cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Preferences</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
