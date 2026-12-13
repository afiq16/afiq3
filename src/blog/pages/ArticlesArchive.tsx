import React, { useState, useEffect } from 'react'
import { useBlogRouter } from '../router/BlogRouter'
import { getPublishedArticles, getCategories } from '../services/blogService'
import type { BlogArticle, BlogCategory } from '../types/blogTypes'
import { BookOpen, Clock, Search } from 'lucide-react'

export const ArticlesArchive: React.FC = () => {
  const { route, params, navigate } = useBlogRouter()
  const [articles, setArticles] = useState<BlogArticle[]>([])
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCat, setSelectedCat] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  const isCategoryView = route === '/blog/category/:slug'
  const isTagView = route === '/blog/tag/:slug'

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const [allArts, allCats] = await Promise.all([
        getPublishedArticles(params.slug ? (isCategoryView ? params.slug : undefined) : undefined, params.slug ? (isTagView ? params.slug : undefined) : undefined),
        getCategories(),
      ])
      setArticles(allArts)
      setCategories(allCats)
      setLoading(false)
    }
    load()
  }, [route, params.slug, isCategoryView, isTagView])

  const filtered = articles.filter((a) => {
    const matchSearch =
      !searchQuery.trim() ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchCategory =
      selectedCat === 'all' ||
      a.categoryId === selectedCat ||
      a.categoryName === selectedCat

    return matchSearch && matchCategory
  })

  let title = 'Engineering Archive'
  let subtitle = 'Complete catalog of all architectural journals, shader write-ups, and spatial code releases.'
  if (isCategoryView && params.slug) {
    title = `Category: ${params.slug.replace(/-/g, ' ').toUpperCase()}`
    subtitle = `Publications categorized under ${params.slug}.`
  } else if (isTagView && params.slug) {
    title = `Tag: #${params.slug}`
    subtitle = `All publications tagged with #${params.slug}.`
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <h1 className="font-display text-2xl sm:text-4xl font-black text-white tracking-tight">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 font-light">
          {subtitle}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border border-white/10 bg-white/[0.02]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search articles by title or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/30 border border-white/10 text-white placeholder-slate-500 text-xs font-mono focus:border-cyan-400 focus:outline-none"
          />
        </div>

        {/* Category Pills Filter */}
        {!isCategoryView && !isTagView && (
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={() => setSelectedCat('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap cursor-pointer ${
                selectedCat === 'all'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Topics
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCat(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap cursor-pointer ${
                  selectedCat === c.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="py-24 text-center text-slate-500 font-mono text-xs">
          Loading archive...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-16 text-center rounded-2xl border border-dashed border-white/10 space-y-3">
          <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
          <h4 className="font-display text-base font-bold text-white">No Matching Articles</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No published articles matched your search query. Try searching with different keywords.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((art) => (
            <div
              key={art.id}
              onClick={() => navigate(`/blog/article/${art.slug}`)}
              className="p-5 rounded-2xl border border-white/10 bg-[#080b20] hover:border-cyan-400/50 cursor-pointer space-y-3 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="text-cyan-400 font-semibold">{art.categoryName}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    {art.readingTimeMinutes}m
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-white hover:text-cyan-300 transition-colors line-clamp-2">
                  {art.title}
                </h3>
                <p className="text-xs text-slate-400 font-light line-clamp-3 leading-relaxed">
                  {art.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>{art.publishedAt?.split('T')[0]}</span>
                <span className="flex items-center gap-1 text-cyan-400">
                  Read Article &rarr;
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
