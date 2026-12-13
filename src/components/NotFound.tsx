import React from 'react'
import { Home, Mail, Compass, Terminal } from 'lucide-react'

export const NotFound: React.FC = () => {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#030014] text-white px-4 overflow-hidden font-sans select-none">
      {/* Background Cyber Grid & Glows */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.2),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 right-1/4 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Cyber Noise Grid */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 max-w-lg w-full text-center">
        {/* Glowing Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-6 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
          <Terminal className="w-3.5 h-3.5 animate-pulse" />
          <span>Error 404 // Signal Lost</span>
        </div>

        {/* 404 Large Glitch Heading */}
        <h1 className="text-8xl sm:text-9xl font-black font-syne tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-100 to-cyan-500/40 drop-shadow-[0_0_35px_rgba(0,240,255,0.4)]">
          404
        </h1>

        <p className="text-lg sm:text-xl font-semibold font-syne text-white/90 mt-2">
          Dimension Coordinates Not Found
        </p>

        <p className="text-sm text-white/50 mt-3 max-w-md mx-auto leading-relaxed">
          The quantum node or page you are requesting does not exist in this sector. It may have been relocated or decommissioned.
        </p>

        {/* Navigation Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white text-sm font-semibold shadow-[0_0_25px_rgba(0,240,255,0.35)] hover:shadow-[0_0_35px_rgba(0,240,255,0.6)] hover:scale-105 active:scale-95 transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Return to Portfolio</span>
          </a>

          <a
            href="/#contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white/80 hover:text-white text-sm font-semibold transition-all"
          >
            <Mail className="w-4 h-4 text-cyan-400" />
            <span>Report Broken Link</span>
          </a>
        </div>

        {/* Status Code readout */}
        <div className="mt-12 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-xs text-white/30 font-mono">
          <Compass className="w-3.5 h-3.5 text-cyan-500/60" />
          <span>AFIQ_SYSTEM_DIAGNOSTICS // STATUS_HEX_404</span>
        </div>
      </div>
    </div>
  )
}
