import React, { useState, useEffect } from 'react'
import { sound } from '../utils/sound'
import {
  Menu,
  X,
  ArrowUpRight,
  Megaphone,
} from 'lucide-react'

interface NavbarProps {
  onOpenTerminal?: () => void
  visibleSections?: string[]
  onOpenAdmin?: () => void
  onOpenAnnouncements?: () => void
  onOpenResume?: () => void
  onOpenDigitalCard?: () => void
  announcementsCount?: number
}

export const Navbar: React.FC<NavbarProps> = ({
  visibleSections,
  onOpenAnnouncements,
  announcementsCount = 0,
}) => {
  const [scrolled, setScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')

  useEffect(() => {
    const handleScroll = () => {
      const winScroll = document.documentElement.scrollTop
      const height =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight
      const scrolledPercent = (winScroll / height) * 100
      setScrollProgress(scrolledPercent)
      setScrolled(winScroll > 40)

      // Section spy
      const sections = [
        'hero',
        'about',
        'services',
        'skills',
        'featured',
        'projects',
        'creative',
        'journey',
        'whats-new',
        'reviews',
        'contact',
      ]
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 250 && rect.bottom >= 250) {
            setActiveSection(sectionId)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const allNavLinks = [
    { name: 'About', href: '#about', id: 'about' },
    { name: 'Services', href: '#services', id: 'services' },
    { name: 'Skills', href: '#skills', id: 'skills' },
    { name: 'Featured', href: '#featured', id: 'featured' },
    { name: 'Projects', href: '#projects', id: 'projects' },
    { name: 'Creative', href: '#creative', id: 'creative' },
    { name: 'Journey', href: '#journey', id: 'journey' },
    { name: "What's New", href: '#whats-new', id: 'whats-new' },
    { name: 'Reviews', href: '#reviews', id: 'reviews' },
    { name: 'Contact', href: '#contact', id: 'contact' },
  ]

  // Filter links by visible sections
  const navLinks = visibleSections
    ? allNavLinks.filter((link) => visibleSections.includes(link.id))
    : allNavLinks



  const handleLinkClick = (href: string) => {
    sound.playClick()
    setMobileMenuOpen(false)
    const target = document.querySelector(href) as HTMLElement | null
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

  return (
    <>
      {/* Scroll Progress Bar at very top */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-white/5 z-50">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 shadow-[0_0_10px_#00f0ff] transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Floating Glass Navbar (Hidden on mobile phones, bottom dock handles navigation) */}
      <header
        className="hidden md:flex fixed top-4 left-0 right-0 z-40 transition-all duration-500 justify-center px-4 md:px-6 w-full max-w-full overflow-x-hidden"
      >
        <div
          className={`w-full max-w-6xl mx-auto rounded-2xl transition-all duration-300 flex items-center justify-between px-3 sm:px-6 py-2 sm:py-2.5 ${
            scrolled
              ? 'bg-[#06081be6] backdrop-blur-xl border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,0,0,0.5),0_0_20px_rgba(0,240,255,0.06)]'
              : 'bg-[#06081b80] backdrop-blur-md border border-white/10'
          }`}
        >
          {/* Logo / Monogram */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault()
              handleLinkClick('#hero')
            }}
            onMouseEnter={() => sound.playHover()}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="relative w-9 h-9 rounded-xl bg-[#090d29] border border-cyan-400/40 flex items-center justify-center overflow-hidden group-hover:border-cyan-300 group-hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition duration-300">
              <span className="font-display font-extrabold text-sm gradient-text-cyber tracking-wider">
                AF
              </span>
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-sm font-bold tracking-wider text-white group-hover:text-cyan-300 transition-colors">
                AFIQ
              </span>
              <span className="font-mono text-[9px] text-cyan-400/80 tracking-widest uppercase">
                Creative &amp; Web
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/10 px-3 py-1 rounded-full backdrop-blur-md">
            {navLinks.map((link) => {
              const sectionId = link.href.replace('#', '')
              const isActive = activeSection === sectionId

              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault()
                    handleLinkClick(link.href)
                  }}
                  onMouseEnter={() => sound.playHover()}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] tracking-wider transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-[0_0_12px_rgba(0,240,255,0.25)] font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#00f0ff]" />
                  )}
                  <span>{link.name}</span>
                </a>
              )
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Updates & Announcements Button (if published) */}
            {onOpenAnnouncements && announcementsCount > 0 && (
              <button
                onClick={() => {
                  sound.playClick()
                  onOpenAnnouncements()
                }}
                onMouseEnter={() => sound.playHover()}
                className="relative px-2 sm:px-2.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 hover:text-white transition-all flex items-center gap-1.5 font-mono text-xs cursor-pointer group shadow-[0_0_15px_rgba(0,240,255,0.15)]"
                title="Updates & Announcements"
              >
                <Megaphone className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-12 transition-transform" />
                <span className="hidden sm:inline text-[11px] font-medium">Updates</span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping absolute -top-0.5 -right-0.5" />
              </button>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => {
                sound.playClick()
                setMobileMenuOpen(!mobileMenuOpen)
              }}
              className="lg:hidden p-2 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white cursor-pointer transition-colors"
              aria-label="Toggle Mobile Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-cyan-300" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-[#030014]/98 backdrop-blur-2xl flex flex-col justify-start pt-20 sm:pt-24 pb-8 px-5 sm:px-8 lg:hidden overflow-y-auto w-full max-w-full">
          <div className="flex flex-col gap-2.5 max-w-md mx-auto w-full">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="font-mono text-xs uppercase tracking-widest text-cyan-400 font-bold">
                  Navigation Menu
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-400 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/10">
                AFIQ &bull; Class 10
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {navLinks.map((link, idx) => {
                const sectionId = link.href.replace('#', '')
                const isActive = activeSection === sectionId

                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault()
                      setMobileMenuOpen(false)
                      handleLinkClick(link.href)
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300 shadow-[0_0_15px_rgba(0,240,255,0.15)] font-bold'
                        : 'bg-white/[0.03] border-white/5 text-slate-200 hover:text-white hover:bg-white/[0.07] hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-cyan-400/70 font-semibold">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-base font-semibold tracking-wide">
                        {link.name}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400" />
                  </a>
                )
              })}
            </div>

            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Open for Collaborations
              </span>
              <span className="text-slate-500">Dhaka, Bangladesh</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
