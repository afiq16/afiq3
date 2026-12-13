import React, { useState, useRef } from 'react'
import { exportFullBackup, restoreFromBackup } from '../../services/dbService'
import { sound } from '../../utils/sound'
import {
  Download,
  Upload,
  Database,
  CheckCircle2,
  AlertTriangle,
  FileJson,
  RefreshCw,
  ShieldCheck,
  FolderArchive,
} from 'lucide-react'

interface AdminBackupProps {
  onRefresh: () => void
}

export const AdminBackup: React.FC<AdminBackupProps> = ({ onRefresh }) => {
  const [exporting, setExporting] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [previewBackup, setPreviewBackup] = useState<any | null>(null)
  const [backupFileName, setBackupFileName] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [confirmRestore, setConfirmRestore] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExportBackup = async () => {
    sound.playClick()
    setExporting(true)
    try {
      const backupData = await exportFullBackup()
      const jsonStr = JSON.stringify(backupData, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)

      const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      const link = document.createElement('a')
      link.href = url
      link.download = `afiq-portfolio-backup-${dateStr}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      sound.playSuccess()
      setToastMessage('Backup created and downloaded successfully!')
      setTimeout(() => setToastMessage(null), 4000)
    } catch (err: any) {
      alert(`Error exporting backup: ${err.message}`)
    } finally {
      setExporting(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    sound.playClick()
    setBackupFileName(file.name)

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string)
        if (!parsed.collections) {
          throw new Error('Invalid backup file. Missing "collections" dictionary.')
        }
        setPreviewBackup(parsed)
        setConfirmRestore(false)
      } catch (err: any) {
        alert(`Failed to parse backup JSON: ${err.message}`)
        setPreviewBackup(null)
      }
    }
    reader.readAsText(file)
  }

  const handleExecuteRestore = async () => {
    if (!previewBackup) return
    sound.playClick()
    setRestoring(true)
    try {
      const res = await restoreFromBackup(previewBackup)
      sound.playSuccess()
      setToastMessage(
        `Database restored successfully! Projects: ${res.counts.projects}, Skills: ${res.counts.skills}, Services: ${res.counts.services}.`
      )
      setPreviewBackup(null)
      setBackupFileName(null)
      setConfirmRestore(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
      onRefresh()
      setTimeout(() => setToastMessage(null), 5000)
    } catch (err: any) {
      alert(`Error restoring backup: ${err.message}`)
    } finally {
      setRestoring(false)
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
            <Database className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Database Backup & Disaster Recovery</h2>
          </div>
          <p className="text-xs text-slate-400">
            Export a full JSON snapshot of your portfolio database or restore from a previously downloaded backup.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Firestore Cloud Synchronized</span>
        </div>
      </div>

      {/* Two Column Grid: Export vs Import */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export Card */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Download className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white mb-1">Export Full Database</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generates a complete, offline-accessible JSON snapshot containing all your profile info, projects, skills, services, creative works, learning journey, announcements, and approved reviews.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2 text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <span>Format:</span>
                <span className="font-mono text-cyan-300">Standard JSON</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Collections included:</span>
                <span className="text-slate-200">10 Collections</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Safe to keep offline:</span>
                <span className="text-emerald-400">Yes (Portable)</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportBackup}
            disabled={exporting}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25 transition-all duration-200 disabled:opacity-50"
          >
            {exporting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <FolderArchive className="w-4 h-4" />
            )}
            {exporting ? 'Generating Snapshot...' : 'Download Full JSON Backup'}
          </button>
        </div>

        {/* Restore Card */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <Upload className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white mb-1">Restore from Backup</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Upload a verified AFIQ backup file to restore your portfolio collections. You will have an opportunity to review the file details before committing the restore.
              </p>
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelect}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-4 rounded-xl border border-dashed border-white/20 hover:border-violet-500/50 bg-black/30 hover:bg-violet-500/5 transition-all flex flex-col items-center justify-center gap-2 text-center"
            >
              <FileJson className="w-8 h-8 text-violet-400" />
              <span className="text-xs font-semibold text-slate-200">
                {backupFileName ? backupFileName : 'Click to select .json backup file'}
              </span>
              <span className="text-[11px] text-slate-500">Supported: afiq-portfolio-backup-*.json</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Restoring merges or updates matching items in Firestore.</span>
          </div>
        </div>
      </div>

      {/* Backup Inspection Preview Modal / Box */}
      {previewBackup && (
        <div className="p-6 rounded-2xl bg-[#080d1a] border border-cyan-500/30 backdrop-blur-xl shadow-2xl space-y-4 animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <FileJson className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-bold text-white">Backup Inspection Summary</h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setPreviewBackup(null)
                setBackupFileName(null)
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <span className="text-slate-400 block mb-1">Exported At:</span>
              <span className="font-semibold text-white">
                {previewBackup.exportedAt ? new Date(previewBackup.exportedAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <span className="text-slate-400 block mb-1">Projects:</span>
              <span className="font-semibold text-cyan-400">
                {Array.isArray(previewBackup.collections?.projects)
                  ? previewBackup.collections.projects.length
                  : 0}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <span className="text-slate-400 block mb-1">Skills:</span>
              <span className="font-semibold text-violet-400">
                {Array.isArray(previewBackup.collections?.skills)
                  ? previewBackup.collections.skills.length
                  : 0}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <span className="text-slate-400 block mb-1">Announcements:</span>
              <span className="font-semibold text-amber-400">
                {Array.isArray(previewBackup.collections?.announcements)
                  ? previewBackup.collections.announcements.length
                  : 0}
              </span>
            </div>
          </div>

          {!confirmRestore ? (
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setConfirmRestore(true)}
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20"
              >
                Proceed to Confirmation
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <span className="text-xs text-amber-200">
                  Are you sure you want to write these records into Firestore? Existing records will be updated.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmRestore(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteRestore}
                  disabled={restoring}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white shadow-md disabled:opacity-50"
                >
                  {restoring ? 'Restoring...' : 'Confirm & Restore Now'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
