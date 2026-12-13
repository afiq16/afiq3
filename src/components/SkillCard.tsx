import React, { useState, useRef } from 'react'
import type { Skill } from '../types'
import { sound } from '../utils/sound'
import {
  Terminal,
  Code2,
  Palette,
  Braces,
  Atom,
  Globe,
  BrainCircuit,
  Cpu,
  Box,
  Layers,
  Sparkles,
} from 'lucide-react'

interface SkillCardProps {
  skill: Skill
}

export const SkillCard: React.FC<SkillCardProps> = ({ skill }) => {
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

    // Calculate rotation (-10deg to +10deg)
    const rotX = -((y / rect.height) * 20 - 10)
    const rotY = (x / rect.width) * 20 - 10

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
    const props = { className: 'w-6 h-6', style: { color: skill.color } }
    switch (name) {
      case 'Terminal':
        return <Terminal {...props} />
      case 'Code2':
        return <Code2 {...props} />
      case 'Palette':
        return <Palette {...props} />
      case 'Braces':
        return <Braces {...props} />
      case 'Atom':
        return <Atom {...props} />
      case 'Globe':
        return <Globe {...props} />
      case 'BrainCircuit':
        return <BrainCircuit {...props} />
      case 'Cpu':
        return <Cpu {...props} />
      case 'Box':
        return <Box {...props} />
      case 'Layers':
        return <Layers {...props} />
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
      className="perspective-1000 group relative cursor-pointer"
      style={{ minHeight: '190px' }}
    >
      {/* 3D Transform Container */}
      <div
        className="w-full h-full rounded-2xl glass-panel p-4.5 sm:p-5 border border-white/10 flex flex-col justify-between transition-all duration-200 ease-out preserve-3d"
        style={{
          transform: isHovered
            ? `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(12px)`
            : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
          boxShadow: isHovered
            ? `0 20px 40px -15px ${skill.color}33, 0 0 25px ${skill.color}22`
            : '0 4px 20px -5px rgba(0,0,0,0.4)',
          borderColor: isHovered ? `${skill.color}88` : 'rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Dynamic Specular Glare Overlay */}
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300 overflow-hidden"
          style={{
            opacity: isHovered ? 0.35 : 0,
            background: `radial-gradient(circle 180px at ${glareX}% ${glareY}%, rgba(255,255,255,0.8), transparent 70%)`,
          }}
        />

        {/* Top Header of Card */}
        <div className="flex items-center justify-between">
          <div
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center border transition-all duration-300 shadow-inner"
            style={{
              backgroundColor: `${skill.color}15`,
              borderColor: `${skill.color}40`,
            }}
          >
            {getIcon(skill.iconName)}
          </div>
          <div className="flex items-center gap-2">
            <span
              className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border flex items-center gap-1.5"
              style={{
                color: skill.color,
                borderColor: `${skill.color}40`,
                backgroundColor: `${skill.color}10`,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: skill.color }}
              />
              {skill.masteryBadge}
            </span>
          </div>
        </div>

        {/* Skill Title & Description */}
        <div className="my-2.5">
          <h3 className="font-display text-base sm:text-lg font-bold text-white group-hover:text-cyan-300 transition-colors flex items-center gap-2">
            {skill.name}
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 line-clamp-2 font-light leading-relaxed">
            {skill.description}
          </p>
        </div>

        {/* Footer Highlights & Spec Tag */}
        <div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {skill.highlight.split(', ').slice(0, 3).map((item, idx) => (
              <span
                key={idx}
                className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/5 group-hover:border-white/10 transition-colors"
              >
                {item}
              </span>
            ))}
          </div>
          <div className="w-full h-1 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: isHovered ? '100%' : '30%',
                backgroundColor: skill.color,
                boxShadow: `0 0 10px ${skill.color}`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
