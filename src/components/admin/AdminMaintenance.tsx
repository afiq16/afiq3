import React, { useState } from 'react'
import type { MaintenanceSettings } from '../../types'
import { sound } from '../../utils/sound'
import {
  ShieldAlert,
  AlertTriangle,
  Clock,
  Sparkles,
  Save,
  Eye,
  CheckCircle2,
  Calendar,
  Share2,
  MessageSquare,
  RefreshCw,
  Power,
  RotateCcw,
} from 'lucide-react'

interface AdminMaintenanceProps {
  settings: MaintenanceSettings
  onSave: (updated: MaintenanceSettings) => Promise<void>
  onPreviewPublicSite?: () => void
}

export const AdminMaintenance: React.FC<AdminMaintenanceProps> = ({
  settings: initialSettings,
  onSave,
  onPreviewPublicSite,
}) => {
  const [formData, setFormData] = useState<MaintenanceSettings>({ ...initialSettings })
  const [saving, setSaving] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const handleToggleActive = (enabled: boolean) => {
    sound.playClick()
    setFormData((prev) => ({ ...prev, enabled }))
  }

  const handleTypeChange = (statusType: 'scheduled' | 'emergency' | 'upgrade') => {
    sound.playClick()
    setFormData((prev) => ({
      ...prev,
      statusType,
      title:
        statusType === 'emergency'
          ? 'Emergency System Maintenance'
          : statusType === 'upgrade'
          ? 'Major System Upgrade in Progress'
          : 'Scheduled Server Maintenance',
    }))
  }

  const handleAddHours = (hours: number) => {
    sound.playClick()
    const target = new Date(Date.now() + hours * 3600 * 1000)
    // Format to YYYY-MM-DDThh:mm
    const tzOffset = target.getTimezoneOffset() * 60000
    const localISOTime = new Date(target.getTime() - tzOffset).toISOString().slice(0, 16)
    setFormData((prev) => ({ ...prev, returnDateTime: localISOTime }))
  }

  const handleResetDefaults = () => {
    sound.playClick()
    setFormData({
      enabled: false,
      title: 'Scheduled System Maintenance',
      description:
        'AFIQ’s digital space is undergoing scheduled performance improvements and database infrastructure enhancements. We will be back online shortly with an upgraded experience.',
      statusType: 'scheduled',
      showCountdown: true,
      allowedSocials: true,
      contactAllowed: false,
      announcementNotice: 'Major database optimization and portfolio upgrades in progress.',
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    sound.playClick()
    try {
      await onSave(formData)
      sound.playSuccess()
      setToastMessage('Maintenance settings updated and synchronized in real-time!')
      setTimeout(() => setToastMessage(null), 4000)
    } catch (err: any) {
      alert(`Error updating maintenance settings: ${err.message}`)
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
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-bold text-white">Maintenance Mode Control</h2>
          </div>
          <p className="text-xs text-slate-400">
            Real-time global maintenance system inspired by eFootball. Instant synchronization across all visitor sessions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onPreviewPublicSite && (
            <button
              type="button"
              onClick={onPreviewPublicSite}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all duration-200"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              Preview Live Site
            </button>
          )}

          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-all duration-200"
            title="Reset to default template"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
        </div>
      </div>

      {/* Main Switch & Live Status Indicator */}
      <div
        className={`p-6 rounded-2xl border transition-all duration-300 ${
          formData.enabled
            ? 'bg-gradient-to-r from-amber-500/15 via-red-500/10 to-[#080d1a]/90 border-amber-500/40 shadow-lg shadow-amber-500/10'
            : 'bg-gradient-to-r from-emerald-500/10 via-cyan-500/5 to-[#080d1a]/90 border-emerald-500/30'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span
                className={`relative flex h-3.5 w-3.5 rounded-full ${
                  formData.enabled ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              >
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    formData.enabled ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                />
              </span>
              <span
                className={`text-sm font-bold uppercase tracking-wider ${
                  formData.enabled ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {formData.enabled ? 'Maintenance Mode is LIVE' : 'Website is ONLINE'}
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-xl">
              {formData.enabled
                ? 'All non-admin visitors will be redirected to the 3D cinematic maintenance screen with real-time countdown. Admins retain full dashboard access.'
                : 'The public website is fully accessible to all visitors globally with interactive 3D hero, projects, and showcase.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleToggleActive(!formData.enabled)}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-300 shadow-xl ${
                formData.enabled
                  ? 'bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white shadow-red-600/30'
                  : 'bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white shadow-emerald-600/30'
              }`}
            >
              <Power className="w-4 h-4" />
              {formData.enabled ? 'Deactivate Maintenance' : 'Activate Maintenance Mode'}
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Status Type Selector */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
            Maintenance Type / Severity
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                type: 'scheduled' as const,
                label: 'Scheduled Maintenance',
                desc: 'Planned infrastructure & routine optimization',
                color: 'border-cyan-500/40 text-cyan-400 bg-cyan-500/10',
                icon: Clock,
              },
              {
                type: 'emergency' as const,
                label: 'Emergency Maintenance',
                desc: 'Unscheduled urgent patches or critical fixes',
                color: 'border-red-500/40 text-red-400 bg-red-500/10',
                icon: AlertTriangle,
              },
              {
                type: 'upgrade' as const,
                label: 'System Upgrade',
                desc: 'Major version deployment & feature rollout',
                color: 'border-violet-500/40 text-violet-400 bg-violet-500/10',
                icon: Sparkles,
              },
            ].map(({ type, label, desc, color, icon: Icon }) => {
              const active = formData.statusType === type
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTypeChange(type)}
                  className={`p-4 rounded-xl border text-left transition-all duration-200 ${
                    active
                      ? `${color} ring-1 ring-cyan-500/30 shadow-lg`
                      : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05] text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4" />
                    <span className="font-semibold text-sm text-white">{label}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">{desc}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Messaging Content */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Screen Content & Messaging
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Main Screen Heading
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Scheduled System Maintenance"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Detailed Description for Visitors
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Explain what is being updated and assure visitors the site will return shortly..."
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm resize-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 flex items-center justify-between">
                <span>Update Highlight / Release Notice</span>
                <span className="text-[11px] text-slate-500">eFootball-style announcement card</span>
              </label>
              <input
                type="text"
                value={formData.announcementNotice || ''}
                onChange={(e) => setFormData({ ...formData, announcementNotice: e.target.value })}
                placeholder="e.g. Major backend upgrade: Firestore real-time indexing & 3D canvas optimization."
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Expected Return Date & Time */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Expected Completion & Countdown
              </h3>
              <p className="text-xs text-slate-400">
                Visitors will see a dynamic countdown clock until this scheduled time.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.showCountdown}
                onChange={(e) => setFormData({ ...formData, showCountdown: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500" />
              <span className="ml-2.5 text-xs text-slate-300 font-medium">Show Countdown</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                Return Date & Time (Local)
              </label>
              <input
                type="datetime-local"
                value={formData.returnDateTime || ''}
                onChange={(e) => setFormData({ ...formData, returnDateTime: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Quick Preset Durations
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: '+1h', hours: 1 },
                  { label: '+3h', hours: 3 },
                  { label: '+6h', hours: 6 },
                  { label: '+12h', hours: 12 },
                  { label: '+24h', hours: 24 },
                ].map(({ label, hours }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handleAddHours(hours)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 hover:text-cyan-200 transition-colors"
                  >
                    {label}
                  </button>
                ))}
                {formData.returnDateTime && (
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, returnDateTime: '' })}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-red-400 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Visitor Controls */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Visitor Interactivity Options
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Share2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <h4 className="text-xs font-semibold text-white">Display Social Media Links</h4>
                  <p className="text-[11px] text-slate-400">Visitors can view and click your active social media handles</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={formData.allowedSocials ?? true}
                  onChange={(e) => setFormData({ ...formData, allowedSocials: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500" />
              </label>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-violet-400 shrink-0" />
                <div>
                  <h4 className="text-xs font-semibold text-white">Allow Urgent Inquiries</h4>
                  <p className="text-[11px] text-slate-400">Visitors can submit contact queries during maintenance</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={formData.contactAllowed ?? false}
                  onChange={(e) => setFormData({ ...formData, contactAllowed: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500" />
              </label>
            </div>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white shadow-lg shadow-cyan-500/25 transition-all duration-200 disabled:opacity-50"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'Synchronizing...' : 'Save & Publish Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
