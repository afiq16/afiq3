import React, { useState, useEffect, useRef } from 'react'
import type { VisitorReview } from '../types'
import { submitReview } from '../services/dbService'
import { sound } from '../utils/sound'
import { fireNeonConfetti } from '../utils/confetti'
import {
  Star,
  MessageSquare,
  CheckCircle2,
  ShieldCheck,
  Send,
  Sparkles,
  ExternalLink,
  Clock,
  Cpu,
  BookOpen,
  Globe,
  FileText,
  CreditCard,
  Video,
  ArrowUpRight,
  Compass,
  Play,
  Pause,
} from 'lucide-react'

interface VisitorReviewsProps {
  reviews?: VisitorReview[]
  onReviewSubmitted?: () => void
  onOpenResume?: () => void
  onOpenDigitalCard?: () => void
}

export const VisitorReviews: React.FC<VisitorReviewsProps> = ({
  reviews: dynamicReviews = [],
  onReviewSubmitted,
  onOpenResume,
  onOpenDigitalCard,
}) => {
  const [reviewsList, setReviewsList] = useState<VisitorReview[]>(dynamicReviews)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [website, setWebsite] = useState('')
  const [honeypot, setHoneypot] = useState('') // Spam bot trap
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [statusMessage, setStatusMessage] = useState('')

  // Auto-scroll State & Refs for continuous slow loop
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [isAutoScrollPaused, setIsAutoScrollPaused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isUserInteracting, setIsUserInteracting] = useState(false)
  const isPausedRef = useRef(false)
  const userInteractionTimeoutRef = useRef<number | null>(null)

  // Synchronize pause ref
  useEffect(() => {
    isPausedRef.current = isAutoScrollPaused || isHovered || isUserInteracting
  }, [isAutoScrollPaused, isHovered, isUserInteracting])

  // Circular duplicated list ensuring seamless infinite scrolling ONLY when 3 or more reviews exist
  const loopReviews =
    reviewsList.length >= 3
      ? [...reviewsList, ...reviewsList]
      : reviewsList

  // Smooth continuous auto-scroll ticker via requestAnimationFrame
  useEffect(() => {
    // Only auto-scroll when there are at least 3 reviews to avoid repeating identical cards
    if (reviewsList.length < 3) return

    let animationFrameId: number
    let lastTimestamp: number | null = null
    const scrollSpeed = 0.45 // Slow, steady and elegant (~27px/s)

    const step = (timestamp: number) => {
      if (scrollContainerRef.current) {
        if (lastTimestamp === null) lastTimestamp = timestamp
        const elapsed = timestamp - lastTimestamp

        if (!isPausedRef.current) {
          const el = scrollContainerRef.current
          const halfHeight = el.scrollHeight / 2

          if (halfHeight > el.clientHeight) {
            // Delta time normalized to 60fps, clamped against tab switches
            const safeElapsed = Math.min(elapsed, 35)
            const delta = (safeElapsed / 16.67) * scrollSpeed
            el.scrollTop += delta

            // Seamless infinite wrap around
            if (el.scrollTop >= halfHeight) {
              el.scrollTop -= halfHeight
            }
          }
        }
      }
      lastTimestamp = timestamp
      animationFrameId = requestAnimationFrame(step)
    }

    animationFrameId = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(animationFrameId)
      if (userInteractionTimeoutRef.current) {
        window.clearTimeout(userInteractionTimeoutRef.current)
      }
    }
  }, [reviewsList.length])

  // Handle manual user interactions (wheel/drag)
  const handleManualInteraction = () => {
    if (reviewsList.length <= 1) return
    setIsUserInteracting(true)
    if (userInteractionTimeoutRef.current) {
      window.clearTimeout(userInteractionTimeoutRef.current)
    }
    userInteractionTimeoutRef.current = window.setTimeout(() => {
      setIsUserInteracting(false)
    }, 2500)
  }

  // Handle bidirectional infinite wrap during manual wheel/drag
  const handleScroll = () => {
    if (scrollContainerRef.current && reviewsList.length > 1) {
      const el = scrollContainerRef.current
      const halfHeight = el.scrollHeight / 2
      if (halfHeight > el.clientHeight) {
        if (el.scrollTop >= halfHeight) {
          el.scrollTop -= halfHeight
        } else if (isUserInteracting && el.scrollTop <= 0) {
          el.scrollTop += halfHeight
        }
      }
    }
  }

  useEffect(() => {
    setReviewsList(dynamicReviews)
  }, [dynamicReviews])

  // Calculate dynamic stats
  const totalReviews = reviewsList.length
  const averageRating =
    totalReviews > 0
      ? (reviewsList.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)
      : '5.0'

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviewsList.filter((r) => r.rating === star).length,
    percentage:
      totalReviews > 0
        ? Math.round((reviewsList.filter((r) => r.rating === star).length / totalReviews) * 100)
        : 0,
  }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Spam Protection: Honeypot check
    if (honeypot) {
      return
    }

    // Validation
    if (!name.trim() || name.trim().length < 2) {
      setStatusMessage('Please enter a valid name (at least 2 characters).')
      setSubmissionStatus('error')
      return
    }

    if (!comment.trim() || comment.trim().length < 8) {
      setStatusMessage('Please provide constructive feedback (at least 8 characters).')
      setSubmissionStatus('error')
      return
    }

    setIsSubmitting(true)
    sound.playClick()

    try {
      const reviewPayload: Omit<VisitorReview, 'id' | 'createdAt'> = {
        name: name.trim(),
        roleOrAffiliation: role.trim() || 'Visitor & Collaborator',
        rating,
        comment: comment.trim(),
        website: website.trim() ? website.trim() : undefined,
        date: new Date().toISOString().split('T')[0],
        status: 'pending', // Sent to Admin Dashboard for moderation
        avatarColor: ['#00f0ff', '#8b5cf6', '#ec4899', '#38bdf8', '#10b981'][
          Math.floor(Math.random() * 5)
        ],
      }

      await submitReview(reviewPayload)

      // Reset Form
      setName('')
      setRole('')
      setComment('')
      setWebsite('')
      setRating(5)
      setIsSubmitting(false)
      setSubmissionStatus('success')
      setStatusMessage(
        'Thank you! Your review has been submitted and sent to AFIQ for moderation.'
      )

      sound.playSuccess()
      fireNeonConfetti()

      if (onReviewSubmitted) {
        onReviewSubmitted()
      }
    } catch (err: any) {
      console.error('Error submitting review to Firestore:', err)
      setIsSubmitting(false)
      setSubmissionStatus('error')
      setStatusMessage('Could not submit review at this time. Please try again.')
    }
  }

  return (
    <section
      id="reviews"
      aria-label="Visitor Reviews Section"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col"
    >
      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-3">
          <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
          <span>Community Feedback &amp; Endorsements</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
          REVIEW <span className="gradient-text-cyber">MY WORK</span>
        </h2>
        <p className="max-w-xl text-slate-400 text-sm sm:text-base font-light">
          Real feedback from project collaborators, hackathon mentors, and visitors. Leave your authentic rating below.
        </p>
        <div className="w-16 h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-transparent rounded-full mt-3" />
      </div>

      {/* Top Aggregate Rating Banner */}
      <div className="mb-4 sm:mb-5 p-3.5 sm:p-4.5 rounded-xl glass-panel border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Left: Score (4 cols) */}
        <div className="md:col-span-4 flex flex-col items-center md:items-start border-b md:border-b-0 md:border-r border-white/10 pb-3 md:pb-0 md:pr-4">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-3xl sm:text-4xl font-black text-white">
              {totalReviews > 0 ? averageRating : '5.0'}
            </span>
            <span className="text-base font-mono text-slate-500">/ 5.0</span>
          </div>

          <div className="flex items-center gap-1 my-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-4 h-4 ${
                  totalReviews > 0
                    ? s <= Math.round(Number(averageRating))
                      ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                      : 'text-slate-700'
                    : 'fill-amber-400/40 text-amber-400/40'
                }`}
              />
            ))}
          </div>

          <span className="text-[11px] font-mono text-slate-400">
            {totalReviews > 0
              ? `Based on ${totalReviews} Verified Review${totalReviews > 1 ? 's' : ''}`
              : 'Awaiting first community endorsement'}
          </span>
        </div>

        {/* Right: Rating Breakdown Bars (8 cols) */}
        <div className="md:col-span-8 space-y-1">
          {ratingCounts.map(({ star, count, percentage }) => (
            <div key={star} className="flex items-center gap-2 text-[11px] font-mono">
              <span className="w-7 text-right text-slate-400">{star} ★</span>
              <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-cyan-400 rounded-full transition-all duration-700"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-10 text-slate-500 text-right">{count} ({percentage}%)</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid: Form & Reviews List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Review Submission Form (5 cols) */}
        <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl glass-panel border border-cyan-500/30 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h3 className="font-display text-xl font-bold text-white">
                Leave a Review
              </h3>
            </div>
            <p className="text-xs text-slate-400 font-light mb-6">
              Share your impression of AFIQ’s portfolio, projects, or creative designs.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Spam Honeypot - hidden from real humans */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  name="website_bot_trap"
                  tabIndex={-1}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  autoComplete="off"
                />
              </div>

              {/* Interactive Star Rating Selector */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-2">
                  Your Rating <span className="text-cyan-400">*</span>
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const isFilled = (hoverRating || rating) >= star
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          sound.playClick()
                          setRating(star)
                        }}
                        onMouseEnter={() => {
                          sound.playHover()
                          setHoverRating(star)
                        }}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-125 cursor-pointer focus:outline-none"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            isFilled
                              ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]'
                              : 'text-slate-600 hover:text-slate-400'
                          }`}
                        />
                      </button>
                    )
                  })}
                  <span className="font-mono text-xs text-amber-300 ml-2">
                    {hoverRating || rating}.0 / 5.0
                  </span>
                </div>
              </div>

              {/* Name Field */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Your Name <span className="text-cyan-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors"
                />
              </div>

              {/* Role / Context Field (Optional) */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Role / Affiliation (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tech Lead, Student, Designer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors"
                />
              </div>

              {/* Website Field (Optional) */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Website / Profile URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://yourwebsite.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors"
                />
              </div>

              {/* Comment Field */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Short Review / Feedback <span className="text-cyan-400">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="What stood out to you? Share thoughts on the 3D performance, design, or projects..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors resize-none"
                />
              </div>

              {/* Status Message */}
              {submissionStatus === 'success' && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{statusMessage}</span>
                </div>
              )}
              {submissionStatus === 'error' && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
                  {statusMessage}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Saving to Firestore...</span>
                ) : (
                  <>
                    <span>Submit Review</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="pt-4 mt-4 border-t border-white/10 flex items-center gap-2 text-[11px] font-mono text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Spam Protected • Moderated by AFIQ</span>
          </div>
        </div>

        {/* Reviews Feed List & Interactive Ecosystem Hubs (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Reviews Stream Header & Auto-scroll Controls */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isPausedRef.current ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isPausedRef.current ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
              </span>
              <span className="font-mono text-xs text-slate-200 font-semibold tracking-wide">
                Live Endorsements Reel
              </span>
              <span className="text-[10px] font-mono text-cyan-400/90 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-full">
                {totalReviews} Verified
              </span>
            </div>

            {reviewsList.length > 1 ? (
              <div className="flex items-center gap-2">
                {isHovered && (
                  <span className="hidden sm:inline-flex text-[10px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full animate-pulse">
                    Paused (Reading)
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick()
                    setIsAutoScrollPaused((prev) => !prev)
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-cyan-300 text-[11px] font-mono transition-all cursor-pointer shadow-sm"
                  title={isAutoScrollPaused ? 'Resume Auto-Scroll' : 'Pause Auto-Scroll'}
                >
                  {isAutoScrollPaused ? (
                    <>
                      <Play className="w-3 h-3 text-emerald-400" />
                      <span>Auto-Scroll</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3 text-cyan-400" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <span className="text-[10px] font-mono text-slate-400 bg-white/[0.04] border border-white/10 px-2.5 py-1 rounded-lg">
                Verified Community Endorsement
              </span>
            )}
          </div>

          {/* Auto-scrolling Reviews Container */}
          <div
            ref={scrollContainerRef}
            onMouseEnter={() => reviewsList.length > 1 && setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={() => {
              if (reviewsList.length > 1) {
                setIsHovered(true)
                handleManualInteraction()
              }
            }}
            onTouchEnd={() => {
              setIsHovered(false)
              if (reviewsList.length > 1) handleManualInteraction()
            }}
            onWheel={reviewsList.length > 1 ? handleManualInteraction : undefined}
            onScroll={reviewsList.length > 1 ? handleScroll : undefined}
            className={`overflow-y-auto space-y-3 select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pr-0.5 ${
              reviewsList.length >= 3 ? 'h-[270px] sm:h-[290px]' : 'h-auto min-h-0'
            }`}
            style={
              reviewsList.length >= 3
                ? {
                    maskImage:
                      'linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
                  }
                : undefined
            }
          >
            {reviewsList.length === 0 ? (
              <div className="h-full p-8 text-center rounded-2xl glass-panel border border-dashed border-white/10 flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h4 className="font-display text-lg font-bold text-white">No Reviews Yet</h4>
                <p className="text-xs text-slate-400 max-w-sm font-light">
                  Be the first to share your feedback or impression! Fill out the form on the left to submit a review.
                </p>
              </div>
            ) : (
              loopReviews.map((rev, idx) => (
                <div
                  key={`${rev.id}-${idx}`}
                  className="p-4 sm:p-5 rounded-2xl glass-panel border border-white/10 hover:border-cyan-400/50 transition-all duration-300 shadow-sm hover:shadow-[0_0_20px_rgba(0,240,255,0.12)] bg-[#070b22]/90 group/card"
                >
                  {/* Review Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-display font-bold text-white shadow-md shrink-0"
                        style={{ backgroundColor: rev.avatarColor || '#00f0ff' }}
                      >
                        {rev.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-display text-sm sm:text-base font-bold text-white group-hover/card:text-cyan-300 transition-colors">
                            {rev.name}
                          </h4>
                          {rev.status === 'approved' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono">
                              <CheckCircle2 className="w-3 h-3 text-cyan-400" />
                              Verified
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 block">
                          {rev.roleOrAffiliation}
                        </span>
                      </div>
                    </div>

                    {/* Rating Stars & Date */}
                    <div className="flex flex-col items-end shrink-0">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating
                                ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                                : 'text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {rev.date}
                      </span>
                    </div>
                  </div>

                  {/* Comment text */}
                  <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed mb-2">
                    "{rev.comment}"
                  </p>

                  {/* Website link if provided */}
                  {rev.website && (
                    <div className="pt-2 border-t border-white/5 flex items-center gap-1 text-[11px] font-mono text-cyan-400 hover:text-cyan-300">
                      <ExternalLink className="w-3 h-3" />
                      <a href={rev.website} target="_blank" rel="noopener noreferrer">
                        {rev.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Interactive Dimensions & Ecosystem Hubs */}
          <div className="p-3.5 sm:p-4 rounded-xl glass-panel border border-cyan-500/20 bg-gradient-to-br from-[#060a28]/80 via-[#030617]/90 to-[#0c0a2a]/80 space-y-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
                <h4 className="font-display text-xs sm:text-sm font-bold text-white tracking-wide">
                  Explore Interactive Hubs &amp; Dimensions
                </h4>
              </div>
              <span className="font-mono text-[9px] text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/30 font-semibold uppercase tracking-wider">
                EXPLORE ECOSYSTEM
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* 1. Digital Lab */}
              <a
                href="#digital-lab"
                onClick={(e) => {
                  e.preventDefault()
                  sound.playClick()
                  window.location.hash = '#digital-lab'
                }}
                className="group p-2.5 sm:p-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-cyan-500/20 hover:border-cyan-400/50 transition-all duration-300 flex flex-col justify-between space-y-1.5 cursor-pointer shadow-sm hover:shadow-[0_0_20px_rgba(0,240,255,0.15)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                      <Cpu className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h5 className="font-display font-bold text-xs text-white group-hover:text-cyan-300 transition-colors">
                        AFIQ Digital Lab
                      </h5>
                      <span className="font-mono text-[8px] text-cyan-400/80 uppercase">Standalone &bull; 3D Lab</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                </div>
                <p className="text-[10px] text-slate-400 font-light line-clamp-1">
                  Interactive WebGL shaders and GPU physics sandbox.
                </p>
              </a>

              {/* 2. Knowledge Hub */}
              <a
                href="#knowledge-hub"
                onClick={(e) => {
                  e.preventDefault()
                  sound.playClick()
                  window.location.hash = '#knowledge-hub'
                }}
                className="group p-2.5 sm:p-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-violet-500/20 hover:border-violet-400/50 transition-all duration-300 flex flex-col justify-between space-y-1.5 cursor-pointer shadow-sm hover:shadow-[0_0_20px_rgba(139,92,246,0.15)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400 group-hover:scale-110 transition-transform">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-display font-bold text-xs text-white group-hover:text-violet-300 transition-colors">
                        Knowledge Hub
                      </h5>
                      <span className="font-mono text-[9px] text-violet-400/80 uppercase">Open Standalone Page &bull; Wiki</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-violet-400 transition-colors" />
                </div>
                <p className="text-[11px] text-slate-400 font-light line-clamp-2">
                  System architecture insights, distributed paradigms, and production frontend engineering patterns.
                </p>
              </a>

              {/* 3. Global Guestbook */}
              <a
                href="#guestbook"
                onClick={(e) => {
                  e.preventDefault()
                  sound.playClick()
                  window.location.hash = '#guestbook'
                }}
                className="group p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-emerald-500/20 hover:border-emerald-400/50 transition-all duration-300 flex flex-col justify-between space-y-2 cursor-pointer shadow-sm hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-display font-bold text-xs text-white group-hover:text-emerald-300 transition-colors">
                        Global Guestbook
                      </h5>
                      <span className="font-mono text-[9px] text-emerald-400/80 uppercase">Open Standalone Page &bull; Canvas</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                </div>
                <p className="text-[11px] text-slate-400 font-light line-clamp-2">
                  Interactive world map with visitor signatures from engineers and collaborators across 40+ countries.
                </p>
              </a>

              {/* 4. Dynamic Resume (CV) */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick()
                  if (onOpenResume) onOpenResume()
                }}
                className="group text-left p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-fuchsia-500/20 hover:border-fuchsia-400/50 transition-all duration-300 flex flex-col justify-between space-y-2 cursor-pointer shadow-sm hover:shadow-[0_0_20px_rgba(217,70,239,0.15)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-fuchsia-500/10 border border-fuchsia-500/30 flex items-center justify-center text-fuchsia-400 group-hover:scale-110 transition-transform">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-display font-bold text-xs text-white group-hover:text-fuchsia-300 transition-colors">
                        Dynamic Resume
                      </h5>
                      <span className="font-mono text-[9px] text-fuchsia-400/80 uppercase">Verified Credentials</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-fuchsia-400 transition-colors" />
                </div>
                <p className="text-[11px] text-slate-400 font-light line-clamp-2">
                  Interactive resume with live experience timeline, verified technical skillsets, and awards.
                </p>
              </button>

              {/* 5. AFIQ Digital Card */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick()
                  if (onOpenDigitalCard) onOpenDigitalCard()
                }}
                className="group text-left p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-amber-500/20 hover:border-amber-400/50 transition-all duration-300 flex flex-col justify-between space-y-2 cursor-pointer shadow-sm hover:shadow-[0_0_20px_rgba(245,158,11,0.15)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-display font-bold text-xs text-white group-hover:text-amber-300 transition-colors">
                        AFIQ Digital Card
                      </h5>
                      <span className="font-mono text-[9px] text-amber-400/80 uppercase">Holographic NFC</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition-colors" />
                </div>
                <p className="text-[11px] text-slate-400 font-light line-clamp-2">
                  Holographic 3D digital identity card with contact coordinates, QR code, and direct transmission links.
                </p>
              </button>

              {/* 6. VIP 1-on-1 Consultation */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick()
                  window.dispatchEvent(new CustomEvent('open-afiq-chat', { detail: { requestMeeting: true } }))
                }}
                className="group text-left p-3.5 rounded-xl bg-gradient-to-r from-cyan-500/10 to-violet-500/10 hover:from-cyan-500/20 hover:to-violet-500/20 border border-cyan-400/30 hover:border-cyan-400/60 transition-all duration-300 flex flex-col justify-between space-y-2 cursor-pointer shadow-sm hover:shadow-[0_0_20px_rgba(0,240,255,0.2)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 group-hover:scale-110 transition-transform">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-display font-bold text-xs text-white group-hover:text-cyan-300 transition-colors">
                        VIP Consultation
                      </h5>
                      <span className="font-mono text-[9px] text-cyan-400 font-semibold uppercase">Admin Approved</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                </div>
                <p className="text-[11px] text-slate-400 font-light line-clamp-2">
                  Request a verified 1-on-1 architecture review session. Requires direct approval from Afiq in live chat.
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
