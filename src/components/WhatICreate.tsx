import React, { useState, useRef } from 'react'
import type { ServiceOffer } from '../types'
import { sound } from '../utils/sound'
import { Globe, Palette, Video, ArrowUpRight, Sparkles, CheckCircle2 } from 'lucide-react'

interface ServiceCardProps {
  service: ServiceOffer
  index: number
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service, index }) => {
  const cardRef = useRef<HTMLDivElement>(null)
  const [rotateX, setRotateX] = useState(0)
  const [rotateY, setRotateY] = useState(0)
  const [glareX, setGlareX] = useState(50)
  const [glareY, setGlareY] = useState(50)
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const rotX = -((y / rect.height) * 16 - 8)
    const rotY = (x / rect.width) * 16 - 8

    setRotateX(rotX)
    setRotateY(rotY)
    setGlareX((x / rect.width) * 100)
    setGlareY((y / rect.height) * 100)
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
    sound.playHover()
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    setRotateX(0)
    setRotateY(0)
  }

  const getIcon = (name: string) => {
    const props = { className: 'w-7 h-7', style: { color: service.accentColor } }
    switch (name) {
      case 'Globe':
        return <Globe {...props} />
      case 'Palette':
        return <Palette {...props} />
      case 'Video':
        return <Video {...props} />
      default:
        return <Sparkles {...props} />
    }
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="perspective-1000 group relative flex flex-col"
    >
      <div
        className="w-full h-full rounded-2xl glass-panel p-4.5 sm:p-5 border border-white/10 flex flex-col justify-between transition-all duration-300 ease-out preserve-3d relative overflow-hidden"
        style={{
          transform: isHovered
            ? `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(16px)`
            : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
          boxShadow: isHovered
            ? `0 25px 50px -12px ${service.accentColor}25, 0 0 30px ${service.accentColor}15`
            : '0 8px 30px -10px rgba(0,0,0,0.5)',
          borderColor: isHovered ? `${service.accentColor}88` : 'rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Specular glare */}
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
          style={{
            opacity: isHovered ? 0.25 : 0,
            background: `radial-gradient(circle 260px at ${glareX}% ${glareY}%, rgba(255,255,255,0.8), transparent 70%)`,
          }}
        />

        {/* Ambient Top Glow */}
        <div
          className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl pointer-events-none transition-opacity duration-500"
          style={{
            backgroundColor: service.accentColor,
            opacity: isHovered ? 0.25 : 0.08,
          }}
        />

        {/* Top Meta: Index & Icon */}
        <div>
          <div className="flex items-center justify-between mb-3.5 sm:mb-4">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110 shadow-lg"
              style={{
                backgroundColor: `${service.accentColor}15`,
                borderColor: `${service.accentColor}40`,
              }}
            >
              {getIcon(service.icon)}
            </div>
            <span
              className="font-mono text-2xl font-black transition-colors"
              style={{
                color: isHovered ? service.accentColor : 'rgba(255,255,255,0.15)',
              }}
            >
              0{index + 1}
            </span>
          </div>

          {/* Subtitle & Title */}
          <div className="mb-2.5">
            <span
              className="font-mono text-[11px] font-semibold tracking-widest uppercase block mb-0.5"
              style={{ color: service.accentColor }}
            >
              {service.subtitle}
            </span>
            <h3 className="font-display text-lg sm:text-xl font-bold text-white group-hover:text-cyan-200 transition-colors">
              {service.title}
            </h3>
          </div>

          <p className="text-xs text-slate-400 font-light leading-relaxed mb-3.5">
            {service.description}
          </p>

          {/* Deliverables / Capabilities List */}
          <div className="space-y-1.5 mb-3.5 sm:mb-4">
            {service.items.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  style={{ color: service.accentColor }}
                />
                <span className="font-light">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-3 border-t border-white/10">
          <a
            href="#contact"
            onClick={() => sound.playClick()}
            className="group/btn inline-flex items-center justify-between w-full px-3.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-all duration-300 text-xs font-mono text-slate-200 hover:text-white"
          >
            <span>START A PROJECT</span>
            <ArrowUpRight
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
              style={{ color: service.accentColor }}
            />
          </a>
        </div>
      </div>
    </div>
  )
}

interface WhatICreateProps {
  services?: ServiceOffer[]
}

export const WhatICreate: React.FC<WhatICreateProps> = ({ services = [] }) => {
  if (!services || services.length === 0) {
    return null
  }

  return (
    <section
      id="services"
      aria-label="What I Create"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col"
    >
      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-3">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Creative Offerings &amp; Services</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
          WHAT I <span className="gradient-text-cyber">CREATE</span>
        </h2>
        <p className="max-w-xl text-slate-400 text-sm sm:text-base font-light">
          Blending computational engineering with visual design and motion storytelling to craft memorable digital experiences.
        </p>
        <div className="w-16 h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-transparent rounded-full mt-3" />
      </div>

      {/* 3 Premium Service Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {services.map((service, index) => (
          <ServiceCard key={service.id} service={service} index={index} />
        ))}
      </div>

      {/* Workflow Trust Bar */}
      <div className="mt-4 sm:mt-5 p-3.5 sm:p-4 rounded-xl glass-panel border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div>
          <h4 className="font-display text-xs sm:text-sm font-semibold text-white">
            Have a custom idea, hackathon concept, or research challenge?
          </h4>
          <p className="text-[11px] text-slate-400 font-light mt-0.5">
            Open to creative collaborations, frontend engineering, and interactive web development.
          </p>
        </div>
        <a
          href="#contact"
          onClick={() => sound.playClick()}
          className="shrink-0 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-semibold hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all cursor-pointer"
        >
          Let's Talk
        </a>
      </div>
    </section>
  )
}
