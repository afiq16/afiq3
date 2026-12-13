import React, { useState } from 'react'
import type { Project } from '../types'
import { sound } from '../utils/sound'
import { GithubIcon } from './SocialIcons'
import {
  X,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Layers,
  Heart,
  Bookmark,
  Share2,
  Maximize2,
  Minimize2,
  Check,
} from 'lucide-react'
import { likeProject } from '../services/dbService'

interface ProjectModalProps {
  project: Project | null
  onClose: () => void
  onProjectLiked?: (projectId: string) => void
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onProjectLiked,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [copied, setCopied] = useState(false)

  // Like & Bookmark state
  const [isLiked, setIsLiked] = useState(() => {
    if (!project) return false
    const liked = JSON.parse(localStorage.getItem('afiq_liked_projects') || '[]')
    return liked.includes(project.id)
  })
  const [likesCount, setLikesCount] = useState(() => (project ? project.likes || 0 : 0))

  const [isBookmarked, setIsBookmarked] = useState(() => {
    if (!project) return false
    const saved = JSON.parse(localStorage.getItem('afiq_bookmarked_projects') || '[]')
    return saved.includes(project.id)
  })

  if (!project) return null

  const allImages = [
    project.image,
    ...(project.screenshots && project.screenshots.length > 0 ? project.screenshots : []),
  ].filter(Boolean)

  const currentImage = allImages[activeImageIndex] || project.image

  const handleLike = async () => {
    if (isLiked) return
    sound.playClick()
    setIsLiked(true)
    setLikesCount((prev) => prev + 1)

    // Save to localStorage
    const liked = JSON.parse(localStorage.getItem('afiq_liked_projects') || '[]')
    if (!liked.includes(project.id)) {
      liked.push(project.id)
      localStorage.setItem('afiq_liked_projects', JSON.stringify(liked))
    }

    try {
      await likeProject(project.id)
      if (onProjectLiked) onProjectLiked(project.id)
    } catch (err) {
      console.warn('Like sync notice:', err)
    }
  }

  const handleBookmark = () => {
    sound.playClick()
    const saved = JSON.parse(localStorage.getItem('afiq_bookmarked_projects') || '[]')
    let nextSaved: string[]
    if (isBookmarked) {
      nextSaved = saved.filter((id: string) => id !== project.id)
      setIsBookmarked(false)
    } else {
      nextSaved = [...saved, project.id]
      setIsBookmarked(true)
    }
    localStorage.setItem('afiq_bookmarked_projects', JSON.stringify(nextSaved))
    window.dispatchEvent(new CustomEvent('afiq_bookmark_changed'))
  }

