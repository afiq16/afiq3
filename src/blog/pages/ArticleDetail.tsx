import React, { useState, useEffect, useMemo } from 'react'
import { useBlogRouter } from '../router/BlogRouter'
import { useBlogAuth } from '../context/BlogAuthContext'
import { useBlogTheme } from '../context/BlogThemeContext'
import {
  getArticleBySlug,
  incrementArticleViews,
  getCommentsForArticle,
  submitComment,
  toggleReaction,
  getUserReaction,
  toggleBookmark,
  getUserBookmark,
  updateReadingHistory,
  getPublishedArticles,
} from '../services/blogService'
import type { BlogArticle, BlogComment } from '../types/blogTypes'
import {
  Clock,
  Heart,
  Bookmark,
  Share2,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  Send,
  ArrowLeft,
  MessageSquare,
  BookOpen,
  Eye,
  CheckCircle2,
} from 'lucide-react'

export const ArticleDetail: React.FC = () => {
  const { params, navigate } = useBlogRouter()
  const { currentUser, blogUser } = useBlogAuth()
  const { theme, distractionFree, toggleDistractionFree, fontSize } = useBlogTheme()

  const [article, setArticle] = useState<BlogArticle | null>(null)
  const [comments, setComments] = useState<BlogComment[]>([])
  const [relatedArticles, setRelatedArticles] = useState<BlogArticle[]>([])
  const [loading, setLoading] = useState(true)

  const [isLiked, setIsLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(0)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  // New Comment state
  const [commentText, setCommentText] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [commentSubmittedMsg, setCommentSubmittedMsg] = useState('')

  // Scroll Progress
  const [scrollProgress, setScrollProgress] = useState(0)

  const slug = params.slug

  useEffect(() => {
    const fetchArticle = async () => {
      if (!slug) return
      setLoading(true)
      const art = await getArticleBySlug(slug)
      if (art) {
        setArticle(art)
        setLikesCount(art.likesCount || 0)

        // Increment views
        incrementArticleViews(art.id)

        // Reading history
        if (currentUser) {
          updateReadingHistory(currentUser.uid, {
            articleId: art.id,
            slug: art.slug,
            title: art.title,
          })
          const [liked, bookmarked] = await Promise.all([
            getUserReaction(art.id, currentUser.uid),
            getUserBookmark(art.id, currentUser.uid),
          ])
          setIsLiked(liked)
          setIsBookmarked(bookmarked)
        }

        // Fetch comments and related
        const [comms, allArts] = await Promise.all([
          getCommentsForArticle(art.id),
          getPublishedArticles(),
        ])
        setComments(comms)
        setRelatedArticles(allArts.filter((a) => a.id !== art.id).slice(0, 3))
      }
      setLoading(false)
    }

    fetchArticle()
  }, [slug, currentUser])

  // Scroll progress listener
  useEffect(() => {
    const handleScroll = () => {
      const winScroll = document.documentElement.scrollTop
      const height =
        document.documentElement.scrollHeight - document.documentElement.clientHeight
      const scrolled = (winScroll / height) * 100
      setScrollProgress(scrolled)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLike = async () => {
    if (!article) return
    if (!currentUser) {
      navigate('/blog/login')
      return
    }
    const newLikedState = await toggleReaction(article.id, currentUser.uid)
    setIsLiked(newLikedState)
    setLikesCount((prev) => (newLikedState ? prev + 1 : Math.max(0, prev - 1)))
  }

  const handleBookmark = async () => {
    if (!article) return
    if (!currentUser) {
      navigate('/blog/login')
      return
    }
    const newBookmarkedState = await toggleBookmark(article, currentUser.uid)
    setIsBookmarked(newBookmarkedState)
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2000)
  }

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!article || !commentText.trim()) return
    if (!currentUser) {
      navigate('/blog/login')
      return
    }

    setSubmittingComment(true)
    try {
      await submitComment({
        articleId: article.id,
        articleSlug: article.slug,
        authorUid: currentUser.uid,
        authorName: blogUser?.displayName || currentUser.displayName || 'Reader',
        authorUsername: blogUser?.username || 'reader',
        authorAvatarUrl: blogUser?.avatarUrl || currentUser.photoURL || undefined,
        content: commentText.trim(),
        status: 'approved', // Live approved or moderation
      })
      setCommentText('')
      setCommentSubmittedMsg('Your comment has been posted!')
      const updated = await getCommentsForArticle(article.id)
      setComments(updated)
      setTimeout(() => setCommentSubmittedMsg(''), 4000)
    } catch (_) {}
    setSubmittingComment(false)
  }

  // Extract Table of Contents
  const tableOfContents = useMemo(() => {
    if (!article?.content) return []
    const lines = article.content.split('\n')
    const headings: Array<{ text: string; id: string; level: number }> = []
    lines.forEach((line) => {
      const match = line.match(/^(#{2,3})\s+(.+)$/)
      if (match) {
        const level = match[1].length
        const text = match[2].trim()
        const id = text.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')
        headings.push({ text, id, level })
      }
    })
    return headings
  }, [article?.content])

  const isDark = theme === 'dark'

  if (loading) {
    return (
      <div className="py-32 text-center text-slate-500 font-mono text-xs">
        Loading article data from Cloud Firestore...
      </div>
    )
  }

  if (!article) {
    return (
      <div className="py-24 text-center max-w-md mx-auto space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">Article Not Found</h2>
        <p className="text-xs text-slate-400">
          The requested article may have been archived or unpublished.
        </p>
        <button
          onClick={() => navigate('/blog/articles')}
          className="px-4 py-2 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-mono"
        >
          Browse All Articles
        </button>
      </div>
    )
  }

  return (
    <div className="relative pb-24">
      {/* Top Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-white/5 z-50 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-violet-500 to-emerald-400 shadow-[0_0_10px_#00f0ff] transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-8">
        {/* Navigation Breadcrumbs */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/blog/articles')}
            className={`flex items-center gap-1.5 text-xs font-mono transition-colors cursor-pointer ${
              isDark ? 'text-slate-400 hover:text-cyan-300' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Articles</span>
          </button>

          {/* Distraction Free Reading Toggle */}
          <button
            onClick={toggleDistractionFree}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer border ${
              distractionFree
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : isDark
                ? 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
            title="Distraction-Free Focus Mode"
          >
            {distractionFree ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {distractionFree ? 'Exit Focus Mode' : 'Distraction-Free'}
            </span>
          </button>
        </div>

        {/* Article Meta & Title */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30">
              {article.categoryName}
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              {article.readingTimeMinutes} min read
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1 text-slate-400">
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              {article.viewsCount || 1} views
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15] text-white">
            {article.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            {article.excerpt}
          </p>

          {/* Author Byline */}
          <div className="pt-2 flex items-center justify-between border-b border-white/10 pb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                {article.author?.name?.charAt(0) || 'A'}
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold text-white">
                  {article.author?.name || 'AFIQ'}
                </p>
                <p className="text-[11px] font-mono text-slate-400">
                  Published {article.publishedAt?.split('T')[0]}
                  {article.updatedAt && ` &bull; Updated ${article.updatedAt.split('T')[0]}`}
                </p>
              </div>
            </div>

            {/* Top Action Buttons (Like, Bookmark, Share) */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleLike}
                className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono ${
                  isLiked
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                    : isDark
                    ? 'bg-white/5 border-white/10 text-slate-300 hover:border-rose-400/40'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-400 text-rose-400' : ''}`} />
                <span>{likesCount}</span>
              </button>

              <button
                onClick={handleBookmark}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  isBookmarked
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-[0_0_15px_rgba(0,240,255,0.3)]'
                    : isDark
                    ? 'bg-white/5 border-white/10 text-slate-300 hover:border-cyan-400/40'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
                title="Save to Bookmarks"
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-cyan-400 text-cyan-400' : ''}`} />
              </button>

              <button
                onClick={handleCopyLink}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  isDark
                    ? 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
                title="Copy Article Link"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Cover Image */}
        {article.coverImage && (
          <div className="rounded-2xl overflow-hidden border border-white/10 shadow-xl max-h-[480px]">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover"
            />
            {article.coverCaption && (
              <p className="p-2.5 text-center text-[11px] font-mono text-slate-400 bg-black/40">
                {article.coverCaption}
              </p>
            )}
          </div>
        )}

        {/* Table of Contents (if multiple headings) */}
        {tableOfContents.length > 2 && (
          <div className="p-4 sm:p-5 rounded-2xl border border-white/10 bg-white/[0.02] space-y-2">
            <h4 className="font-mono text-xs uppercase tracking-wider text-cyan-400 font-semibold flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Table of Contents</span>
            </h4>
            <ul className="space-y-1 text-xs font-mono">
              {tableOfContents.map((h, i) => (
                <li key={i} style={{ paddingLeft: `${(h.level - 2) * 12}px` }}>
                  <a
                    href={`#${h.id}`}
                    className="text-slate-400 hover:text-cyan-300 transition-colors"
                  >
                    &bull; {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Main Article Content */}
        <div
          className={`prose prose-invert max-w-none leading-relaxed space-y-6 ${
            fontSize === 'large'
              ? 'text-base sm:text-lg'
              : fontSize === 'xlarge'
              ? 'text-lg sm:text-xl'
              : 'text-sm sm:text-base'
          }`}
        >
          {article.content.split('\n\n').map((paragraph, idx) => {
            // Heading 2
            if (paragraph.startsWith('## ')) {
              const text = paragraph.replace('## ', '').trim()
              const id = text.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')
              return (
                <h2
                  key={idx}
                  id={id}
                  className="font-display text-xl sm:text-2xl font-bold text-white pt-6 border-t border-white/10"
                >
                  {text}
                </h2>
              )
            }
            // Heading 3
            if (paragraph.startsWith('### ')) {
              const text = paragraph.replace('### ', '').trim()
              const id = text.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')
              return (
                <h3
                  key={idx}
                  id={id}
                  className="font-display text-lg sm:text-xl font-bold text-cyan-300 pt-4"
                >
                  {text}
                </h3>
              )
            }
            // Code Block
            if (paragraph.startsWith('```')) {
              const lines = paragraph.split('\n')
              const lang = lines[0].replace('```', '').trim() || 'code'
              const code = lines.slice(1, -1).join('\n')
              return (
                <div key={idx} className="rounded-xl overflow-hidden border border-white/10 bg-[#060814] my-4 shadow-lg">
                  <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10 font-mono text-[11px] text-cyan-300">
                    <span>{lang}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(code)}
                      className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </button>
                  </div>
                  <pre className="p-4 text-xs font-mono text-cyan-200 overflow-x-auto leading-relaxed">
                    <code>{code}</code>
                  </pre>
                </div>
              )
            }
            // Callout / Blockquote
            if (paragraph.startsWith('> ')) {
              return (
                <blockquote
                  key={idx}
                  className="p-4 rounded-xl border-l-4 border-cyan-400 bg-cyan-500/5 text-slate-200 text-xs sm:text-sm font-mono my-4 italic"
                >
                  {paragraph.replace(/^>\s*/, '')}
                </blockquote>
              )
            }
            // Normal paragraph
            return (
              <p key={idx} className="text-slate-300 font-light leading-relaxed">
                {paragraph}
              </p>
            )
          })}
        </div>

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400">Tags:</span>
            {article.tags.map((tag) => (
              <button
                key={tag}
                onClick={() => navigate(`/blog/tag/${tag.toLowerCase().replace(/\s+/g, '-')}`)}
                className="px-2.5 py-1 rounded-lg text-xs font-mono bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 transition-colors cursor-pointer"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Author Bio Box */}
        <div className="p-6 rounded-2xl border border-white/10 bg-[#080b22] flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
            {article.author?.name?.charAt(0) || 'A'}
          </div>
          <div className="space-y-1 flex-1">
            <h4 className="font-display font-bold text-base text-white">
              Written by {article.author?.name || 'AFIQ'}
            </h4>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              {article.author?.bio ||
                'Creative Web & Spatial Engineer passionate about high-performance WebGL, Three.js shaders, and distributed systems.'}
            </p>
          </div>
        </div>

        {/* Comments Section */}
        <section className="pt-8 border-t border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              <h3 className="font-display text-lg font-bold text-white">
                Reader Discussion ({comments.length})
              </h3>
            </div>
          </div>

          {/* Comment Form */}
          {currentUser ? (
            <form onSubmit={handleCommentSubmit} className="space-y-3">
              <textarea
                required
                rows={3}
                placeholder="Share your technical perspective, question, or feedback..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-500 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors resize-none"
              />
              <div className="flex items-center justify-between">
                {commentSubmittedMsg && (
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {commentSubmittedMsg}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={submittingComment}
                  className="ml-auto px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingComment ? 'Posting...' : 'Post Comment'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 rounded-xl border border-dashed border-white/10 bg-white/[0.02] text-center space-y-2">
              <p className="text-xs text-slate-400">
                Sign in with your Reader account to participate in the technical discussion.
              </p>
              <button
                onClick={() => navigate('/blog/login')}
                className="px-4 py-1.5 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-semibold"
              >
                Sign In to Comment
              </button>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-3 pt-2">
            {comments.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 italic">
                No comments yet. Be the first to start the conversation!
              </p>
            ) : (
              comments.map((comm) => (
                <div
                  key={comm.id}
                  className="p-4 rounded-xl border border-white/10 bg-[#070a1c] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-cyan-500/20 text-cyan-300 font-bold text-[10px] flex items-center justify-center">
                        {comm.authorName.charAt(0)}
                      </div>
                      <span className="font-semibold text-white">{comm.authorName}</span>
                      <span className="text-slate-500 text-[10px] font-mono">@{comm.authorUsername}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{comm.createdAt.split('T')[0]}</span>
                  </div>
                  <p className="text-xs text-slate-300 font-light leading-relaxed pl-8">
                    {comm.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="pt-12 border-t border-white/10 space-y-4">
            <h3 className="font-display text-base sm:text-lg font-bold text-white">
              Related Engineering Deep-Dives
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedArticles.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => navigate(`/blog/article/${rel.slug}`)}
                  className="p-4 rounded-xl border border-white/10 bg-[#070b22] hover:border-cyan-400/50 cursor-pointer space-y-2 transition-all"
                >
                  <span className="text-[10px] font-mono text-cyan-400">{rel.categoryName}</span>
                  <h4 className="font-display text-xs font-bold text-white line-clamp-2">
                    {rel.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 font-light">
                    {rel.excerpt}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  )
}
