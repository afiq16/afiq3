import React, { useState } from 'react'
import type { CreativeWork } from '../types'
import { LightboxModal } from './LightboxModal'
import { sound } from '../utils/sound'
import { Palette, Sparkles, Eye } from 'lucide-react'

interface CreativeGalleryProps {
  artworks?: CreativeWork[]
}

export const CreativeGallery: React.FC<CreativeGalleryProps> = ({
  artworks = [],
}) => {
  if (!artworks || artworks.length === 0) {
    return null
  }

  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [activeLightboxWork, setActiveLightboxWork] = useState<CreativeWork | null>(null)

  const uniqueCategories = Array.from(new Set(artworks.map((w) => w.category)))
  const categories = ['All', ...uniqueCategories]

  const filteredWorks =
    selectedCategory === 'All'
      ? artworks
      : artworks.filter((w) => w.category === selectedCategory)

  const handleCategoryClick = (cat: string) => {
    sound.playClick()
    setSelectedCategory(cat)
  }

  const handleWorkClick = (work: CreativeWork) => {
    sound.playClick()
    setActiveLightboxWork(work)
  }

  return (
    <section
      id="creative"
      aria-label="Creative Works and Poster Gallery"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col"
    >
      {/* Lightbox Modal */}
      <LightboxModal
        work={activeLightboxWork}
        works={filteredWorks}
        onClose={() => setActiveLightboxWork(null)}
        onSelectWork={(w) => setActiveLightboxWork(w)}
      />

      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 font-mono text-xs uppercase tracking-widest mb-3">
          <Palette className="w-3.5 h-3.5 text-violet-400" />
          <span>Visual Portfolio &amp; Poster Gallery</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
          CREATIVE <span className="gradient-text-cyber">WORKS &amp; POSTERS</span>
        </h2>
        <p className="max-w-2xl text-slate-400 text-sm sm:text-base font-light">
          A showcase of visual identities, typography posters, minimalist brand logos, and digital designs by AFIQ.
        </p>
        <div className="w-20 h-1 bg-gradient-to-r from-violet-500 via-pink-500 to-transparent rounded-full mt-4" />
      </div>

      {/* Category Filter Pills */}
      {categories.length > 2 && (
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6 flex-wrap">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat
            const count =
              cat === 'All'
                ? artworks.length
                : artworks.filter((w) => w.category === cat).length

            return (
              <button
                key={cat}
                onClick={() => handleCategoryClick(cat)}
                onMouseEnter={() => sound.playHover()}
                className={`px-4 sm:px-5 py-2 rounded-xl font-mono text-xs tracking-wider transition-all duration-300 cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-pink-600 text-white shadow-[0_0_20px_rgba(217,70,239,0.35)] font-semibold border border-transparent'
                    : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/10'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {filteredWorks.map((work) => {
          const isPoster = work.category === 'Posters'
          return (
            <div
              key={work.id}
              onClick={() => handleWorkClick(work)}
              onMouseEnter={() => sound.playHover()}
              className={`group relative rounded-2xl glass-panel border border-white/10 overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-2 hover:border-cyan-400/50 hover:shadow-[0_15px_35px_rgba(0,240,255,0.15)] flex flex-col justify-between ${
                isPoster ? 'sm:row-span-2' : ''
              }`}
            >
              {/* Artwork Media Area */}
              <div
                className={`relative w-full overflow-hidden bg-black/40 flex items-center justify-center p-3 ${
                  isPoster ? 'min-h-[380px]' : 'min-h-[220px]'
                }`}
              >
                <img
                  src={work.image}
                  alt={work.title}
                  className="w-full h-full object-contain rounded-xl transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />

                {/* Hover Quick-View Glass Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 backdrop-blur-xs">
                  <div className="px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400 text-cyan-200 text-xs font-mono font-semibold flex items-center gap-2 shadow-[0_0_15px_rgba(0,240,255,0.4)]">
                    <Eye className="w-4 h-4 text-cyan-300" />
                    <span>View Fullscreen</span>
                  </div>
                </div>

                {/* Category Badge */}
                <div className="absolute top-4 left-4 z-10">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-black/70 backdrop-blur-md border border-white/15 text-slate-300">
                    {work.category}
                  </span>
                </div>
              </div>

              {/* Card Meta & Caption */}
              <div className="p-5 border-t border-white/10 bg-white/[0.02]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-mono text-cyan-400">
                    {work.clientOrContext}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {work.year}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {work.title}
                </h3>
                <p className="text-xs text-slate-400 font-light mt-1 line-clamp-2 leading-relaxed">
                  {work.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {work.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Note on Genuine Visual Works */}
      <div className="mt-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl glass-panel border border-white/10 text-xs font-mono text-slate-400">
          <Sparkles className="w-4 h-4 text-violet-400" />
          <span>All visual media, creative assets, and posters shown are genuine digital creations.</span>
        </div>
      </div>
    </section>
  )
}
