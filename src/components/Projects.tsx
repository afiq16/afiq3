import React, { useState, useEffect } from 'react'
import type { Project } from '../types'
import { ProjectModal } from './ProjectModal'
import { sound } from '../utils/sound'
import { GithubIcon } from './SocialIcons'
import {
  FolderGit2,
  ExternalLink,
  Maximize2,
  Sparkles,
  Search,
  X,
  Heart,
  Bookmark,
  Share2,
  ArrowUpDown,
  Check,
} from 'lucide-react'
import { likeProject } from '../services/dbService'

interface ProjectsProps {
  projects?: Project[]
  onOpenCaseStudy?: (project: Project) => void
}

export const Projects: React.FC<ProjectsProps> = ({ projects = [], onOpenCaseStudy }) => {
  if (!projects || projects.length === 0) {
    return null
  }

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string>('All')
  const [sortBy, setSortBy] = useState<'default' | 'likes' | 'featured'>('default')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Local interaction state
  const [likedProjects, setLikedProjects] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('afiq_liked_projects') || '[]')
    } catch {
      return []
    }
  })

  const [bookmarkedProjects, setBookmarkedProjects] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('afiq_bookmarked_projects') || '[]')
    } catch {
      return []
    }
  })

  // Optimistic likes counts mapped by project id
  const [projectLikesMap, setProjectLikesMap] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {}
    projects.forEach((p) => {
      map[p.id] = p.likes || 0
    })
    return map
  })

  useEffect(() => {
    const map: Record<string, number> = {}
    projects.forEach((p) => {
      map[p.id] = p.likes || 0
    })
    setProjectLikesMap(map)
  }, [projects])

  // Listen for external bookmark or preference changes
  useEffect(() => {
    const handleBookmarkChange = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('afiq_bookmarked_projects') || '[]')
        setBookmarkedProjects(saved)
      } catch {
        setBookmarkedProjects([])
      }
    }

    window.addEventListener('afiq_bookmark_changed', handleBookmarkChange)
    return () => window.removeEventListener('afiq_bookmark_changed', handleBookmarkChange)
  }, [])

  const uniqueCategories = Array.from(new Set(projects.map((p) => p.category)))
  const categories = ['All', ...uniqueCategories]

  const handleCategorySelect = (cat: string) => {
    sound.playClick()
    setActiveCategory(cat)
  }

  const openProjectModal = (proj: Project) => {
    sound.playClick()
    setSelectedProject(proj)
  }

  // Handle Like
  const handleLikeProject = async (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation()
    if (likedProjects.includes(projectId)) return

    sound.playClick()
    const nextLiked = [...likedProjects, projectId]
    setLikedProjects(nextLiked)
    localStorage.setItem('afiq_liked_projects', JSON.stringify(nextLiked))

    setProjectLikesMap((prev) => ({
      ...prev,
      [projectId]: (prev[projectId] || 0) + 1,
    }))

    try {
      await likeProject(projectId)
    } catch (err) {
      console.warn('Like sync notice:', err)
    }
  }

  // Handle Bookmark
  const handleToggleBookmark = (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation()
    sound.playClick()
    let nextSaved: string[]
    if (bookmarkedProjects.includes(projectId)) {
      nextSaved = bookmarkedProjects.filter((id) => id !== projectId)
    } else {
      nextSaved = [...bookmarkedProjects, projectId]
    }
    setBookmarkedProjects(nextSaved)
    localStorage.setItem('afiq_bookmarked_projects', JSON.stringify(nextSaved))
    window.dispatchEvent(new CustomEvent('afiq_bookmark_changed'))
  }

  // Handle Share / Copy Link
  const handleShareProject = async (e: React.MouseEvent, project: Project) => {
    e.stopPropagation()
    sound.playClick()
    const url = project.liveUrl || `${window.location.origin}/#projects`
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url)
        showToast('Link copied to clipboard!')
      }
    } catch (err) {
      console.warn('Share copy error:', err)
    }
  }

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 2500)
  }

  // Filter & Search Logic
  const filteredProjects = projects.filter((p) => {
    // 1. Category / Saved filter
    if (activeCategory === 'Bookmarked') {
      if (!bookmarkedProjects.includes(p.id)) return false
    } else if (activeCategory !== 'All' && p.category !== activeCategory) {
      return false
    }

    // 2. Search query filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase()
      const matchTitle = p.title.toLowerCase().includes(q)
      const matchSubtitle = p.subtitle?.toLowerCase().includes(q)
      const matchDesc = p.description.toLowerCase().includes(q)
      const matchTags = p.tags.some((tag) => tag.toLowerCase().includes(q))
      return matchTitle || matchSubtitle || matchDesc || matchTags
    }

    return true
  })

  // Sort logic
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    if (sortBy === 'likes') {
      const likesA = projectLikesMap[a.id] || 0
      const likesB = projectLikesMap[b.id] || 0
      return likesB - likesA
    }
    if (sortBy === 'featured') {
      if (a.featured && !b.featured) return -1
      if (!a.featured && b.featured) return 1
      return (a.sortOrder || 0) - (b.sortOrder || 0)
    }
    return (a.sortOrder || 0) - (b.sortOrder || 0)
  })

  return (
    <section
      id="projects"
      aria-label="Projects Section"
      className="relative scroll-mt-24 sm:scroll-mt-28 py-20 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col"
    >
      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 font-mono text-xs uppercase tracking-widest mb-3">
          <FolderGit2 className="w-3.5 h-3.5 text-violet-400" />
          <span>Selected Creations</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
          FEATURED <span className="gradient-text-cyber">PROJECTS</span>
        </h2>
        <p className="max-w-xl text-slate-400 text-sm sm:text-base font-light">
          A curated portfolio of creative web experiences, interactive 3D spatial applications, and full-stack ecosystems.
        </p>
        <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-transparent rounded-full mt-4" />
      </div>

      {/* Search, Filter & Sort Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-5">
        {/* Live Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by keyword, tech, title..."
            className="w-full pl-10 pr-10 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-400 text-xs font-mono focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 justify-end">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-mono text-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-white font-mono text-xs focus:outline-none cursor-pointer"
            >
              <option value="default" className="bg-[#09061c] text-white">Default</option>
              <option value="likes" className="bg-[#09061c] text-white">Most Appreciated</option>
              <option value="featured" className="bg-[#09061c] text-white">Featured First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Tabs & Bookmarks Filter */}
      <div className="flex items-center justify-center gap-2 sm:gap-2.5 mb-6 flex-wrap">
        {categories.map((cat) => {
          const isActive = activeCategory === cat
          return (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              onMouseEnter={() => sound.playHover()}
              className={`px-4 sm:px-5 py-2 rounded-xl font-mono text-xs tracking-wider transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-[0_0_20px_rgba(0,240,255,0.3)] font-semibold border border-transparent'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/10'
              }`}
            >
              {cat}
            </button>
          )
        })}

        {/* Bookmarked Filter Pill */}
        <button
          onClick={() => handleCategorySelect('Bookmarked')}
          onMouseEnter={() => sound.playHover()}
          className={`px-4 sm:px-5 py-2 rounded-xl font-mono text-xs tracking-wider transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
            activeCategory === 'Bookmarked'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-[0_0_20px_rgba(245,158,11,0.35)] font-semibold border border-transparent'
              : 'bg-white/[0.04] text-slate-400 hover:text-amber-300 hover:bg-white/[0.08] border border-white/10'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${activeCategory === 'Bookmarked' ? 'fill-white' : ''}`} />
          <span>Saved</span>
          {bookmarkedProjects.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] font-bold">
              {bookmarkedProjects.length}
            </span>
          )}
        </button>
      </div>

      {/* Empty Search/Filter State */}
      {sortedProjects.length === 0 && (
        <div className="p-12 text-center rounded-3xl bg-white/[0.02] border border-white/10 my-8">
          <p className="font-syne text-lg text-white/80 font-bold mb-2">No Matching Projects Found</p>
          <p className="text-xs text-white/40 max-w-sm mx-auto mb-4">
            Try adjusting your search keywords or clearing active category filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('')
              setActiveCategory('All')
            }}
            className="px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono hover:bg-cyan-500/20 transition-all"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {sortedProjects.map((project) => {
          const isLiked = likedProjects.includes(project.id)
          const isBookmarked = bookmarkedProjects.includes(project.id)
          const likesCount = projectLikesMap[project.id] ?? project.likes ?? 0

          return (
            <div
              key={project.id}
              onMouseEnter={() => sound.playHover()}
              className="group relative rounded-3xl glass-panel border border-white/10 hover:border-cyan-400/50 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-xl hover:shadow-[0_0_30px_rgba(0,240,255,0.18)] transform hover:-translate-y-1.5"
            >
              {/* Thumbnail Header */}
              <div className="relative h-52 w-full overflow-hidden bg-[#06081c]">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 brightness-90 group-hover:brightness-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a19] via-transparent to-transparent opacity-90" />

                {/* Top Badges */}
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-mono text-cyan-300 uppercase">
                    {project.category}
                  </span>
                  {project.featured && (
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-400/40 text-[10px] font-mono text-amber-300 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" /> Featured
                    </span>
                  )}
                </div>

                {/* Top Right Action Tools */}
                <div className="absolute top-4 right-4 flex items-center gap-1.5">
                  {/* Bookmark Button */}
                  <button
                    onClick={(e) => handleToggleBookmark(e, project.id)}
                    title={isBookmarked ? 'Remove bookmark' : 'Bookmark project'}
                    className={`p-2 rounded-xl backdrop-blur-md border transition-all cursor-pointer ${
                      isBookmarked
                        ? 'bg-amber-500/30 border-amber-400/60 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                        : 'bg-black/60 border-white/15 text-slate-300 hover:text-amber-400'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-400' : ''}`} />
                  </button>

                  {/* Case Study Button */}
                  <button
                    onClick={() => {
                      sound.playClick()
                      onOpenCaseStudy?.(project)
                    }}
                    title="Deep Architectural Case Study"
                    className="px-2.5 py-1.5 rounded-xl bg-violet-950/80 backdrop-blur-md border border-violet-500/30 text-violet-300 hover:text-white hover:border-violet-400 text-[10px] font-mono font-bold flex items-center gap-1 transition duration-200 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-violet-400" />
                    <span>Case Study</span>
                  </button>

                  {/* Share Button */}
                  <button
                    onClick={(e) => handleShareProject(e, project)}
                    title="Share project"
                    className="p-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/15 text-slate-300 hover:text-cyan-300 hover:border-cyan-400/50 transition cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Inspect / Zoom Button */}
                  <button
                    onClick={() => openProjectModal(project)}
                    title="View Project Specifications"
                    className="p-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/15 text-slate-300 hover:text-cyan-300 hover:border-cyan-400/50 transition duration-200 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Project Information */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {project.title}
                    </h3>

                    {/* Like / Appreciate Pill */}
                    <button
                      onClick={(e) => handleLikeProject(e, project.id)}
                      title={isLiked ? 'You appreciated this' : 'Appreciate project'}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-mono transition-all cursor-pointer shrink-0 ${
                        isLiked
                          ? 'bg-red-500/20 border-red-500/40 text-red-300 shadow-[0_0_12px_rgba(239,68,68,0.25)]'
                          : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-red-400 hover:border-red-400/30'
                      }`}
                    >
                      <Heart className={`w-3 h-3 ${isLiked ? 'fill-red-400 text-red-400 animate-pulse' : ''}`} />
                      <span>{likesCount}</span>
                    </button>
                  </div>

                  <p className="font-mono text-xs text-cyan-400 mt-0.5 mb-2">
                    {project.subtitle}
                  </p>
                  <p className="text-xs text-slate-300 font-light leading-relaxed line-clamp-3 mb-4">
                    {project.description}
                  </p>
                </div>

                {/* Technologies Badges */}
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {project.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-[10px] font-mono text-slate-400"
                      >
                        {tag}
                      </span>
                    ))}
                    {project.tags.length > 4 && (
                      <span className="px-2 py-0.5 rounded-md bg-white/[0.02] text-[10px] font-mono text-slate-500">
                        +{project.tags.length - 4}
                      </span>
                    )}
                  </div>

                  {/* Card Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/5">
                    {/* Live Demo Button */}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sound.playClick()}
                        className="py-2.5 px-3 rounded-xl font-mono text-xs font-semibold text-white bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 hover:border-cyan-400 text-center flex items-center justify-center gap-1.5 transition-all duration-200"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Live Demo</span>
                      </a>
                    )}

                    {/* GitHub Button */}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sound.playClick()}
                        className="py-2.5 px-3 rounded-xl font-mono text-xs font-semibold text-slate-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 text-center flex items-center justify-center gap-1.5 transition-all duration-200"
                      >
                        <GithubIcon className="w-3.5 h-3.5 text-slate-400" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#09061c]/95 border border-cyan-400/50 shadow-[0_0_30px_rgba(0,240,255,0.3)] text-white text-xs font-mono flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modal Dialog */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onProjectLiked={(id) => {
          setLikedProjects((prev) => (prev.includes(id) ? prev : [...prev, id]))
          setProjectLikesMap((prev) => ({
            ...prev,
            [id]: (prev[id] || 0) + 1,
          }))
        }}
      />
    </section>
  )
}