  const handleShare = async () => {
    sound.playClick()
    const shareUrl = `${window.location.origin}/#projects`
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl)
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      }
    } catch (err) {
      console.warn('Share copy notice:', err)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div
        className={`relative w-full rounded-3xl bg-[#07091e] border border-cyan-500/30 shadow-[0_0_60px_rgba(0,240,255,0.25)] flex flex-col transition-all duration-300 ${
          isFullscreen
            ? 'max-w-6xl h-[95vh] overflow-hidden'
            : 'max-w-3xl max-h-[90vh] overflow-y-auto'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          {/* Zoom / Fullscreen toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Expand Fullscreen'}
            className="p-2.5 rounded-full bg-black/60 text-slate-300 hover:text-cyan-300 hover:bg-cyan-500/20 border border-white/10 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close button */}
          <button
            onClick={() => {
              sound.playClick()
              onClose()
            }}
            title="Close Preview"
            className="p-2.5 rounded-full bg-black/60 text-slate-300 hover:text-white hover:bg-red-500/20 border border-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Image / Banner */}
        <div
          className={`relative w-full overflow-hidden rounded-t-3xl bg-black ${
            isFullscreen ? 'h-96 sm:h-[480px]' : 'h-64 sm:h-80'
          }`}
        >
          <img
            src={currentImage}
            alt={project.title}
            className="w-full h-full object-cover brightness-95 transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07091e] via-[#07091e]/40 to-transparent" />

          {/* Category & Badge */}
          <div className="absolute bottom-4 left-6 flex items-center gap-2">
            <span className="px-3.5 py-1 rounded-full bg-cyan-500/20 backdrop-blur-md border border-cyan-400/40 text-cyan-300 font-mono text-xs uppercase tracking-wider">
              {project.category}
            </span>
            {project.featured && (
              <span className="px-3 py-1 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-400/40 text-amber-300 font-mono text-xs flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Featured
              </span>
            )}
          </div>
        </div>

        {/* Screenshot Selector Bar (if multiple images) */}
        {allImages.length > 1 && (
          <div className="px-6 py-2 bg-black/40 border-b border-white/10 flex items-center gap-2 overflow-x-auto">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative h-12 w-20 rounded-lg overflow-hidden border transition-all shrink-0 ${
                  activeImageIndex === idx
                    ? 'border-cyan-400 ring-2 ring-cyan-400/30 scale-105'
                    : 'border-white/15 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Title & Interaction Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                {project.title}
              </h3>
              <p className="font-mono text-xs sm:text-sm text-cyan-400 mt-0.5">
                {project.subtitle}
              </p>
            </div>

            {/* Interactive Visitor Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Like / Appreciate Button */}
              <button
                onClick={handleLike}
                title={isLiked ? 'You appreciated this project' : 'Appreciate this project'}
                className={`px-3.5 py-2 rounded-xl border text-xs font-mono flex items-center gap-1.5 transition-all ${
                  isLiked
                    ? 'bg-red-500/20 border-red-500/40 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.25)]'
                    : 'bg-white/5 border-white/10 text-white/70 hover:text-red-400 hover:border-red-400/30'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-400 text-red-400 animate-pulse' : ''}`} />
                <span>{likesCount}</span>
              </button>

              {/* Bookmark Button */}
              <button
                onClick={handleBookmark}
                title={isBookmarked ? 'Remove bookmark' : 'Bookmark this project'}
                className={`p-2.5 rounded-xl border text-xs transition-all ${
                  isBookmarked
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                    : 'bg-white/5 border-white/10 text-white/70 hover:text-amber-400 hover:border-amber-400/30'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
              </button>

              {/* Share Button */}
              <button
                onClick={handleShare}
                title="Copy share link"
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-cyan-400 hover:border-cyan-400/30 transition-all"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Descriptions */}
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-light">
            {project.longDescription || project.description}
          </p>

          {/* Design Concept (if present) */}
          {project.designConcept && (
            <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/20">
              <h4 className="font-mono text-xs uppercase tracking-wider text-cyan-300 flex items-center gap-1.5 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Design Concept &amp; Strategy
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
                {project.designConcept}
              </p>
            </div>
          )}

          {/* Key Metrics / Highlights */}
          {project.metrics && project.metrics.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="font-mono text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Key Achievements &amp; Engineering Metrics
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {project.metrics.map((metric, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-slate-200 font-mono flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span>{typeof metric === 'string' ? metric : `${metric.label}: ${metric.value}`}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tech Stack Tags */}
          <div className="space-y-2">
            <h4 className="font-mono text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-violet-400" />
              Technologies Used
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center gap-4">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                className="w-full sm:w-auto flex-1 py-3 px-6 rounded-xl font-mono text-xs tracking-wider font-semibold text-white bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 shadow-[0_0_25px_rgba(0,240,255,0.3)] flex items-center justify-center gap-2 transition duration-200"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Launch Live Demo</span>
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                className="w-full sm:w-auto flex-1 py-3 px-6 rounded-xl font-mono text-xs tracking-wider font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-cyan-400/40 flex items-center justify-center gap-2 transition duration-200"
              >
                <GithubIcon className="w-4 h-4 text-slate-300" />
                <span>View Source Code</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
