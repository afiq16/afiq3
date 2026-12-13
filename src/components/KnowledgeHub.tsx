import React, { useState, useEffect } from 'react'
import {
  subscribeKnowledgePosts,
  likeKnowledgePost,
  BASELINE_KNOWLEDGE_POSTS,
} from '../services/dbService'
import { sound } from '../utils/sound'
import type { KnowledgePost } from '../types'
import {
  BookOpen,
  Search,
  Clock,
  Heart,
  Code2,
  Copy,
  Check,
  ArrowRight,
  X,
} from 'lucide-react'

export const KnowledgeHub: React.FC = () => {
  const [posts, setPosts] = useState<KnowledgePost[]>(BASELINE_KNOWLEDGE_POSTS)
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [activePost, setActivePost] = useState<KnowledgePost | null>(null)
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null)
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const unsub = subscribeKnowledgePosts((list) => {
      if (list && list.length > 0) {
        setPosts(list)
      }
    })
    return () => unsub()
  }, [])

  const categories = [
    'All',
    'Modern Web',
    'Spatial & 3D',
    'Systems Architecture',
    'Performance Engineering',
  ]

  const filteredPosts = posts.filter((post) => {
    const matchesCat =
      selectedCategory === 'All' ||
      post.category?.toLowerCase() === selectedCategory.toLowerCase()
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCat && matchesSearch
  })

  const handleLike = async (e: React.MouseEvent, post: KnowledgePost) => {
    e.stopPropagation()
    if (likedPosts[post.id]) return

    sound.playClick()
    setLikedPosts((prev) => ({ ...prev, [post.id]: true }))
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, likes: (p.likes || 0) + 1 } : p))
    )
    await likeKnowledgePost(post.id)
  }

  const handleCopyCode = (code: string, idx: number) => {
    sound.playClick()
    navigator.clipboard.writeText(code)
    sound.playSuccess()
    setCopiedCodeIndex(idx)
    setTimeout(() => setCopiedCodeIndex(null), 2500)
  }

  return (
    <section id="knowledge-hub" className="relative scroll-mt-24 sm:scroll-mt-28 lg:scroll-mt-32 py-6 sm:py-8 lg:py-10 px-4 sm:px-8 max-w-7xl mx-auto z-10">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-violet-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 font-mono text-xs">
          <BookOpen className="w-3.5 h-3.5 text-violet-400" />
          <span>INNOVATION 04 • ENGINEERING JOURNAL & PATTERNS</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Knowledge Hub
        </h2>
        <p className="text-slate-400 text-sm font-sans leading-relaxed">
          Architectural breakdowns, WebGL optimization guides, and distributed real-time systems journal authored by Afiq.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat
            return (
              <button
                key={cat}
                onClick={() => {
                  sound.playClick()
                  setSelectedCategory(cat)
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40 font-bold shadow-lg shadow-violet-500/10'
                    : 'bg-white/5 text-slate-400 border border-white/10 hover:text-white'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search notes or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs font-mono focus:outline-none focus:border-violet-400"
          />
        </div>
      </div>

      {/* Posts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPosts.map((post) => (
          <article
            key={post.id}
            onClick={() => {
              sound.playClick()
              setActivePost(post)
            }}
            className="rounded-2xl glass-panel border border-white/10 bg-[#060913]/70 hover:border-violet-500/40 p-6 flex flex-col justify-between space-y-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10 cursor-pointer group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 font-bold">
                  {post.category}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-3 h-3" />
                  {post.readTimeMinutes} min read
                </span>
              </div>

              <h3 className="text-lg font-bold text-white group-hover:text-violet-300 transition-colors tracking-tight">
                {post.title}
              </h3>

              <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                {post.summary}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/5">
              <div className="flex flex-wrap gap-1.5">
                {post.tags?.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5"
                  >
                    #{t}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={(e) => handleLike(e, post)}
                  className={`flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg transition ${
                    likedPosts[post.id]
                      ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20'
                      : 'text-slate-400 hover:text-rose-300 hover:bg-white/5'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${likedPosts[post.id] ? 'fill-rose-400' : ''}`} />
                  <span>{post.likes || 0}</span>
                </button>

                <div className="flex items-center gap-1 text-xs font-mono text-violet-400 group-hover:translate-x-1 transition-transform">
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Reader Modal */}
      {activePost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#080d1a] border border-violet-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[88vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-violet-500/15 text-violet-300 border border-violet-500/30">
                  {activePost.category}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  • {activePost.readTimeMinutes} min read • {activePost.date}
                </span>
              </div>
              <button
                onClick={() => setActivePost(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                {activePost.title}
              </h2>

              <p className="text-sm text-cyan-300 font-mono italic leading-relaxed border-l-2 border-cyan-400 pl-3">
                {activePost.summary}
              </p>

              <div className="prose prose-invert prose-sm text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                {activePost.content}
              </div>

              {/* Code Snippets if present */}
              {activePost.codeSnippets && activePost.codeSnippets.length > 0 && (
                <div className="space-y-3 pt-2">
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-violet-400" />
                    <span>Engine Code Implementation</span>
                  </span>

                  {activePost.codeSnippets.map((snippet, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-black/80 border border-white/10 overflow-hidden"
                    >
                      <div className="px-4 py-2 bg-white/5 border-b border-white/10 flex items-center justify-between">
                        <span className="text-[11px] font-mono text-slate-300">{snippet.title}</span>
                        <button
                          onClick={() => handleCopyCode(snippet.code, idx)}
                          className="flex items-center gap-1 text-[10px] font-mono text-cyan-400 hover:text-cyan-300"
                        >
                          {copiedCodeIndex === idx ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-300">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Snippet</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-4 text-[11px] font-mono text-cyan-300 overflow-x-auto leading-relaxed">
                        {snippet.code}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-1.5">
                {activePost.tags?.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5"
                  >
                    #{t}
                  </span>
                ))}
              </div>

              <button
                onClick={() => setActivePost(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs"
              >
                Close Note
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
