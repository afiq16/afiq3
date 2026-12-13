import React, { useState } from 'react'
import type { CreativeWork } from '../../types'
import {
  createCreativeWork,
  updateCreativeWork,
  deleteCreativeWork,
} from '../../services/dbService'
import { ImageUploadWidget } from './ImageUploadWidget'
import { sound } from '../../utils/sound'
import {
  Palette,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  Save,
  X,
} from 'lucide-react'

interface AdminCreativeWorksProps {
  works: CreativeWork[]
  onRefresh: () => void
}

const CATEGORIES = [
  'Graphic Designs',
  'Posters',
  'Logos & Branding',
  'Social Media Designs',
  'Other Creative Works',
]

export const AdminCreativeWorks: React.FC<AdminCreativeWorksProps> = ({ works, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingWork, setEditingWork] = useState<CreativeWork | null>(null)
  const [saving, setSaving] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: '',
    category: 'Graphic Designs',
    description: '',
    clientOrContext: '',
    image: '',
    tagsString: '',
    year: '2026',
    aspectRatio: 'portrait' as 'square' | 'portrait' | 'landscape' | 'wide',
    featured: false,
    published: true,
    sortOrder: 0,
  })

  const resetForm = () => {
    setFormData({
      title: '',
      category: 'Graphic Designs',
      description: '',
      clientOrContext: '',
      image: '',
      tagsString: '',
      year: new Date().getFullYear().toString(),
      aspectRatio: 'portrait',
      featured: false,
      published: true,
      sortOrder: works.length,
    })
    setEditingWork(null)
  }

  const handleOpenCreate = () => {
    sound.playClick()
    resetForm()
    setIsModalOpen(true)
  }

  const handleOpenEdit = (work: CreativeWork) => {
    sound.playClick()
    setEditingWork(work)
    setFormData({
      title: work.title,
      category: work.category,
      description: work.description || '',
      clientOrContext: work.clientOrContext || '',
      image: work.image,
      tagsString: work.tags ? work.tags.join(', ') : '',
      year: work.year || '2026',
      aspectRatio: work.aspectRatio || 'portrait',
      featured: !!work.featured,
      published: work.published !== false,
      sortOrder: work.sortOrder ?? 0,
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

      const payload: Omit<CreativeWork, 'id'> = {
        title: formData.title.trim(),
        category: formData.category,
        description: formData.description.trim(),
        clientOrContext: formData.clientOrContext.trim(),
        image: formData.image || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
        tags: tags.length > 0 ? tags : ['Visual Design', 'Cyberpunk'],
        year: formData.year.trim() || '2026',
        aspectRatio: formData.aspectRatio,
        featured: formData.featured,
        published: formData.published,
        sortOrder: Number(formData.sortOrder) || 0,
      }

      if (editingWork) {
        await updateCreativeWork(editingWork.id, payload)
        setToastMessage(`Artwork "${payload.title}" updated.`)
      } else {
        await createCreativeWork(payload)
        setToastMessage(`Artwork "${payload.title}" added to gallery.`)
      }

      sound.playSuccess()
      setIsModalOpen(false)
      resetForm()
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error saving creative work: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublish = async (work: CreativeWork) => {
    sound.playClick()
    try {
      await updateCreativeWork(work.id, { published: !work.published })
      onRefresh()
    } catch (err: any) {
      alert(`Error updating artwork: ${err.message}`)
    }
  }

  const handleDelete = async (id: string) => {
    sound.playClick()
    try {
      await deleteCreativeWork(id)
      setDeleteConfirmId(null)
      sound.playSuccess()
      setToastMessage('Artwork deleted.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting artwork: ${err.message}`)
    }
  }

  const handleDeleteAll = async () => {
    sound.playClick()
    try {
      setSaving(true)
      for (const work of works) {
        if (work.id) {
          await deleteCreativeWork(work.id)
        }
      }
      setConfirmDeleteAll(false)
      sound.playSuccess()
      setToastMessage('All creative works deleted from database.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting all creative works: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const filteredWorks = works.filter((w) => {
    if (categoryFilter === 'all') return true
    return w.category === categoryFilter
  })

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Palette className="w-5 h-5 text-pink-400" />
            <h2 className="text-xl font-bold text-white">Creative Works & Poster Gallery</h2>
          </div>
          <p className="text-xs text-slate-400">
            Manage graphic designs, posters, typography, brand concepts, and digital art with aspect ratio controls.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {works.length > 0 && (
            confirmDeleteAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDeleteAll}
                  disabled={saving}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold cursor-pointer transition-all"
                >
                  Confirm Delete All ({works.length})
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
                title="Delete all creative works from database"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Works</span>
              </button>
            )
          )}

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-pink-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Artwork</span>
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 overflow-x-auto max-w-full">
          <button
            onClick={() => {
              sound.playClick()
              setCategoryFilter('all')
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-colors cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-pink-500/20 text-pink-300 font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Works
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                sound.playClick()
                setCategoryFilter(cat)
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-pink-500/20 text-pink-300 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-slate-400">
          Total: <strong className="text-white">{works.length}</strong> ({works.filter((w) => w.published).length} Published)
        </span>
      </div>

      {/* Gallery Grid */}
      {filteredWorks.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#080d1a]/50 border border-dashed border-white/10 space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 flex items-center justify-center text-slate-500">
            <Palette className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No Artworks In Gallery</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Upload your posters, branding identity, or social media designs. The Creative section on the live site activates dynamically.
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/40 text-pink-300 font-mono text-xs font-semibold cursor-pointer"
          >
            + Add First Artwork
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredWorks.map((work) => (
            <div
              key={work.id}
              className={`rounded-2xl bg-[#080d1a]/80 border transition-all flex flex-col justify-between overflow-hidden group ${
                work.published ? 'border-white/10 hover:border-pink-500/40' : 'border-white/5 opacity-60'
              }`}
            >
              <div className="relative aspect-[4/5] bg-black/60 overflow-hidden">
                <img
                  src={work.image}
                  alt={work.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a] via-transparent to-transparent" />

                <div className="absolute top-2.5 left-2.5 flex items-center gap-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-black/70 backdrop-blur-md text-pink-300 border border-pink-500/30">
                    {work.category}
                  </span>
                </div>

                <div className="absolute top-2.5 right-2.5">
                  <button
                    onClick={() => handleTogglePublish(work)}
                    className={`p-1.5 rounded-lg backdrop-blur-md transition-colors cursor-pointer ${
                      work.published ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-400'
                    }`}
                    title={work.published ? 'Visible' : 'Hidden'}
                  >
                    {work.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <h4 className="text-sm font-bold text-white truncate">{work.title}</h4>
                  {work.clientOrContext && (
                    <p className="text-[11px] font-mono text-slate-400 truncate">{work.clientOrContext}</p>
                  )}
                </div>
              </div>

              <div className="p-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500 uppercase">{work.aspectRatio}</span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(work)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="Edit Artwork"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {deleteConfirmId === work.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(work.id)}
                        className="px-2 py-0.5 rounded bg-rose-600 text-white font-mono text-[10px] cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-2 py-0.5 rounded bg-white/10 text-slate-300 font-mono text-[10px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirmId(work.id)}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                      title="Delete Artwork"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#080d1a] border border-pink-500/30 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-pink-400" />
                <h3 className="text-lg font-bold text-white">
                  {editingWork ? 'Edit Artwork' : 'Add Creative Artwork'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Artwork Title <span className="text-pink-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Cyber Symphony Poster"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-pink-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Category <span className="text-pink-400">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-pink-400 focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Client / Context / Concept
                </label>
                <input
                  type="text"
                  placeholder="e.g. Conceptual Cyberpunk Visual Series"
                  value={formData.clientOrContext}
                  onChange={(e) => setFormData({ ...formData, clientOrContext: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-pink-400 focus:outline-none"
                />
              </div>

              <div>
                <ImageUploadWidget
                  label="Artwork Image"
                  aspectRatioHint="Poster Portrait or Landscape"
                  value={formData.image}
                  onChange={(url) => setFormData({ ...formData, image: url })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Aspect Ratio
                  </label>
                  <select
                    value={formData.aspectRatio}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        aspectRatio: e.target.value as any,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-pink-400 focus:outline-none"
                  >
                    <option value="portrait">Portrait (4:5 / Poster)</option>
                    <option value="square">Square (1:1 / Cover)</option>
                    <option value="landscape">Landscape (16:9)</option>
                    <option value="wide">Ultra Wide (21:9 / Banner)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Creation Year
                  </label>
                  <input
                    type="text"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-pink-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Posters, Typography, Cyberpunk, 3D"
                  value={formData.tagsString}
                  onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-pink-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="w-4 h-4 text-pink-400 rounded focus:ring-0"
                  />
                  <span className="text-xs font-mono text-slate-300">Published to public gallery</span>
                </label>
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
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : editingWork ? 'Update Artwork' : 'Add Artwork'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
