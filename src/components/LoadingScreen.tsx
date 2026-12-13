import React, { useEffect, useState } from 'react'
import { sound } from '../utils/sound'
import { Sparkles, Terminal } from 'lucide-react'

interface LoadingScreenProps {
  onComplete: () => void
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0)
  const [statusIndex, setStatusIndex] = useState(0)
  const [isFadingOut, setIsFadingOut] = useState(false)

  const statusMessages = [
    'BOOTING QUANTUM CORE...',
    'SYNTHESIZING 3D SPATIAL SHADERS...',
    'INITIALIZING REACT 19 & THREE.JS...',
    'CALIBRATING INTERACTIVE PARTICLES...',
    'AFIQ PORTFOLIO SYSTEM READY.',
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer)
          setTimeout(() => {
            setIsFadingOut(true)
            setTimeout(() => {
              onComplete()
            }, 600)
          }, 400)
          return 100
        }
        // Accelerating progress
        const increment = Math.max(1, Math.floor(Math.random() * 8) + 2)
        const next = Math.min(100, prev + increment)
        const nextIndex = Math.min(
          statusMessages.length - 1,
          Math.floor((next / 100) * statusMessages.length)
        )
        setStatusIndex(nextIndex)
        return next
      })
    }, 45)

    return () => clearInterval(timer)
  }, [onComplete])

  const handleInstantEnter = () => {
    sound.playClick()
    setIsFadingOut(true)
    setTimeout(() => {
      onComplete()
    }, 400)
  }

  return (
    <aside
      aria-label="Portfolio Loading Screen"
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#030014] text-white transition-opacity duration-700 ease-out select-none ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Background Matrix/Cyber Grid */}
      <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none" />
      <div className="absolute inset-0 cyber-dots opacity-20 pointer-events-none" />

      {/* Ambient Radial Lights */}
      <div className="absolute w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="absolute w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md w-full">
        {/* Animated Brand Monogram Logo */}
        <div className="relative mb-8 group">
          <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500 to-violet-600 rounded-3xl blur-xl opacity-50 group-hover:opacity-80 transition duration-500" />
          <div className="relative w-24 h-24 rounded-2xl bg-[#07091e] border border-cyan-500/30 flex items-center justify-center shadow-2xl backdrop-blur-xl">
            {/* Holographic Logo SVG */}
            <svg
              className="w-14 h-14"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00f0ff" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#d946ef" />
                </linearGradient>
              </defs>
              <path
                d="M30 75 L50 25 L70 75 M37 58 L63 58"
                stroke="url(#logoGrad)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="50" cy="25" r="4" fill="#00f0ff" className="animate-ping" />
            </svg>
          </div>
        </div>

        {/* Brand Name */}
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-widest mb-2">
          <span className="gradient-text-cyber">AFIQ</span>
        </h1>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-cyan-400/80 mb-8 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '4s' }} />
          Creative Developer &amp; Spatial Web Engineer
        </p>

        {/* Futuristic Progress HUD */}
        <div className="w-full bg-[#0a0d24] rounded-full p-1 border border-white/10 shadow-[0_0_20px_rgba(0,240,255,0.1)] mb-4">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 transition-all duration-100 ease-out shadow-[0_0_12px_#00f0ff]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Stats & percentage */}
        <div className="w-full flex items-center justify-between font-mono text-xs text-slate-400 mb-6">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <Terminal className="w-3.5 h-3.5" />
            {statusMessages[statusIndex]}
          </span>
          <span className="font-bold text-white text-glow-cyan">{progress}%</span>
        </div>

        {/* Skip button for instant entry */}
        <button
          onClick={handleInstantEnter}
          className="font-mono text-xs text-slate-400 hover:text-cyan-300 transition-colors uppercase tracking-wider py-1 px-3 rounded border border-white/10 hover:border-cyan-400/40 bg-white/[0.02]"
        >
          [ Enter Directly ]
        </button>
      </div>

      {/* Bottom Telemetry */}
      <div className="absolute bottom-6 font-mono text-[11px] text-slate-500 tracking-widest flex items-center gap-3">
        <span>V2.4 ENGINE</span>
        <span>•</span>
        <span>THREE.JS &amp; REACT 19</span>
        <span>•</span>
        <span>SYSTEM NORMAL</span>
      </div>
    </aside>
  )
}
