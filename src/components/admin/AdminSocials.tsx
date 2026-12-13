import React, { useState } from 'react'
import type { SocialLinkItem } from '../../types'
import {
  createSocialLink,
  updateSocialLink,
  deleteSocialLink,
} from '../../services/dbService'
import { sound } from '../../utils/sound'
import {
  Share2,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  Save,
  X,
  Globe,
} from 'lucide-react'

interface AdminSocialsProps {
  socials: SocialLinkItem[]
  onRefresh: () => void
}

export const AdminSocials: React.FC<AdminSocialsProps> = ({ socials, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSocial, setEditingSocial] = useState<SocialLinkItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const [formData, setFormData] = useState<Omit<SocialLinkItem, 'id'>>({
    name: 'GitHub',
    url: 'https://github.com/',
    handle: '@afiq',
    color: '#00f0ff',
    published: true,
    sortOrder: 0,
  })

  const resetForm = () => {
    setFormData({
      name: 'GitHub',
      url: 'https://github.com/',
      handle: '@afiq',
      color: '#00f0ff',
      published: true,
      sortOrder: socials.length,
    })
    setEditingSocial(null)
  }

  const handleOpenCreate = () => {
    sound.playClick()
    resetForm()
    setIsModalOpen(true)
  }

  const handleOpenEdit = (item: SocialLinkItem) => {
    sound.playClick()
    setEditingSocial(item)
    setFormData({
      name: item.name,
      url: item.url,
      handle: item.handle || '',
      color: item.color || '#00f0ff',
      published: item.published !== false,
      sortOrder: item.sortOrder ?? 0,
    })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    sound.playClick()

    try {
      const payload: Omit<SocialLinkItem, 'id'> = {
        name: formData.name.trim(),
        url: formData.url.trim(),
        handle: formData.handle.trim(),
        color: formData.color.trim() || '#00f0ff',
        published: formData.published,
        sortOrder: Number(formData.sortOrder) || 0,
      }

      if (editingSocial) {
        await updateSocialLink(editingSocial.id, payload)
        setToastMessage(`Social link "${payload.name}" updated.`)
      } else {
        await createSocialLink(payload)
        setToastMessage(`Social link "${payload.name}" added.`)
      }

      sound.playSuccess()
      setIsModalOpen(false)
      resetForm()
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error saving social link: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublish = async (item: SocialLinkItem) => {
    sound.playClick()
    try {
      await updateSocialLink(item.id, { published: !item.published })
      onRefresh()
    } catch (err: any) {
      alert(`Error updating social link: ${err.message}`)
    }
  }

  const handleDelete = async (id: string) => {
    sound.playClick()
    try {
      await deleteSocialLink(id)
      setDeleteConfirmId(null)
      sound.playSuccess()
      setToastMessage('Social link removed.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting social link: ${err.message}`)
    }
  }

  const handleDeleteAll = async () => {
    sound.playClick()
    try {
      setSaving(true)
      for (const item of socials) {
        if (item.id) {
          await deleteSocialLink(item.id)
        }
      }
      setConfirmDeleteAll(false)
      sound.playSuccess()
      setToastMessage('All social links deleted from database.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting all social links: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Share2 className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Social Coordinates & Links</h2>
          </div>
          <p className="text-xs text-slate-400">
            Control links in your navigation bar, contact section, and cinematic outro footer.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {socials.length > 0 && (
            confirmDeleteAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDeleteAll}
                  disabled={saving}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold cursor-pointer transition-all"
                >
                  Confirm Delete All ({socials.length})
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
                title="Delete all social links from database"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Links</span>
              </button>
            )
          )}

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Social Link</span>
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Socials Grid */}
      {socials.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#080d1a]/50 border border-dashed border-white/10 space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 flex items-center justify-center text-slate-500">
            <Share2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No Social Links Configured</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Connect your GitHub, LinkedIn, X, Discord, Instagram, Kaggle, or personal accounts.
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-semibold cursor-pointer"
          >
            + Add First Social Link
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {socials.map((item) => (
            <div
              key={item.id}
              className={`p-5 rounded-2xl bg-[#080d1a]/80 border transition-all flex items-center justify-between ${
                item.published ? 'border-white/10 hover:border-cyan-500/40' : 'border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border font-bold shrink-0"
                  style={{
                    backgroundColor: `${item.color}15`,
                    borderColor: `${item.color}40`,
                    color: item.color,
                  }}
                >
                  <Globe className="w-5 h-5" />
                </div>

                <div className="overflow-hidden">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold text-white truncate">{item.name}</h3>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-cyan-400 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs font-mono text-slate-400 truncate">{item.handle || item.url}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleTogglePublish(item)}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    item.published ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-400'
                  }`}
                  title={item.published ? 'Visible' : 'Hidden'}
                >
                  {item.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => handleOpenEdit(item)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                {deleteConfirmId === item.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="px-2 py-0.5 rounded bg-rose-600 text-white font-mono text-[10px] cursor-pointer"
                    >
                      Del
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-0.5 rounded bg-white/10 text-slate-300 font-mono text-[10px] cursor-pointer"
                    >
                      X
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(item.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#080d1a] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Share2 className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-bold text-white">
                  {editingSocial ? 'Edit Social Link' : 'Add Social Coordinate'}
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
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Platform Name <span className="text-cyan-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="GitHub, LinkedIn, Discord..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Profile URL <span className="text-cyan-400">*</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://github.com/..."
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Display Handle
                  </label>
                  <input
                    type="text"
                    placeholder="@afiq"
                    value={formData.handle}
                    onChange={(e) => setFormData({ ...formData, handle: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Accent Color Hex
                  </label>
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="w-4 h-4 text-cyan-400 rounded focus:ring-0"
                  />
                  <span className="text-xs font-mono text-slate-300">Published Live</span>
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
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : editingSocial ? 'Update' : 'Add Link'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
