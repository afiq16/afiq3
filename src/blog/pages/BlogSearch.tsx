import React, { useState, useEffect } from 'react'
import { useBlogRouter } from '../router/BlogRouter'
import { getPublishedArticles, getTags } from '../services/blogService'
import type { BlogArticle, BlogTag } from '../types/blogTypes'
import { Search, BookOpen, Clock, Tag } from 'lucide-react'

export const BlogSearch: React.FC = () => {
  const { navigate } = useBlogRouter()
  const [query, setQuery] = useState('')
  const [articles, setArticles] = useState<BlogArticle[]>([])
  const [tags, setTags] = useState<BlogTag[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const [allArts, allTags] = await Promise.all([
        getPublishedArticles(),
        getTags(),
      ])
      setArticles(allArts)
      setTags(allTags)
      setLoading(false)
    }
    load()
  }, [])

  const results = query.trim()
    ? articles.filter(
        (a) =>
          a.title.toLowerCase().includes(query.toLowerCase()) ||
          a.excerpt.toLowerCase().includes(query.toLowerCase()) ||
          a.content.toLowerCase().includes(query.toLowerCase()) ||
          a.tags?.some((t) => t.toLowerCase().includes(query.toLowerCase()))
      )
    : []

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <div className="text-center space-y-3">
        <h1 className="font-display text-2xl sm:text-4xl font-black text-white">
          Search Engineering Journal
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 font-light">
          Search across articles, architectural write-ups, code snippets, and tags.
        </p>
      </div>

      {/* Large Search Input */}
      <div className="relative">
        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
        <input
          type="text"
          autoFocus
          placeholder="e.g. WebGL, GLSL, Shaders, React 19, Firestore, WebRTC..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-[#080b20] border border-white/10 text-white placeholder-slate-500 text-sm font-mono focus:border-cyan-400 focus:outline-none shadow-xl"
        />
      </div>

      {/* Popular Tags Pills */}
      {loading ? (
        <div className="text-center py-4 text-xs font-mono text-slate-500">Loading catalog...</div>
      ) : tags.length > 0 && !query && (
        <div className="space-y-2">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-cyan-400" />
            <span>Popular Topics:</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <button
                key={t.id}
                onClick={() => setQuery(t.name)}
                className="px-3 py-1 rounded-xl text-xs font-mono bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 cursor-pointer transition-colors"
              >
                #{t.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Results */}
      {query.trim() && (
        <div className="space-y-4 pt-4 border-t border-white/10">
          <p className="text-xs font-mono text-slate-400">
            Found {results.length} publication{results.length === 1 ? '' : 's'} matching "{query}"
          </p>

          {results.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-dashed border-white/10 space-y-2">
              <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400 font-mono">No matching publications found.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((art) => (
                <div
                  key={art.id}
                  onClick={() => navigate(`/blog/article/${art.slug}`)}
                  className="p-5 rounded-2xl border border-white/10 bg-[#080b20] hover:border-cyan-400/50 cursor-pointer space-y-2 transition-all"
                >
                  <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                    <span>{art.categoryName}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <Clock className="w-3 h-3" />
                      {art.readingTimeMinutes}m read
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-white hover:text-cyan-300 transition-colors">
                    {art.title}
                  </h3>
                  <p className="text-xs text-slate-400 font-light line-clamp-2">
                    {art.excerpt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
