import React, { useState } from 'react'
import type { Skill } from '../../types'
import { createSkill, updateSkill, deleteSkill } from '../../services/dbService'
import { sound } from '../../utils/sound'
import {
  Cpu,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  Save,
  X,
  Code2,
} from 'lucide-react'

interface AdminSkillsProps {
  skills: Skill[]
  onRefresh: () => void
}

const PRESET_COLORS = [
  '#00f0ff', // Cyan
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
]

export const AdminSkills: React.FC<AdminSkillsProps> = ({ skills, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  const [formData, setFormData] = useState<Skill>({
    name: '',
    category: 'Core Web',
    masteryBadge: 'Core Competency',
    iconName: 'Code',
    description: '',
    highlight: '',
    color: '#00f0ff',
    published: true,
    sortOrder: 0,
  })

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'Core Web',
      masteryBadge: 'Core Competency',
      iconName: 'Code',
      description: '',
      highlight: '',
      color: '#00f0ff',
      published: true,
      sortOrder: skills.length,
    })
    setEditingSkill(null)
  }

  const handleOpenCreate = () => {
    sound.playClick()
    resetForm()
    setIsModalOpen(true)
  }

  const handleOpenEdit = (skill: Skill) => {
    sound.playClick()
    setEditingSkill(skill)
    setFormData({ ...skill })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    sound.playClick()

    try {
      if (editingSkill && editingSkill.id) {
        await updateSkill(editingSkill.id, formData)
        setToastMessage(`Skill "${formData.name}" updated.`)
      } else {
        await createSkill(formData)
        setToastMessage(`Skill "${formData.name}" added.`)
      }

      sound.playSuccess()
      setIsModalOpen(false)
      resetForm()
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error saving skill: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublish = async (skill: Skill) => {
    if (!skill.id) return
    sound.playClick()
    try {
      await updateSkill(skill.id, { published: !skill.published })
      onRefresh()
    } catch (err: any) {
      alert(`Error updating skill: ${err.message}`)
    }
  }

  const handleDelete = async (id: string) => {
    sound.playClick()
    try {
      await deleteSkill(id)
      setDeleteConfirmId(null)
      sound.playSuccess()
      setToastMessage('Skill removed.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting skill: ${err.message}`)
    }
  }

  const handleDeleteAll = async () => {
    sound.playClick()
    try {
      setSaving(true)
      for (const skill of skills) {
        if (skill.id) {
          await deleteSkill(skill.id)
        }
      }
      setConfirmDeleteAll(false)
      sound.playSuccess()
      setToastMessage('All skills cleared from database.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting all skills: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const filteredSkills = skills.filter((s) => {
    if (categoryFilter === 'all') return true
    return s.category === categoryFilter
  })

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Cpu className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-bold text-white">Skills & Technologies</h2>
          </div>
          <p className="text-xs text-slate-400">
            Showcase technical proficiencies, frameworks, cloud tools, and 3D libraries without invented percentages.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {skills.length > 0 && (
            confirmDeleteAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDeleteAll}
                  disabled={saving}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold cursor-pointer transition-all"
                >
                  Confirm Delete All ({skills.length})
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
                title="Delete all skills from database"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Skills</span>
              </button>
            )
          )}

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-violet-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Skill</span>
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
        <div className="flex items-center gap-2 p-1 rounded-xl bg-black/40 border border-white/10">
          {['all', 'Core Web', 'Core Programming', 'Databases & Cloud', 'Modern Web (2026)', 'Future Vision', 'Tools & Systems'].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                sound.playClick()
                setCategoryFilter(cat)
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-violet-500/20 text-violet-300 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All Skills' : cat}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-slate-400">
          Total: <strong className="text-white">{skills.length}</strong> ({skills.filter((s) => s.published).length} Published)
        </span>
      </div>

      {/* Skills Grid */}
      {filteredSkills.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#080d1a]/50 border border-dashed border-white/10 space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 flex items-center justify-center text-slate-500">
            <Cpu className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No Skills Added Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Add Python, React, Three.js, Tailwind CSS, Firebase, or any tech stack you specialize in.
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-violet-300 font-mono text-xs font-semibold cursor-pointer"
          >
            + Add First Skill
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredSkills.map((skill) => (
            <div
              key={skill.id || skill.name}
              className={`p-5 rounded-2xl bg-[#080d1a]/80 border transition-all flex flex-col justify-between ${
                skill.published ? 'border-white/10 hover:border-violet-500/40' : 'border-white/5 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center border font-bold text-sm"
                    style={{
                      backgroundColor: `${skill.color}15`,
                      borderColor: `${skill.color}40`,
                      color: skill.color,
                    }}
                  >
                    <Code2 className="w-5 h-5" />
                  </div>

                  <button
                    onClick={() => handleTogglePublish(skill)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      skill.published
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/10 text-slate-400'
                    }`}
                    title={skill.published ? 'Visible (Click to hide)' : 'Hidden (Click to show)'}
                  >
                    {skill.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="mb-2">
                  <h3 className="text-base font-bold text-white">{skill.name}</h3>
                  <span
                    className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-mono border"
                    style={{
                      backgroundColor: `${skill.color}10`,
                      borderColor: `${skill.color}30`,
                      color: skill.color,
                    }}
                  >
                    {skill.masteryBadge}
                  </span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-3">
                  {skill.description}
                </p>

                {skill.highlight && (
                  <div className="p-2 rounded-lg bg-black/40 border border-white/5 text-[11px] font-mono text-slate-300">
                    <span className="text-cyan-400">✦</span> {skill.highlight}
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500 uppercase">{skill.category}</span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(skill)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="Edit Skill"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {deleteConfirmId === skill.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => skill.id && handleDelete(skill.id)}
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
                      onClick={() => setDeleteConfirmId(skill.id || null)}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                      title="Delete Skill"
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

      {/* Add / Edit Skill Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#080d1a] border border-violet-500/30 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-violet-400" />
                <h3 className="text-lg font-bold text-white">
                  {editingSkill ? 'Edit Skill' : 'Add New Skill'}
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
                    Skill / Tech Name <span className="text-violet-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Python, React, TypeScript..."
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-violet-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Category <span className="text-violet-400">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-violet-400 focus:outline-none"
                  >
                    <option value="Core Web">Core Web</option>
                    <option value="Core Programming">Core Programming</option>
                    <option value="Databases & Cloud">Databases & Cloud</option>
                    <option value="Modern Web (2026)">Modern Web (2026)</option>
                    <option value="Future Vision">Future Vision</option>
                    <option value="Tools & Systems">Tools & Systems</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Mastery Level / Badge
                  </label>
                  <input
                    type="text"
                    placeholder="Advanced, Core Expertise, Research..."
                    value={formData.masteryBadge}
                    onChange={(e) => setFormData({ ...formData, masteryBadge: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-violet-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5">
                    Accent Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-violet-400 focus:outline-none"
                    />
                    <div className="flex gap-1 shrink-0">
                      {PRESET_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setFormData({ ...formData, color: c })}
                          className="w-6 h-6 rounded-md border border-white/20 transition-transform hover:scale-110 cursor-pointer"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Key capabilities and typical use cases..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-sans leading-relaxed focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  Highlight Bullet Point
                </label>
                <input
                  type="text"
                  placeholder="e.g. LLM integration & fine-tuning pipelines"
                  value={formData.highlight}
                  onChange={(e) => setFormData({ ...formData, highlight: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="w-4 h-4 text-violet-400 rounded focus:ring-0"
                  />
                  <span className="text-xs font-mono text-slate-300">Published to public portfolio</span>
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
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : editingSkill ? 'Update Skill' : 'Add Skill'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
