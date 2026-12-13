import React from 'react'

export const BackgroundMesh: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Deep Cyber Mesh Grids */}
      <div className="absolute inset-0 cyber-grid opacity-35" />
      <div className="absolute inset-0 cyber-dots opacity-20" />

      {/* Top Left Electric Cyan Aura */}
      <div className="absolute -top-[15%] -left-[10%] w-[650px] h-[650px] rounded-full bg-cyan-500/[0.08] blur-[150px] animate-pulse-glow" />

      {/* Center Violet / Nebula Aura */}
      <div className="absolute top-[35%] -right-[15%] w-[750px] h-[750px] rounded-full bg-violet-600/[0.07] blur-[170px]" />

      {/* Deep Indigo Bottom Aura */}
      <div className="absolute -bottom-[20%] left-[20%] w-[800px] h-[800px] rounded-full bg-fuchsia-600/[0.05] blur-[180px]" />

      {/* Horizontal Subtle Scanline Effect */}
      <div
        className="absolute inset-0 opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, #fff, #fff 1px, transparent 1px, transparent 4px)',
        }}
      />
    </div>
  )
}
