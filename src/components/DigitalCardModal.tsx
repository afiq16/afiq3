import React, { useState, useRef } from 'react'
import { sound } from '../utils/sound'
import type { ProfileSettings } from '../types'
import {
  X,
  Download,
  Copy,
  Check,
  Sparkles,
  Radio,
  MapPin,
  Mail,
  ShieldCheck,
} from 'lucide-react'

interface DigitalCardModalProps {
  isOpen: boolean
  onClose: () => void
  profile: ProfileSettings
}

export const DigitalCardModal: React.FC<DigitalCardModalProps> = ({
  isOpen,
  onClose,
  profile,
}) => {
  if (!isOpen) return null

  const cardRef = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: y * -18, y: x * 18 })
  }

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 })
  }

  const handleDownloadVCard = () => {
    sound.playClick()
    const vcardContent = `BEGIN:VCARD
VERSION:3.0
FN:${profile.fullName || 'AFIQ'}
N:;${profile.fullName || 'AFIQ'};;;
TITLE:Creative Developer & Modern Web & Spatial Engineer
EMAIL;TYPE=INTERNET,PREF:${profile.email || 'contact@afiq.dev'}
ADR;TYPE=HOME:;;Rajshahi;Rajshahi Division;;Bangladesh
URL:https://afiq.dev
NOTE:SSC Batch 2027 Candidate • 3D Spatial Graphics & WebRTC P2P Engineer
END:VCARD`

    const blob = new Blob([vcardContent], { type: 'text/vcard;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'Afiq-Cyber-Card.vcf')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    sound.playSuccess()
  }

  const handleCopyLink = () => {
    sound.playClick()
    navigator.clipboard.writeText(window.location.origin)
    sound.playSuccess()
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-lg flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div className="w-full max-w-lg bg-[#080d1a] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-white text-base">AFIQ Digital NFC Cyber Card</h3>
          </div>
          <button
            onClick={() => {
              sound.playClick()
              onClose()
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3D Holographic Tilt Card */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: tilt.x === 0 && tilt.y === 0 ? 'transform 0.5s ease-out' : 'none',
          }}
          className="relative w-full aspect-[1.58/1] rounded-2xl p-6 sm:p-7 bg-gradient-to-br from-[#0c1427] via-[#091122] to-[#040812] border border-cyan-400/40 shadow-2xl shadow-cyan-500/10 flex flex-col justify-between overflow-hidden group cursor-pointer select-none"
        >
          {/* Holographic Shimmer Effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 via-transparent to-violet-500/20 opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none" />
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />

          {/* Top Bar of Cyber Card */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center font-black text-cyan-400 text-xs">
                A
              </div>
              <div>
                <span className="font-extrabold text-white text-sm tracking-tight block">AFIQ</span>
                <span className="text-[10px] font-mono text-cyan-400 block">SSC 2027 • RAJSHAHI</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300 backdrop-blur-md">
              <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
              <span>NFC 13.56 MHz</span>
            </div>
          </div>

          {/* Middle Body */}
          <div className="relative z-10 space-y-1">
            <h4 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {profile.fullName || 'Afiq'}
            </h4>
            <p className="text-xs font-mono text-cyan-300 font-medium">
              Creative Developer & Modern Web & Spatial Engineer
            </p>
          </div>

          {/* Bottom Coordinates */}
          <div className="relative z-10 flex items-end justify-between border-t border-white/10 pt-3 text-[11px] font-mono text-slate-400">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-slate-300">
                <MapPin className="w-3 h-3 text-cyan-400" />
                <span>Rajshahi, Bangladesh</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <Mail className="w-3 h-3 text-cyan-400" />
                <span>{profile.email || 'contact@afiq.dev'}</span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified ID</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            onClick={handleDownloadVCard}
            className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold font-mono text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save to Contacts (vCard)</span>
          </button>

          <button
            onClick={handleCopyLink}
            className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Link Copied!' : 'Share Portfolio Link'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
