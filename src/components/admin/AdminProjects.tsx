import React, { useState } from 'react'
import type { Project } from '../../types'
import { createProject, updateProject, deleteProject } from '../../services/dbService'
import { ImageUploadWidget } from './ImageUploadWidget'
import { sound } from '../../utils/sound'
import {
  FolderGit2,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Star,
  ExternalLink,
  Code,
  X,
  Save,
  CheckCircle2,
} from 'lucide-react'

interface AdminProjectsProps {
  projects: Project[]
  onRefresh: () => void
}

export const AdminProjects: React.FC<AdminProjectsProps> = ({ projects, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [saving, setSaving] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    longDescription: '',
    category: 'Full Stack',
    image: '',
    tagsString: '',
    metricsString: '',
    liveUrl: '',
    githubUrl: '',
    featured: false,
    published: true,
    scheduledPublishAt: '',
    sortOrder: 0,
  })

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      description: '',
      longDescription: '',
      category: 'Full Stack',
      image: '',
      tagsString: '',
      metricsString: '',
      liveUrl: '',
      githubUrl: '',
      featured: false,
      published: true,
      scheduledPublishAt: '',
      sortOrder: projects.length,
    })
    setEditingProject(null)
  }

  const handleOpenCreate = () => {
    sound.playClick()
    resetForm()
    setIsModalOpen(true)
  }

  const handleOpenEdit = (project: Project) => {
    sound.playClick()
    setEditingProject(project)
    setFormData({
      title: project.title,
      subtitle: project.subtitle || '',
      description: project.description,
      longDescription: project.longDescription || '',
      category: project.category,
      image: project.image,
      tagsString: project.tags ? project.tags.join(', ') : '',
      metricsString: project.metrics ? project.metrics.join(', ') : '',
      liveUrl: project.liveUrl || '',
      githubUrl: project.githubUrl || '',
      featured: !!project.featured,
      published: project.published !== false,
      scheduledPublishAt: project.scheduledPublishAt || '',
      sortOrder: project.sortOrder ?? 0,
    })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    sound.playClick()

    try {
      const tags = formData.tagsString
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)

      const metrics = formData.metricsString
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean)

      const payload: Omit<Project, 'id'> = {
        title: formData.title.trim(),
        subtitle: formData.subtitle.trim(),
        description: formData.description.trim(),
        longDescription: formData.longDescription.trim(),
        category: formData.category,
        image: formData.image || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
        tags: tags.length > 0 ? tags : ['Python', 'Web Dev'],
        metrics: metrics.length > 0 ? metrics : undefined,
        liveUrl: formData.liveUrl.trim(),
        githubUrl: formData.githubUrl.trim(),
        featured: formData.featured,
        published: formData.published,
        scheduledPublishAt: formData.scheduledPublishAt.trim() || undefined,
        sortOrder: Number(formData.sortOrder) || 0,
      }

      if (editingProject) {
        await updateProject(editingProject.id, payload)
        setToastMessage(`Project "${payload.title}" updated successfully.`)
      } else {
        await createProject(payload)
        setToastMessage(`Project "${payload.title}" created successfully.`)
      }

      sound.playSuccess()
      setIsModalOpen(false)
      resetForm()
      onRefresh()
      setTimeout(() => setToastMessage(null), 4000)
    } catch (err: any) {
      alert(`Error saving project: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublish = async (project: Project) => {
    sound.playClick()
    try {
      await updateProject(project.id, { published: !project.published })
      onRefresh()
    } catch (err: any) {
      alert(`Error toggling status: ${err.message}`)
    }
  }

  const handleToggleFeatured = async (project: Project) => {
    sound.playClick()
    try {
      await updateProject(project.id, { featured: !project.featured })
      onRefresh()
    } catch (err: any) {
      alert(`Error toggling featured status: ${err.message}`)
    }
  }

  const handleDelete = async (id: string) => {
    sound.playClick()
    try {
      await deleteProject(id)
      setDeleteConfirmId(null)
      sound.playSuccess()
      setToastMessage('Project deleted from Firestore.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 4000)
    } catch (err: any) {
      alert(`Error deleting project: ${err.message}`)
    }
  }

  const handleDeleteAll = async () => {
    sound.playClick()
    try {
      setSaving(true)
      for (const project of projects) {
        if (project.id) {
          await deleteProject(project.id)
        }
      }
      setConfirmDeleteAll(false)
      sound.playSuccess()
      setToastMessage('All projects deleted from database.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 4000)
    } catch (err: any) {
      alert(`Error deleting all projects: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const filteredProjects = projects.filter((p) => {
    if (categoryFilter === 'all') return true
    return p.category.toLowerCase().includes(categoryFilter.toLowerCase())
  })

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FolderGit2 className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Project Showcase Manager</h2>
          </div>
          <p className="text-xs text-slate-400">
            Publish real Web, 3D, and Full Stack projects. Only published projects appear on the live website.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {projects.length > 0 && (
            confirmDeleteAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDeleteAll}
                  disabled={saving}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold cursor-pointer transition-all"
                >
                  Confirm Delete All ({projects.length})
                </button>
                <button
                  onClick={() => setConfirmDeleteAll(false)}
                  className="px-3 py-2 rounded-xl bg-white/10 text-slate-300 font-mono text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  sound.playClick()
                  setConfirmDeleteAll(true)
                }}
                className="px-3 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-mono text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Delete all projects from database"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Projects</span>
              </button>
            )
          )}

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Project</span>
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Category Tabs & Quick Stats */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 p-1 rounded-xl bg-black/40 border border-white/10">
          {['all', 'Web & 3D', 'Full Stack', 'Creative Tech'].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                sound.playClick()
                setCategoryFilter(cat)
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-slate-400">
          Total: <strong className="text-white">{projects.length}</strong> ({projects.filter((p) => p.published).length} Published)
        </span>
      </div>

      {/* Projects List / Empty State */}
      {filteredProjects.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#080d1a]/50 border border-dashed border-white/10 space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 flex items-center justify-center text-slate-500">
            <FolderGit2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No Projects In Database</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            The project gallery starts clean with zero sample placeholders. When you create your first project, the Projects section on the public site will activate automatically!
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-semibold cursor-pointer"
          >
            + Create First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className={`rounded-2xl bg-[#080d1a]/80 border transition-all flex flex-col justify-between overflow-hidden ${
                project.published ? 'border-white/10 hover:border-cyan-500/40' : 'border-white/5 opacity-60'
              }`}
            >
              {/* Thumbnail Header */}
              <div className="relative h-44 w-full bg-black/60 overflow-hidden group">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a] via-transparent to-transparent" />

                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-black/70 backdrop-blur-md text-cyan-300 border border-cyan-500/30">
                    {project.category}
                  </span>
                  {project.featured && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-500/20 backdrop-blur-md text-amber-300 border border-amber-500/40 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                      Featured
                    </span>
                  )}
                </div>

                <div className="absolute top-3 right-3 flex items-center gap-1">
                  <button
                    onClick={() => handleTogglePublish(project)}
                    className={`p-1.5 rounded-lg backdrop-blur-md transition-colors cursor-pointer ${
                      project.published
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-white/10 text-slate-400 border border-white/20'
                    }`}
                    title={project.published ? 'Published (Click to draft)' : 'Draft (Click to publish)'}
                  >
                    {project.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">{project.title}</h3>
                  {project.scheduledPublishAt && project.scheduledPublishAt > new Date().toISOString() && (
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 my-1 rounded bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono text-amber-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                      <span>Scheduled: {new Date(project.scheduledPublishAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                    </div>
                  )}
                  {project.subtitle && (
                    <p className="text-xs font-mono text-cyan-400/80 mb-1.5">{project.subtitle}</p>
                  )}
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1">
                    {project.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-mono text-slate-300 border border-white/5"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions & Links Bar */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-cyan-400 transition-colors"
                          title="Open Live Preview"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-cyan-400 transition-colors"
                          title="Open GitHub Repo"
                        >
                          <Code className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => handleToggleFeatured(project)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          project.featured
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-white/5 text-slate-500 hover:text-amber-300'
                        }`}
                        title="Toggle Featured Spotlight"
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(project)}
                        className="px-2.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>

                      {deleteConfirmId === project.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(project.id)}
                            className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-mono text-[10px] cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-slate-300 font-mono text-[10px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(project.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal Drawer */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#080d1a] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto shadow-2xl shadow-cyan-950/40">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-bold text-white">
                  {editingProject ? 'Edit Project Entry' : 'Create New Project'}
                </h3>
              </div>
              <button
                onClick={() => {
                  sound.playClick()
                  setIsModalOpen(false)
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Project Title <span className="text-cyan-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VisionMatrix Engine"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Category <span className="text-cyan-400">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="Web & 3D">Web & 3D</option>
                    <option value="Full Stack">Full Stack</option>
                    <option value="Creative Tech">Creative Tech</option>
                    <option value="Cloud & Systems">Cloud & Systems</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Subtitle / One-line Summary
                </label>
                <input
                  type="text"
                  placeholder="e.g. Interactive 3D spatial web showcase"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Short Description <span className="text-cyan-400">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Concise overview of problem solved, architecture, and results..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-sans leading-relaxed focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Long / Extended Description (Optional Modal Detail)
                </label>
                <textarea
                  rows={3}
                  placeholder="In-depth technical breakdown, models trained, algorithms, benchmarks..."
                  value={formData.longDescription}
                  onChange={(e) => setFormData({ ...formData, longDescription: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-sans leading-relaxed focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <ImageUploadWidget
                  label="Project Thumbnail Image"
                  aspectRatioHint="16:9 Landscape"
                  value={formData.image}
                  onChange={(url) => setFormData({ ...formData, image: url })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Technologies / Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Python, React 19, Three.js, Firebase"
                    value={formData.tagsString}
                    onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Key Performance Metrics (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="99.4% Accuracy, 12ms Latency, 60 FPS"
                    value={formData.metricsString}
                    onChange={(e) => setFormData({ ...formData, metricsString: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Live Demo URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://yourproject.demo.com"
                    value={formData.liveUrl}
                    onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    GitHub Repository URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://github.com/afiq/..."
                    value={formData.githubUrl}
                    onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <label className="flex items-center gap-2 p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="w-4 h-4 text-cyan-400 rounded focus:ring-0"
                  />
                  <span className="text-xs font-mono text-slate-300">Published Live</span>
                </label>

                <label className="flex items-center gap-2 p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 text-amber-400 rounded focus:ring-0"
                  />
                  <span className="text-xs font-mono text-slate-300">Featured Spotlight</span>
                </label>

                <div>
                  <input
                    type="number"
                    placeholder="Sort Order (0, 1, 2...)"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Scheduled Publishing Datetime */}
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Scheduled Publishing (Optional — Future Release)
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduledPublishAt}
                  onChange={(e) => setFormData({ ...formData, scheduledPublishAt: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                />
                <p className="text-[10px] font-mono text-slate-500 mt-1">
                  Leave empty to publish immediately. If a future date/time is set, visitors will only see it after that time passes.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : editingProject ? 'Update Project' : 'Create Project'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
