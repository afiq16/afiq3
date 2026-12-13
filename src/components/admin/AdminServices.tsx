import React, { useState } from 'react'
import type { ServiceOffer } from '../../types'
import { createService, updateService, deleteService } from '../../services/dbService'
import { sound } from '../../utils/sound'
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  Save,
  X,
  Code,
  Palette,
  Video,
} from 'lucide-react'

interface AdminServicesProps {
  services: ServiceOffer[]
  onRefresh: () => void
}

export const AdminServices: React.FC<AdminServicesProps> = ({ services, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingService, setEditingService] = useState<ServiceOffer | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    itemsString: '',
    icon: 'Code',
    accentColor: '#00f0ff',
    gradient: 'from-cyan-500/20 via-blue-500/10 to-transparent',
    published: true,
    sortOrder: 0,
  })

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      description: '',
      itemsString: '',
      icon: 'Code',
      accentColor: '#00f0ff',
      gradient: 'from-cyan-500/20 via-blue-500/10 to-transparent',
      published: true,
      sortOrder: services.length,
    })
    setEditingService(null)
  }

  const handleOpenCreate = () => {
    sound.playClick()
    resetForm()
    setIsModalOpen(true)
  }

  const handleOpenEdit = (svc: ServiceOffer) => {
    sound.playClick()
    setEditingService(svc)
    setFormData({
      title: svc.title,
      subtitle: svc.subtitle || '',
      description: svc.description,
      itemsString: svc.items ? svc.items.join('\n') : '',
      icon: svc.icon || 'Code',
      accentColor: svc.accentColor || '#00f0ff',
      gradient: svc.gradient || 'from-cyan-500/20 to-transparent',
      published: svc.published !== false,
      sortOrder: svc.sortOrder ?? 0,
    })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    sound.playClick()

    try {
      const items = formData.itemsString
        .split('\n')
        .map((i) => i.trim())
        .filter(Boolean)

      const payload: Omit<ServiceOffer, 'id'> = {
        title: formData.title.trim(),
        subtitle: formData.subtitle.trim(),
        description: formData.description.trim(),
        items: items.length > 0 ? items : ['Modern Web Experiences', 'Interactive UI'],
        icon: formData.icon,
        accentColor: formData.accentColor,
        gradient: formData.gradient,
        published: formData.published,
        sortOrder: Number(formData.sortOrder) || 0,
      }

      if (editingService) {
        await updateService(editingService.id, payload)
        setToastMessage(`Service "${payload.title}" updated.`)
      } else {
        await createService(payload)
        setToastMessage(`Service "${payload.title}" created.`)
      }

      sound.playSuccess()
      setIsModalOpen(false)
      resetForm()
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error saving service: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublish = async (svc: ServiceOffer) => {
    sound.playClick()
    try {
      await updateService(svc.id, { published: !svc.published })
      onRefresh()
    } catch (err: any) {
      alert(`Error updating service: ${err.message}`)
    }
  }

  const handleDelete = async (id: string) => {
    sound.playClick()
    try {
      await deleteService(id)
      setDeleteConfirmId(null)
      sound.playSuccess()
      setToastMessage('Service card removed.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting service: ${err.message}`)
    }
  }

  const handleDeleteAll = async () => {
    sound.playClick()
    try {
      setSaving(true)
      for (const svc of services) {
        if (svc.id) {
          await deleteService(svc.id)
        }
      }
      setConfirmDeleteAll(false)
      sound.playSuccess()
      setToastMessage('All services deleted from database.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting all services: ${err.message}`)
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
            <Layers className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">"What I Create" Services</h2>
          </div>
          <p className="text-xs text-slate-400">
            Showcase your core development, creative visual design, and multimedia capabilities.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {services.length > 0 && (
            confirmDeleteAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDeleteAll}
                  disabled={saving}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold cursor-pointer transition-all"
                >
                  Confirm Delete All ({services.length})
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
                title="Delete all service cards from database"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Services</span>
              </button>
            )
          )}

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service Card</span>
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Services Grid */}
      {services.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#080d1a]/50 border border-dashed border-white/10 space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 flex items-center justify-center text-slate-500">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No Services Created Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Create cards for Web Development, Creative Design, or Video & Digital Creativity.
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-semibold cursor-pointer"
          >
            + Create First Service
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {services.map((svc) => (
            <div
              key={svc.id}
              className={`p-6 rounded-2xl bg-[#080d1a]/80 border transition-all flex flex-col justify-between ${
                svc.published ? 'border-white/10 hover:border-cyan-500/40' : 'border-white/5 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center border font-bold"
                    style={{
                      backgroundColor: `${svc.accentColor}15`,
                      borderColor: `${svc.accentColor}40`,
                      color: svc.accentColor,
                    }}
                  >
                    {svc.icon === 'Palette' ? (
                      <Palette className="w-6 h-6" />
                    ) : svc.icon === 'Video' ? (
                      <Video className="w-6 h-6" />
                    ) : (
                      <Code className="w-6 h-6" />
                    )}
                  </div>

                  <button
                    onClick={() => handleTogglePublish(svc)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      svc.published
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/10 text-slate-400'
                    }`}
                    title={svc.published ? 'Visible' : 'Hidden'}
                  >
                    {svc.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <h3 className="text-lg font-bold text-white mb-1">{svc.title}</h3>
                {svc.subtitle && (
                  <p className="text-xs font-mono text-cyan-400 mb-2">{svc.subtitle}</p>
                )}
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  {svc.description}
                </p>

                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  {svc.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs font-mono text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: svc.accentColor }} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-white/10 flex items-center justify-end gap-2">
                <button
                  onClick={() => handleOpenEdit(svc)}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {deleteConfirmId === svc.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDelete(svc.id)}
                      className="px-2 py-1 rounded bg-rose-600 text-white font-mono text-[10px] cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-1 rounded bg-white/10 text-slate-300 font-mono text-[10px] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(svc.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                    title="Delete Service Card"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#080d1a] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-bold text-white">
                  {editingService ? 'Edit Service Card' : 'Add Service Card'}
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
                    Service Title <span className="text-cyan-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Web Development"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Icon Theme
                  </label>
                  <select
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="Code">Code (Web & Apps)</option>
                    <option value="Palette">Palette (Creative Design)</option>
                    <option value="Video">Video (Digital Creativity)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Subtitle
                </label>
                <input
                  type="text"
                  placeholder="Modern Websites & Interactive Experiences"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="High-performance, futuristic web applications..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-sans leading-relaxed focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Key Deliverables (one per line)
                </label>
                <textarea
                  rows={4}
                  placeholder={`Modern websites\nPersonal portfolios\nLanding pages\nInteractive 3D experiences`}
                  value={formData.itemsString}
                  onChange={(e) => setFormData({ ...formData, itemsString: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono leading-relaxed focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Accent Color Hex
                  </label>
                  <input
                    type="text"
                    value={formData.accentColor}
                    onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="flex items-center pt-5">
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
                  <span>{saving ? 'Saving...' : editingService ? 'Update Service' : 'Create Service'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
