import React, { useState, useEffect } from 'react'
import { useBlogRouter } from '../router/BlogRouter'
import { useBlogTheme } from '../context/BlogThemeContext'
import { getPublishedArticles, getCategories } from '../services/blogService'
import type { BlogArticle, BlogCategory } from '../types/blogTypes'
import {
  Sparkles,
  Clock,
  Heart,
  ArrowRight,
  TrendingUp,
  BookOpen,
} from 'lucide-react'

export const BlogHome: React.FC = () => {
  const { navigate } = useBlogRouter()
  const { theme } = useBlogTheme()
  const [articles, setArticles] = useState<BlogArticle[]>([])
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      const [artData, catData] = await Promise.all([
        getPublishedArticles(),
        getCategories(),
      ])
      setArticles(artData)
      setCategories(catData)
      setLoading(false)
    }
    loadData()
  }, [])

  const isDark = theme === 'dark'

  const filteredArticles =
    selectedCategory === 'all'
      ? articles
      : articles.filter((a) => a.categoryId === selectedCategory || a.categoryName === selectedCategory)

  const featuredArticle = articles.find((a) => a.isFeatured) || articles[0]

  return (
    <div className="space-y-12 sm:space-y-16 pb-16">
      {/* Hero Announcement & Header */}
      <section className="text-center pt-8 sm:pt-12 max-w-4xl mx-auto px-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-4">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Architecture &bull; Spatial Web &bull; Engineering Notes</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] mb-4">
          Insights on High-Performance Systems &amp; Spatial Code.
        </h1>
        <p className="text-sm sm:text-base text-slate-400 font-light max-w-2xl mx-auto leading-relaxed">
          Deep-dives into WebGL shader mathematics, React 19 spatial architectures, real-time distributed state, and clean engineering practices.
        </p>
      </section>

      {/* Category Pills Navigation */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-mono tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === 'all'
                  ? isDark
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-900 text-white'
                  : isDark
                  ? 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-mono tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.id
                    ? isDark
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'bg-slate-900 text-white'
                    : isDark
                    ? 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Hero Featured Article Card */}
      {featuredArticle && selectedCategory === 'all' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            onClick={() => navigate(`/blog/article/${featuredArticle.slug}`)}
            className={`group rounded-3xl border overflow-hidden transition-all duration-300 cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-0 shadow-xl ${
              isDark
                ? 'bg-[#090d24]/90 border-white/10 hover:border-cyan-400/50 shadow-[0_15px_40px_rgba(0,0,0,0.6)]'
                : 'bg-white border-slate-200 hover:border-slate-300 shadow-md'
            }`}
          >
            {/* Cover Image or Gradient Graphic */}
            <div className="lg:col-span-7 relative h-64 sm:h-80 lg:h-full min-h-[280px] bg-gradient-to-tr from-[#050b2b] via-[#10184b] to-[#1c1240] overflow-hidden flex items-center justify-center">
              {featuredArticle.coverImage ? (
                <img
                  src={featuredArticle.coverImage}
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="p-8 text-center space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-300">
                    <BookOpen className="w-8 h-8" />
                  </div>
                  <span className="font-mono text-xs text-cyan-400 uppercase tracking-widest block">
                    Flagship Architectural Note
                  </span>
                </div>
              )}
              <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-slate-950/80 border border-cyan-400/30 backdrop-blur-md text-[11px] font-mono text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                <span>Featured Deep-Dive</span>
              </div>
            </div>

            {/* Article Content Preview */}
            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                  <span>{featuredArticle.categoryName}</span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-3 h-3" />
                    {featuredArticle.readingTimeMinutes} min read
                  </span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                  {featuredArticle.title}
                </h2>

                <p className="text-xs sm:text-sm text-slate-400 font-light leading-relaxed line-clamp-3">
                  {featuredArticle.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-300 font-bold text-xs">
                    {featuredArticle.author?.name?.charAt(0) || 'A'}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">{featuredArticle.author?.name || 'Afiq'}</p>
                    <p className="text-[10px] font-mono text-slate-400">{featuredArticle.publishedAt?.split('T')[0]}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-mono text-cyan-400 group-hover:translate-x-1 transition-transform">
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Latest Articles Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <h3 className="font-display text-lg sm:text-xl font-bold text-white tracking-wide">
              {selectedCategory === 'all' ? 'Latest Publications' : 'Filtered Publications'}
            </h3>
          </div>
          <button
            onClick={() => navigate('/blog/articles')}
            className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-500 font-mono text-xs">
            Loading articles from Firestore...
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-white/10 space-y-3">
            <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
            <h4 className="font-display text-base font-bold text-white">No Articles Found</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto font-light">
              Articles will appear here once published from the Admin CMS.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <div
                key={article.id}
                onClick={() => navigate(`/blog/article/${article.slug}`)}
                className={`group rounded-2xl border overflow-hidden transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  isDark
                    ? 'bg-[#080b1e]/90 border-white/10 hover:border-cyan-400/50 hover:shadow-[0_10px_30px_rgba(0,240,255,0.1)]'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-lg'
                }`}
              >
                <div>
                  {/* Card Cover */}
                  <div className="h-44 bg-gradient-to-tr from-[#070e30] via-[#0f1742] to-[#1a113a] relative overflow-hidden flex items-center justify-center">
                    {article.coverImage ? (
                      <img
                        src={article.coverImage}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <BookOpen className="w-10 h-10 text-cyan-400/40" />
                    )}
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-white/10 text-[10px] font-mono text-cyan-300">
                      {article.categoryName}
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-cyan-400" />
                        {article.readingTimeMinutes} min read
                      </span>
                      <span>&bull;</span>
                      <span>{article.publishedAt?.split('T')[0]}</span>
                    </div>

                    <h4 className="font-display text-base font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2">
                      {article.title}
                    </h4>

                    <p className="text-xs text-slate-400 font-light line-clamp-2 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="p-5 pt-0 flex items-center justify-between border-t border-white/5 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold flex items-center justify-center">
                      {article.author?.name?.charAt(0) || 'A'}
                    </div>
                    <span className="text-xs text-slate-300">{article.author?.name || 'Afiq'}</span>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-rose-400" />
                      {article.likesCount || 0}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Author Introduction Card */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div
          className={`p-6 sm:p-8 rounded-3xl border flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left ${
            isDark ? 'bg-[#070a20] border-white/10' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyan-500 to-violet-600 p-0.5 shrink-0 shadow-lg">
            <div className="w-full h-full rounded-2xl bg-[#090d24] flex items-center justify-center font-display font-extrabold text-2xl text-white">
              AF
            </div>
          </div>
          <div className="space-y-1.5 flex-1">
            <span className="font-mono text-[10px] text-cyan-400 uppercase tracking-widest font-semibold">
              Principal Author &bull; AFIQ
            </span>
            <h3 className="font-display text-xl font-bold text-white">
              Bridging Rigorous Code with Spatial Artistry.
            </h3>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              A passionate developer (Class 10, SSC 2027) engineering at the crossroads of modern web stacks, WebGL GPU shaders, and distributed systems.
            </p>
          </div>
          <button
            onClick={() => navigate('/blog/about')}
            className="px-4 py-2 rounded-xl text-xs font-mono bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 transition-colors shrink-0 cursor-pointer"
          >
            Read Editorial Bio &rarr;
          </button>
        </div>
      </section>
    </div>
  )
}
