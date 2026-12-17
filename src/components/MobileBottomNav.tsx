import React, { useState, useEffect } from 'react'
import { sound } from '../utils/sound'
import { Sparkles, User, Briefcase, Code, Star, Send } from 'lucide-react'

interface NavItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const navItems: NavItem[] = [
  { id: 'hero', label: 'Intro', icon: Sparkles },
  { id: 'about', label: 'About', icon: User },
  { id: 'projects', label: 'Works', icon: Briefcase },
  { id: 'skills', label: 'Skills', icon: Code },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'contact', label: 'Contact', icon: Send },
]

export const MobileBottomNav: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('hero')
  const [isVisible, setIsVisible] = useState<boolean>(true)
  const [lastScrollY, setLastScrollY] = useState<number>(0)

  useEffect(() => {
    // 1. Observe active section
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      {
        rootMargin: '-30% 0px -60% 0px',
        threshold: 0,
      }
    )

    navItems.forEach((item) => {
      const el = document.getElementById(item.id)
      if (el) observer.observe(el)
    })

    // 2. Hide dock briefly on fast down-scroll, show on up-scroll or pause
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      if (currentScrollY > lastScrollY && currentScrollY > 400 && currentScrollY - lastScrollY > 40) {
        setIsVisible(false)
      } else {
        setIsVisible(true)
      }
      setLastScrollY(currentScrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [lastScrollY])

  const scrollToSection = (id: string) => {
    try {
      sound.playClick()
      if (navigator.vibrate) {
        navigator.vibrate(15)
      }
    } catch {
      // Audio/vibrate optional
    }

    const target = document.getElementById(id)
    if (target) {
      const offset = id === 'hero' ? 0 : target.offsetTop - 75
      window.scrollTo({
        top: offset,
        behavior: 'smooth',
      })
      setActiveId(id)
    }
  }

  return (
    <div
      role="navigation"
      aria-label="Mobile Navigation Dock"
      className={`md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-[360px] transition-all duration-300 ease-out ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-14 opacity-0 pointer-events-none'
      }`}
    >
      <div className="relative flex items-center justify-between p-1 rounded-full bg-[#07041be6] border border-cyan-500/35 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.85),0_0_20px_rgba(0,240,255,0.18)]">
        {/* Ambient Top Glow Line */}
        <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent pointer-events-none" />

        {navItems.map((item) => {
          const isActive = activeId === item.id
          const Icon = item.icon

          return (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              aria-label={`Scroll to ${item.label}`}
              className={`relative flex items-center justify-center gap-1 py-1.5 px-2.5 sm:px-3 rounded-full text-[11px] font-mono tracking-wide transition-all duration-300 active:scale-95 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white font-semibold shadow-[0_0_15px_rgba(0,240,255,0.5)]'
                  : 'text-slate-400 hover:text-cyan-300'
              }`}
            >
              <Icon className={`w-3 h-3 ${isActive ? 'text-white' : 'text-cyan-400/80'}`} />
              <span className={isActive ? 'inline' : 'hidden xs:inline'}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
