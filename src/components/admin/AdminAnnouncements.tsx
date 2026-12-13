import React, { useState, useEffect } from 'react'
import type { Announcement, SiteVersionSettings } from '../../types'
import {
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  updateSiteVersion,
  subscribeSiteVersion,
  DEFAULT_SITE_VERSION,
} from '../../services/dbService'
import { sound } from '../../utils/sound'
import {
  Megaphone,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Sparkles,
  Eye,
  EyeOff,
  Star,
  Calendar,
  X,
  Save,
  RefreshCw,
  AlertCircle,
  GitBranch,
  Zap,
  ChevronUp,
  Layers,
} from 'lucide-react'

interface AdminAnnouncementsProps {
  announcements: Announcement[]
  onRefresh: () => void
}

export const AdminAnnouncements: React.FC<AdminAnnouncementsProps> = ({
  announcements,
  onRefresh,
}) => {
  const [editingItem, setEditingItem] = useState<Partial<Announcement> | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [saving, setSaving] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Website Version State (Firestore-controlled)
  const [versionData, setVersionData] = useState<SiteVersionSettings>(DEFAULT_SITE_VERSION)
  const [savingVersion, setSavingVersion] = useState(false)
  const [isVersionEditorOpen, setIsVersionEditorOpen] = useState(false)
  const [newFeatureText, setNewFeatureText] = useState('')

  useEffect(() => {
    const unsub = subscribeSiteVersion((ver) => {
      setVersionData(ver)
    })
    return () => unsub()
  }, [])

  const bumpVersion = (type: 'patch' | 'minor' | 'major') => {
    sound.playClick()
    const clean = versionData.version.replace(/^v/i, '')
    const parts = clean.split('.').map((p) => parseInt(p, 10) || 0)
    let major = parts[0] ?? 2
    let minor = parts[1] ?? 5
    let patch = parts[2] ?? 0

    if (type === 'major') {
      major += 1
      minor = 0
      patch = 0
    } else if (type === 'minor') {
      minor += 1
      patch = 0
    } else {
      patch += 1
    }

    setVersionData((prev) => ({
      ...prev,
      version: `v${major}.${minor}.${patch}`,
      releasedAt: new Date().toISOString().split('T')[0],
    }))
  }

  const handleSaveVersion = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingVersion(true)
    sound.playClick()
    try {
      await updateSiteVersion(versionData)
      sound.playSuccess()
      setToastMessage(`Website Version updated to ${versionData.version} on Cloud Firestore!`)
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error updating version: ${err.message}`)
    } finally {
      setSavingVersion(false)
    }
  }

  const handleAddFeature = () => {
    if (!newFeatureText.trim()) return
    setVersionData((prev) => ({
      ...prev,
      features: [...(prev.features || []), newFeatureText.trim()],
    }))
    setNewFeatureText('')
    sound.playClick()
  }

  const handleRemoveFeature = (idx: number) => {
    sound.playClick()
    setVersionData((prev) => ({
      ...prev,
      features: (prev.features || []).filter((_, i) => i !== idx),
    }))
  }

  const categories = ['All', 'Update', 'Release', 'Milestone', 'Maintenance', 'Notice']

  const filtered = announcements.filter((item) => {
    if (filter === 'all' || filter === 'All') return true
    return item.category?.toLowerCase() === filter.toLowerCase()
  })

  const handleOpenCreate = () => {
    sound.playClick()
    const today = new Date().toISOString().split('T')[0]
    setEditingItem({
      title: '',
      content: '',
      category: 'Update',
      date: today,
      isImportant: false,
      published: true,
      scheduledPublishAt: '',
      imageUrl: '',
    })
  }

  const handleEdit = (item: Announcement) => {
    sound.playClick()
    setEditingItem({ ...item })
  }

  const handleTogglePublish = async (item: Announcement) => {
    sound.playClick()
    try {
      await updateAnnouncement(item.id, { published: !item.published })
      sound.playSuccess()
      setToastMessage(`Announcement ${!item.published ? 'published' : 'hidden'}.`)
      onRefresh()
      setTimeout(() => setToastMessage(null), 3000)
    } catch (err: any) {
      alert(`Error updating announcement: ${err.message}`)
    }
  }

  const handleToggleImportant = async (item: Announcement) => {
    sound.playClick()
    try {
      await updateAnnouncement(item.id, { isImportant: !item.isImportant })
      sound.playSuccess()
      setToastMessage(
        item.isImportant ? 'Unmarked as important.' : 'Marked as important!'
      )
      onRefresh()
      setTimeout(() => setToastMessage(null), 3000)
    } catch (err: any) {
      alert(`Error updating announcement: ${err.message}`)
    }
  }

  const handleDelete = async (id: string) => {
    sound.playClick()
    try {
      await deleteAnnouncement(id)
      setDeleteConfirmId(null)
      sound.playSuccess()
      setToastMessage('Announcement removed.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3000)
    } catch (err: any) {
      alert(`Error deleting announcement: ${err.message}`)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingItem?.title || !editingItem.content) {
      alert('Please provide a title and content.')
      return
    }

    setSaving(true)
    sound.playClick()
    try {
      if (editingItem.id) {
        await updateAnnouncement(editingItem.id, editingItem)
        setToastMessage('Announcement updated successfully!')
      } else {
        await createAnnouncement(
          editingItem as Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'>
        )
        setToastMessage('Announcement published successfully!')
      }
      sound.playSuccess()
      setEditingItem(null)
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error saving announcement: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 backdrop-blur-xl shadow-2xl animate-fade-in text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Megaphone className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Announcements & Updates</h2>
          </div>
          <p className="text-xs text-slate-400">
            Post project changelogs, milestones, news, and maintenance notices shown to visitors in the interactive notification center.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white shadow-lg shadow-cyan-500/20 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          New Announcement
        </button>
      </div>

      {/* Website Version Control Card (Firestore Synchronized) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1326]/90 via-[#0a0f1d]/90 to-[#060913]/90 border border-cyan-500/20 shadow-xl backdrop-blur-xl">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <GitBranch className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base font-bold text-white">Website Version & Release Control</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 border border-cyan-500/40 text-cyan-300">
                    {versionData.version}
                  </span>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                    {versionData.channel}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Centrally managed on Firebase Cloud Firestore. Updates live across all visitor browsers instantly.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick()
                  setIsVersionEditorOpen(!isVersionEditorOpen)
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-all"
              >
                {isVersionEditorOpen ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    Collapse Editor
                  </>
                ) : (
                  <>
                    <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
                    Configure Version
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Overview Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">Release Name</div>
              <div className="text-xs font-bold text-white truncate">{versionData.releaseName || 'Unnamed Release'}</div>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">Deploy Channel</div>
              <div className="text-xs font-bold text-cyan-300 uppercase tracking-wide">{versionData.channel}</div>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">Release Date</div>
              <div className="text-xs font-semibold text-slate-300 font-mono">{versionData.releasedAt}</div>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">Features Logged</div>
              <div className="text-xs font-bold text-violet-300">{versionData.features?.length || 0} Key Highlights</div>
            </div>
          </div>

          {/* Version Editor Form (Expandable) */}
          {isVersionEditorOpen && (
            <form onSubmit={handleSaveVersion} className="mt-5 pt-5 border-t border-white/10 space-y-4 animate-fade-in">
              {/* Quick Bump Buttons */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Quick Version Bump (SemVer):
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => bumpVersion('patch')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition-all"
                  >
                    <Zap className="w-3.5 h-3.5 text-cyan-400" />
                    + Patch (Fixes / Tweaks)
                  </button>
                  <button
                    type="button"
                    onClick={() => bumpVersion('minor')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-violet-500/10 hover:bg-violet-500/20 text-violet-300 border border-violet-500/30 transition-all"
                  >
                    <Layers className="w-3.5 h-3.5 text-violet-400" />
                    + Minor (New Features)
                  </button>
                  <button
                    type="button"
                    onClick={() => bumpVersion('major')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    + Major (Generational Upgrade)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Version Number (e.g. v2.5.0)
                  </label>
                  <input
                    type="text"
                    value={versionData.version}
                    onChange={(e) => setVersionData({ ...versionData, version: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-black/50 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Release Codename / Title
                  </label>
                  <input
                    type="text"
                    value={versionData.releaseName}
                    onChange={(e) => setVersionData({ ...versionData, releaseName: e.target.value })}
                    placeholder="e.g. Cyber Continuum & VIP Suite"
                    className="w-full px-4 py-2 rounded-xl bg-black/50 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Deployment Channel
                  </label>
                  <select
                    value={versionData.channel}
                    onChange={(e) =>
                      setVersionData({
                        ...versionData,
                        channel: e.target.value as 'production' | 'staging' | 'beta',
                      })
                    }
                    className="w-full px-4 py-2 rounded-xl bg-black/50 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-500"
                  >
                    <option value="production">Production (Public Live)</option>
                    <option value="beta">Beta (Preview Access)</option>
                    <option value="staging">Staging (Testing)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Release Date
                  </label>
                  <input
                    type="date"
                    value={versionData.releasedAt}
                    onChange={(e) => setVersionData({ ...versionData, releasedAt: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-black/50 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Add Key Feature / Highlight
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newFeatureText}
                      onChange={(e) => setNewFeatureText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddFeature()
                        }
                      }}
                      placeholder="e.g. Real-time VIP video rooms"
                      className="flex-1 px-4 py-2 rounded-xl bg-black/50 border border-white/10 text-white text-xs placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddFeature}
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Feature Tags Display */}
              {versionData.features && versionData.features.length > 0 && (
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1.5">
                    Included Features List
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {versionData.features.map((feat, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs bg-cyan-500/10 border border-cyan-500/30 text-cyan-200"
                      >
                        <CheckCircle2 className="w-3 h-3 text-cyan-400" />
                        <span>{feat}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFeature(i)}
                          className="hover:text-red-400 ml-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Changelog Summary (Shown in What's New section)
                </label>
                <textarea
                  rows={2}
                  value={versionData.changelogSummary}
                  onChange={(e) => setVersionData({ ...versionData, changelogSummary: e.target.value })}
                  placeholder="Summary of this major version release..."
                  className="w-full px-4 py-2 rounded-xl bg-black/50 border border-white/10 text-white text-xs placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsVersionEditorOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/5 border border-white/10"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingVersion}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:opacity-90 text-white shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  {savingVersion ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  {savingVersion ? 'Syncing to Cloud...' : 'Publish Version to Firestore'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              sound.playClick()
              setFilter(cat.toLowerCase())
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              filter === cat.toLowerCase()
                ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 shadow-sm'
                : 'bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Announcements List */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#080d1a]/60 border border-white/5 backdrop-blur-xl space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Megaphone className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-white">No announcements found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Share news, version updates, or milestone achievements with your portfolio visitors.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-400"
          >
            <Plus className="w-3.5 h-3.5" />
            Create First Announcement
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition-all duration-200 backdrop-blur-xl ${
                item.published
                  ? 'bg-[#080d1a]/80 border-white/10 hover:border-cyan-500/30'
                  : 'bg-[#080d1a]/40 border-white/5 opacity-60'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {item.category}
                    </span>

                    {item.isImportant && (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        <Star className="w-3 h-3 fill-amber-300" />
                        Important
                      </span>
                    )}

                    <span className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Calendar className="w-3 h-3" />
                      {item.date}
                    </span>

                    {!item.published && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-400">
                        Draft (Hidden)
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white hover:text-cyan-300 transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {item.content}
                  </p>

                  {item.imageUrl && (
                    <div className="pt-2">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="max-h-48 rounded-xl object-cover border border-white/10"
                      />
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex sm:flex-col items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(item)}
                    title={item.published ? 'Hide from public' : 'Publish publicly'}
                    className={`p-2 rounded-xl border text-xs transition-colors ${
                      item.published
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleImportant(item)}
                    title={item.isImportant ? 'Unmark important' : 'Mark important'}
                    className={`p-2 rounded-xl border text-xs transition-colors ${
                      item.isImportant
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-amber-400'
                    }`}
                  >
                    <Star
                      className={`w-4 h-4 ${item.isImportant ? 'fill-amber-400' : ''}`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    title="Edit announcement"
                    className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-cyan-300 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(item.id)}
                    title="Delete announcement"
                    className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Delete confirmation modal / prompt */}
              {deleteConfirmId === item.id && (
                <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-3 animate-fade-in">
                  <div className="flex items-center gap-2 text-xs text-red-300">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Permanently delete this announcement?</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/5"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-500 shadow-md"
                    >
                      Confirm Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Edit/Create Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl bg-[#080d1a] border border-white/15 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">
                  {editingItem.id ? 'Edit Announcement' : 'Create New Announcement'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={editingItem.title || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  placeholder="e.g. Launched new 3D Interactive Portfolio Engine"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    value={editingItem.category || 'Update'}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  >
                    <option value="Update">Update</option>
                    <option value="Release">Release</option>
                    <option value="Milestone">Milestone</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Notice">Notice</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editingItem.date || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={editingItem.imageUrl || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Content / Changelog Details
                </label>
                <textarea
                  rows={4}
                  value={editingItem.content || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, content: e.target.value })}
                  placeholder="Describe what's new, what was improved, or important announcements for visitors..."
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm"
                  required
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.published ?? true}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, published: e.target.checked })
                    }
                    className="rounded bg-black/50 border-white/20 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-xs text-slate-300 font-medium">Published (Visible to visitors)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.isImportant ?? false}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, isImportant: e.target.checked })
                    }
                    className="rounded bg-black/50 border-white/20 text-amber-500 focus:ring-0"
                  />
                  <span className="text-xs text-slate-300 font-medium flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-400" />
                    Important Highlight
                  </span>
                </label>
              </div>

              {/* Scheduled Publishing */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Scheduled Publishing (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={editingItem.scheduledPublishAt || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, scheduledPublishAt: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs font-mono"
                />
                <p className="text-[10px] font-mono text-slate-500 mt-1">
                  Set a future date/time if this announcement should automatically release at a specified moment.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  {saving ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {saving ? 'Saving...' : 'Save Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
