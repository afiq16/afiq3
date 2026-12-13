import React, { useState, useEffect } from 'react'
import {
  subscribeAdminRoles,
  createAdminRole,
  updateAdminRole,
  deleteAdminRole,
} from '../../services/dbService'
import { sound } from '../../utils/sound'
import type { AdminRoleUser } from '../../types'
import {
  Users,
  UserPlus,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Key,
  CheckCircle2,
  Trash2,
  Edit2,
  Clock,
  Mail,
} from 'lucide-react'

export const AdminRolesManager: React.FC = () => {
  const [roles, setRoles] = useState<AdminRoleUser[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingRole, setEditingRole] = useState<AdminRoleUser | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [roleTier, setRoleTier] = useState<'super_admin' | 'editor' | 'moderator'>('editor')
  const [permissions, setPermissions] = useState<string[]>([
    'edit_projects',
    'edit_announcements',
    'edit_knowledge',
  ])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4000)
  }

  useEffect(() => {
    const unsub = subscribeAdminRoles((list) => {
      setRoles(list)
    })
    return () => unsub()
  }, [])

  const availablePermissions = [
    { id: 'all', label: 'Full Root Access (All Capabilities)' },
    { id: 'edit_projects', label: 'Create & Edit Projects & Case Studies' },
    { id: 'edit_announcements', label: 'Post Announcements & Release Notes' },
    { id: 'edit_knowledge', label: 'Author Knowledge Hub Journal Articles' },
    { id: 'moderate_reviews', label: 'Approve or Reject Visitor Reviews' },
    { id: 'moderate_guestbook', label: 'Moderate Global Guestbook Signatures' },
    { id: 'livechat', label: 'Live Chat Support & VIP Meetings' },
    { id: 'rollback', label: 'Trigger Emergency Rollbacks' },
    { id: 'settings', label: 'Configure SEO & Section Visibility' },
  ]

  const handleTogglePermission = (id: string) => {
    if (permissions.includes(id)) {
      setPermissions(permissions.filter((p) => p !== id))
    } else {
      setPermissions([...permissions, id])
    }
  }

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return

    sound.playClick()
    try {
      if (editingRole) {
        await updateAdminRole(editingRole.id, {
          name: name.trim(),
          email: email.trim(),
          role: roleTier,
          permissions,
        })
        showToast(`Updated permissions for ${name}`)
      } else {
        await createAdminRole({
          name: name.trim(),
          email: email.trim(),
          role: roleTier,
          status: 'active',
          permissions,
          addedAt: new Date().toISOString().split('T')[0],
          lastActive: 'Invited',
        })
        showToast(`Added ${name} as ${roleTier.replace('_', ' ').toUpperCase()}`)
      }

      sound.playSuccess()
      setShowAddModal(false)
      setEditingRole(null)
      setName('')
      setEmail('')
      setRoleTier('editor')
      setPermissions(['edit_projects', 'edit_announcements', 'edit_knowledge'])
    } catch (err: any) {
      alert(`Error saving role: ${err.message}`)
    }
  }

  const handleDelete = async (roleItem: AdminRoleUser) => {
    if (roleItem.role === 'super_admin') {
      alert('Cannot delete the primary Super Administrator account.')
      return
    }
    if (!window.confirm(`Revoke access for ${roleItem.name} (${roleItem.email})?`)) return

    sound.playClick()
    try {
      await deleteAdminRole(roleItem.id)
      showToast(`Access revoked for ${roleItem.name}`)
    } catch (err: any) {
      alert(`Delete error: ${err.message}`)
    }
  }

  const handleEdit = (roleItem: AdminRoleUser) => {
    sound.playClick()
    setEditingRole(roleItem)
    setName(roleItem.name)
    setEmail(roleItem.email)
    setRoleTier(roleItem.role)
    setPermissions(roleItem.permissions || [])
    setShowAddModal(true)
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs flex items-center gap-2 shadow-2xl backdrop-blur-xl animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl glass-panel border border-white/10 bg-gradient-to-r from-violet-950/20 via-cyan-950/20 to-black/40">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-bold text-white tracking-tight">Multi-Admin & Team Permissions (RBAC)</h2>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            Granular role-based authorization for Super Admins, Content Editors, and Community Moderators.
          </p>
        </div>

        <button
          onClick={() => {
            sound.playClick()
            setEditingRole(null)
            setName('')
            setEmail('')
            setRoleTier('editor')
            setPermissions(['edit_projects', 'edit_announcements', 'edit_knowledge'])
            setShowAddModal(true)
          }}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-mono text-xs font-bold flex items-center gap-2 shadow-lg shadow-violet-500/20 transition cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Assign New Role</span>
        </button>
      </div>

      {/* Tier Explanation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-violet-500/5 border border-violet-500/20 space-y-2">
          <div className="flex items-center gap-2 text-violet-400 font-mono text-xs font-bold">
            <ShieldAlert className="w-4 h-4" />
            <span>Super Administrator</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Unrestricted control over system snapshots, backups, RBAC role delegation, and Firestore root configurations.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/20 space-y-2">
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Content Editor</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Authorized to manage Showcase Projects, Case Studies, What's New announcements, and Knowledge Hub posts.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold">
            <Shield className="w-4 h-4" />
            <span>Community Moderator</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Authorized to approve visitor reviews, moderate guestbook cyber signatures, and respond to live chat inquiries.
          </p>
        </div>
      </div>

      {/* Members Table */}
      <div className="rounded-2xl glass-panel border border-white/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wider text-slate-400 font-bold">
            Active Staff & Delegates ({roles.length})
          </span>
        </div>

        <div className="divide-y divide-white/5">
          {roles.map((item) => {
            const isSuper = item.role === 'super_admin'
            const isEditor = item.role === 'editor'
            return (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-white text-sm">{item.name}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border uppercase font-bold ${
                        isSuper
                          ? 'bg-violet-500/15 text-violet-300 border-violet-500/30'
                          : isEditor
                          ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      }`}
                    >
                      {item.role.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-500" />
                      {item.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      Added: {item.addedAt}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.permissions.map((perm) => (
                      <span
                        key={perm}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300"
                      >
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => handleEdit(item)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
                    title="Edit Permissions"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {!isSuper && (
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition cursor-pointer"
                      title="Revoke Role"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Add / Edit Role Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#080d1a] border border-violet-500/30 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-violet-400" />
                <h3 className="font-bold text-white text-base">
                  {editingRole ? 'Edit Administrator Permissions' : 'Assign New Administrator Role'}
                </h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Abrar Fahim"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-violet-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. editor@afiq.dev"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-violet-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Role Tier *</label>
                <select
                  value={roleTier}
                  onChange={(e) => setRoleTier(e.target.value as any)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#030014] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-violet-400"
                >
                  <option value="editor">Content Editor (Projects, Announcements, Knowledge)</option>
                  <option value="moderator">Community Moderator (Reviews, Guestbook, Messages)</option>
                  <option value="super_admin">Super Administrator (Full Root Access)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-2">Granular Permissions</label>
                <div className="space-y-2 max-h-48 overflow-y-auto p-3 rounded-xl bg-white/[0.02] border border-white/10">
                  {availablePermissions.map((perm) => {
                    const isChecked = permissions.includes(perm.id)
                    return (
                      <label
                        key={perm.id}
                        className="flex items-center gap-2.5 text-xs text-slate-300 font-mono hover:text-white cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleTogglePermission(perm.id)}
                          className="w-3.5 h-3.5 accent-violet-500 rounded"
                        />
                        <span>{perm.label}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold font-mono text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  Save Role Permissions
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
