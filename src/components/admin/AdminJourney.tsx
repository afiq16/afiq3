import React, { useState } from 'react'
import type { JourneyMilestone } from '../../types'
import {
  createJourneyMilestone,
  updateJourneyMilestone,
  deleteJourneyMilestone,
} from '../../services/dbService'
import { sound } from '../../utils/sound'
import {
  Milestone,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  Save,
  X,
} from 'lucide-react'

interface AdminJourneyProps {
  journey: JourneyMilestone[]
  onRefresh: () => void
}

export const AdminJourney: React.FC<AdminJourneyProps> = ({ journey, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMilestone, setEditingMilestone] = useState<JourneyMilestone | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const [formData, setFormData] = useState<JourneyMilestone>({
    year: '2026',
    phase: 'Phase 01',
    title: '',
    description: '',
    skillsLearned: [],
    status: 'In Progress',
    icon: 'Brain',
    published: true,
    sortOrder: 0,
  })

  const [skillsString, setSkillsString] = useState('')

  const resetForm = () => {
    setFormData({
      year: new Date().getFullYear().toString(),
      phase: `Phase 0${journey.length + 1}`,
      title: '',
      description: '',
      skillsLearned: [],
      status: 'In Progress',
      icon: 'Brain',
      published: true,
      sortOrder: journey.length,
    })
    setSkillsString('')
    setEditingMilestone(null)
  }

  const handleOpenCreate = () => {
    sound.playClick()
    resetForm()
    setIsModalOpen(true)
  }

  const handleOpenEdit = (m: JourneyMilestone) => {
    sound.playClick()
    setEditingMilestone(m)
    setFormData({ ...m })
    setSkillsString(m.skillsLearned ? m.skillsLearned.join(', ') : '')
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    sound.playClick()

    try {
      const skills = skillsString
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

      const payload: JourneyMilestone = {
        ...formData,
        skillsLearned: skills,
        sortOrder: Number(formData.sortOrder) || 0,
      }

      if (editingMilestone && editingMilestone.id) {
        await updateJourneyMilestone(editingMilestone.id, payload)
        setToastMessage(`Milestone "${payload.title}" updated.`)
      } else {
        await createJourneyMilestone(payload)
        setToastMessage(`Milestone "${payload.title}" added to journey.`)
      }

      sound.playSuccess()
      setIsModalOpen(false)
      resetForm()
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error saving milestone: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublish = async (m: JourneyMilestone) => {
    if (!m.id) return
    sound.playClick()
    try {
      await updateJourneyMilestone(m.id, { published: !m.published })
      onRefresh()
    } catch (err: any) {
      alert(`Error updating milestone: ${err.message}`)
    }
  }

  const handleDelete = async (id: string) => {
    sound.playClick()
    try {
      await deleteJourneyMilestone(id)
      setDeleteConfirmId(null)
      sound.playSuccess()
      setToastMessage('Milestone deleted.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting milestone: ${err.message}`)
    }
  }

  const handleDeleteAll = async () => {
    sound.playClick()
    try {
      setSaving(true)
      for (const m of journey) {
        if (m.id) {
          await deleteJourneyMilestone(m.id)
        }
      }
      setConfirmDeleteAll(false)
      sound.playSuccess()
      setToastMessage('All journey milestones deleted from database.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting all milestones: ${err.message}`)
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
            <Milestone className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Learning Journey & Roadmap</h2>
          </div>
          <p className="text-xs text-slate-400">
            Showcase your chronological programming journey from first lines of code to cutting-edge 3D spatial web and creative design.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {journey.length > 0 && (
            confirmDeleteAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDeleteAll}
                  disabled={saving}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold cursor-pointer transition-all"
                >
                  Confirm Delete All ({journey.length})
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
                title="Delete all journey milestones from database"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Milestones</span>
              </button>
            )
          )}

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Milestone</span>
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Journey Timeline List */}
      {journey.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#080d1a]/50 border border-dashed border-white/10 space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 flex items-center justify-center text-slate-500">
            <Milestone className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No Journey Milestones Added</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Document your learning milestones: C/C++, Web foundations, Python & Firebase, and modern 2026 spatial web engineering.
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 text-blue-300 font-mono text-xs font-semibold cursor-pointer"
          >
            + Add First Milestone
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {journey.map((m, idx) => (
            <div
              key={m.id || idx}
              className={`p-6 rounded-2xl bg-[#080d1a]/80 border transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                m.published ? 'border-white/10 hover:border-blue-500/40' : 'border-white/5 opacity-60'
              }`}
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                    {m.year}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{m.phase}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                      m.status === 'Completed'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : m.status === 'In Progress'
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 animate-pulse'
                        : 'bg-violet-500/10 text-violet-400 border border-violet-500/30'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white">{m.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">{m.description}</p>

                {m.skillsLearned && m.skillsLearned.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.skillsLearned.map((s, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-[10px] font-mono text-slate-400"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleTogglePublish(m)}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    m.published ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-400'
                  }`}
                  title={m.published ? 'Visible' : 'Hidden'}
                >
                  {m.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => handleOpenEdit(m)}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-mono text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {deleteConfirmId === m.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => m.id && handleDelete(m.id)}
                      className="px-2 py-1 rounded bg-rose-600 text-white font-mono text-xs cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-1 rounded bg-white/10 text-slate-300 font-mono text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(m.id || null)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                    title="Delete Milestone"
                  >
                    <Trash2 className="w-4 h-4" />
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
          <div className="w-full max-w-lg bg-[#080d1a] border border-blue-500/30 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Milestone className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">
                  {editingMilestone ? 'Edit Milestone' : 'Add Journey Milestone'}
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
                    Year / Timeline Period <span className="text-blue-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="2024 - 2025"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-blue-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Phase Label <span className="text-blue-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Phase 02 — Modern Web Mastery"
                    value={formData.phase}
                    onChange={(e) => setFormData({ ...formData, phase: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-blue-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Milestone Title <span className="text-blue-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3D Web Graphics & Modern Web Stacks"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Summary of skills mastered, key breakthroughs, and projects built..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-sans leading-relaxed focus:border-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Skills Learned (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Three.js, WebGL, React 19, Framer Motion"
                  value={skillsString}
                  onChange={(e) => setSkillsString(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-blue-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-blue-400 focus:outline-none"
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Vision">Future Vision</option>
                  </select>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.published}
                      onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                      className="w-4 h-4 text-blue-400 rounded focus:ring-0"
                    />
                    <span className="text-xs font-mono text-slate-300">Published to timeline</span>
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
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : editingMilestone ? 'Update Milestone' : 'Add Milestone'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
