import React, { useEffect } from 'react'
import { sound } from '../utils/sound'
import { BackgroundMesh } from './BackgroundMesh'
import { CustomCursor } from './CustomCursor'
import { DigitalLab } from './DigitalLab'
import { KnowledgeHub } from './KnowledgeHub'
import { GlobalGuestbook } from './GlobalGuestbook'
import {
  ArrowLeft,
  Cpu,
  BookOpen,
  Globe2,
  Sparkles,
  Home,
} from 'lucide-react'

export type StandaloneHubType = 'digital-lab' | 'knowledge-hub' | 'guestbook'

interface StandaloneHubPageProps {
  hub: StandaloneHubType
  onReturnHome: () => void
  onSwitchHub: (hub: StandaloneHubType) => void
}

export const StandaloneHubPage: React.FC<StandaloneHubPageProps> = ({
  hub,
  onReturnHome,
  onSwitchHub,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [hub])

  const HUB_CONFIG = {
    'digital-lab': {
      title: 'AFIQ Digital Lab',
      subtitle: 'Interactive 3D WebGL Shader & Physics Playground',
      badge: 'INNOVATION 03 • STANDALONE LAB',
      accentColor: 'text-cyan-400',
      badgeBg: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300',
      icon: Cpu,
    },
    'knowledge-hub': {
      title: 'Knowledge Hub',
      subtitle: 'Afiq’s Engineering Journal, WebGL Optimizations & Architecture Patterns',
      badge: 'INNOVATION 04 • ENGINEERING WIKI',
      accentColor: 'text-violet-400',
      badgeBg: 'bg-violet-500/10 border-violet-500/30 text-violet-300',
      icon: BookOpen,
    },
    guestbook: {
      title: 'Global Guestbook',
      subtitle: 'Real-Time Worldwide Visitor Signature Stream & Encrypted Signatures',
      badge: 'INNOVATION 06 • GLOBAL CANVAS',
      accentColor: 'text-emerald-400',
      badgeBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
      icon: Globe2,
    },
  }

  const currentConfig = HUB_CONFIG[hub]
  const CurrentIcon = currentConfig.icon

  return (
    <div className="relative min-h-screen bg-[#030014] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200 w-full max-w-full overflow-x-hidden">
      {/* Custom Cursor */}
      <CustomCursor />

      {/* Ambient Cosmic Background */}
      <BackgroundMesh />

      {/* Dedicated Floating Glass Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#06081be6] backdrop-blur-xl border-b border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.5)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* Left: Return Home Button + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sound.playClick()
                onReturnHome()
              }}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-slate-200 hover:text-white transition-all cursor-pointer font-mono text-xs group"
              title="Return to Main Portfolio Home"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400 group-hover:-translate-x-1 transition-transform" />
              <span className="font-bold">Back to Portfolio</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-white/10">
              <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center">
                <CurrentIcon className="w-4 h-4 text-cyan-300" />
              </div>
              <span className="font-mono text-xs text-slate-400 hidden md:inline">
                {currentConfig.title} &bull; Standalone View
              </span>
            </div>
          </div>

          {/* Center: Quick Hub Switcher Tabs */}
          <nav className="flex items-center gap-1 sm:gap-1.5 p-1 rounded-full bg-white/[0.03] border border-white/10 backdrop-blur-md overflow-x-auto max-w-full">
            <button
              onClick={() => {
                sound.playClick()
                onSwitchHub('digital-lab')
              }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full font-mono text-[11px] sm:text-xs transition-all cursor-pointer whitespace-nowrap ${
                hub === 'digital-lab'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,240,255,0.25)] font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Digital Lab</span>
            </button>

            <button
              onClick={() => {
                sound.playClick()
                onSwitchHub('knowledge-hub')
              }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full font-mono text-[11px] sm:text-xs transition-all cursor-pointer whitespace-nowrap ${
                hub === 'knowledge-hub'
                  ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40 shadow-[0_0_12px_rgba(139,92,246,0.25)] font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Knowledge Hub</span>
            </button>

            <button
              onClick={() => {
                sound.playClick()
                onSwitchHub('guestbook')
              }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full font-mono text-[11px] sm:text-xs transition-all cursor-pointer whitespace-nowrap ${
                hub === 'guestbook'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.25)] font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>Guestbook</span>
            </button>
          </nav>

          {/* Right: Quick Action / Home Shortcut */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playClick()
                onReturnHome()
              }}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 hover:text-cyan-300 transition-all cursor-pointer"
              title="Return to Main Home"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Dedicated Content Container */}
      <main className="relative z-10 w-full max-w-full pb-16 pt-4">
        {hub === 'digital-lab' && <DigitalLab />}
        {hub === 'knowledge-hub' && <KnowledgeHub />}
        {hub === 'guestbook' && <GlobalGuestbook />}
      </main>

      {/* Dedicated Page Bottom Footer Banner */}
      <footer className="relative z-10 border-t border-white/10 bg-[#040612]/90 backdrop-blur-xl py-10 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h4 className="font-display font-bold text-white text-sm sm:text-base">
                AFIQ &bull; Creative Developer &amp; Web/Spatial Engineer
              </h4>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Exploring cutting-edge 3D shaders, real-time distributed state, and spatial web systems.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sound.playClick()
                onReturnHome()
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-black font-extrabold font-mono text-xs shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all cursor-pointer flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Main Portfolio</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
