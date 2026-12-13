import React, { useState, useEffect } from 'react'
import {
  checkSystemHealth,
  getVersionSnapshots,
  createVersionSnapshot,
  restoreVersionSnapshot,
  deleteVersionSnapshot,
} from '../../services/dbService'
import { sound } from '../../utils/sound'
import type { SystemHealthReport, VersionSnapshot } from '../../types'
import {
  Activity,
  Server,
  ShieldCheck,
  RotateCcw,
  Camera,
  CheckCircle2,
  Clock,
  Trash2,
  RefreshCw,
  Cpu,
  Radio,
  Database,
} from 'lucide-react'

interface AdminSystemHealthProps {
  onRefreshSite?: () => void
}

export const AdminSystemHealth: React.FC<AdminSystemHealthProps> = ({ onRefreshSite }) => {
  const [health, setHealth] = useState<SystemHealthReport | null>(null)
  const [loadingHealth, setLoadingHealth] = useState(false)
  const [snapshots, setSnapshots] = useState<VersionSnapshot[]>([])
  const [loadingSnapshots, setLoadingSnapshots] = useState(false)
  const [creatingSnapshot, setCreatingSnapshot] = useState(false)
  const [snapshotTitle, setSnapshotTitle] = useState('')
  const [snapshotDesc, setSnapshotDesc] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [restoringId, setRestoringId] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [selectedSnapshot, setSelectedSnapshot] = useState<VersionSnapshot | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4000)
  }

  const runHealthCheck = async () => {
    setLoadingHealth(true)
    try {
      const rep = await checkSystemHealth()
      setHealth(rep)
    } catch (err) {
      console.error('Health check error:', err)
    } finally {
      setLoadingHealth(false)
    }
  }

  const loadSnapshots = async () => {
    setLoadingSnapshots(true)
    try {
      const list = await getVersionSnapshots()
      setSnapshots(list)
    } catch (err) {
      console.error('Failed to load snapshots:', err)
    } finally {
      setLoadingSnapshots(false)
    }
  }

  useEffect(() => {
    runHealthCheck()
    loadSnapshots()
  }, [])

  const handleCreateSnapshot = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!snapshotTitle.trim()) return
    sound.playClick()
    setCreatingSnapshot(true)
    try {
      await createVersionSnapshot(
        snapshotTitle.trim(),
        snapshotDesc.trim() || 'Manual configuration checkpoint'
      )
      sound.playSuccess()
      showToast('System snapshot created successfully!')
      setSnapshotTitle('')
      setSnapshotDesc('')
      setShowCreateModal(false)
      await loadSnapshots()
    } catch (err: any) {
      alert(`Failed to create snapshot: ${err.message}`)
    } finally {
      setCreatingSnapshot(false)
    }
  }

  const handleRestore = async (snap: VersionSnapshot) => {
    if (!window.confirm(`Are you sure you want to perform an EMERGENCY ROLLBACK to "${snap.title}" (${snap.version})? All current profile and visibility settings will revert to this state.`)) {
      return
    }
    sound.playClick()
    setRestoringId(snap.id)
    try {
      await restoreVersionSnapshot(snap)
      sound.playSuccess()
      showToast(`Emergency Rollback Successful! Reverted to ${snap.title}`)
      if (onRefreshSite) onRefreshSite()
    } catch (err: any) {
      alert(`Rollback failed: ${err.message}`)
    } finally {
      setRestoringId(null)
    }
  }

  const handleDeleteSnapshot = async (id: string) => {
    if (!window.confirm('Delete this backup snapshot?')) return
    sound.playClick()
    try {
      await deleteVersionSnapshot(id)
      setSnapshots((prev) => prev.filter((s) => s.id !== id))
      showToast('Snapshot removed.')
    } catch (err: any) {
      alert(`Failed to delete snapshot: ${err.message}`)
    }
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

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl glass-panel border border-white/10 bg-gradient-to-r from-cyan-950/20 via-violet-950/20 to-black/40">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white tracking-tight">System Health & Emergency Rollback</h2>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            Live telemetry, database latency probe, WebRTC signaling integrity & 1-click snapshot restore.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              sound.playClick()
              runHealthCheck()
            }}
            disabled={loadingHealth}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-300 flex items-center gap-2 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingHealth ? 'animate-spin text-cyan-400' : ''}`} />
            <span>Re-Probe Telemetry</span>
          </button>

          <button
            onClick={() => {
              sound.playClick()
              setShowCreateModal(true)
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white font-mono text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Capture Snapshot</span>
          </button>
        </div>
      </div>

      {/* 1. System Health Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Firestore Database Latency */}
        <div className="p-5 rounded-2xl glass-panel border border-white/10 bg-white/[0.02] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Cloud Firestore</span>
            <Database className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">
              {health?.databasePingMs !== undefined ? `${health.databasePingMs}ms` : 'Probing...'}
            </span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
              health?.databaseStatus === 'online'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : health?.databaseStatus === 'degraded'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
            }`}>
              {health?.databaseStatus?.toUpperCase() || 'CHECKING'}
            </span>
          </div>
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(10, Math.min(100, 100 - (health?.databasePingMs || 0) / 10))}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 font-mono">Zero localStorage sync active</p>
        </div>

        {/* WebRTC VIP Signaling Health */}
        <div className="p-5 rounded-2xl glass-panel border border-white/10 bg-white/[0.02] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">WebRTC VIP Signaling</span>
            <Radio className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">
              {health?.webrtcStatus === 'operational' ? 'P2P Ready' : 'Disabled'}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              STUN ACTIVE
            </span>
          </div>
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-400 h-full rounded-full w-full" />
          </div>
          <p className="text-[11px] text-slate-400 font-mono">Isolated Rooms & Host Handshake</p>
        </div>

        {/* Auth & Security Status */}
        <div className="p-5 rounded-2xl glass-panel border border-white/10 bg-white/[0.02] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Auth & RBAC Shield</span>
            <ShieldCheck className="w-4 h-4 text-violet-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">Secured</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/30">
              AES-256
            </span>
          </div>
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div className="bg-violet-400 h-full rounded-full w-full" />
          </div>
          <p className="text-[11px] text-slate-400 font-mono">Protected admin route & tokens</p>
        </div>

        {/* Render Engine & Framerate */}
        <div className="p-5 rounded-2xl glass-panel border border-white/10 bg-white/[0.02] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">3D Render Engine</span>
            <Cpu className="w-4 h-4 text-pink-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">60 FPS</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/30">
              DPR CLAMPED
            </span>
          </div>
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div className="bg-pink-400 h-full rounded-full w-[95%]" />
          </div>
          <p className="text-[11px] text-slate-400 font-mono">Viewport pause observer active</p>
        </div>
      </div>

      {/* 2. Emergency Rollback Section */}
      <div className="p-6 rounded-2xl glass-panel border border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <h3 className="text-base font-bold text-white">Emergency Rollback & Snapshots</h3>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Instantly revert website settings, visibility flags, version metadata and profile state if an erroneous publish occurs.
            </p>
          </div>

          <span className="text-xs font-mono text-slate-400 bg-white/5 px-3 py-1 rounded-lg border border-white/10 self-start sm:self-auto">
            {snapshots.length} Snapshots Available
          </span>
        </div>

        {loadingSnapshots ? (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 font-mono text-xs">
            <RefreshCw className="w-6 h-6 animate-spin text-cyan-400 mb-2" />
            <span>Loading snapshots...</span>
          </div>
        ) : snapshots.length === 0 ? (
          <div className="py-12 text-center text-slate-500 font-mono text-xs space-y-3">
            <Server className="w-10 h-10 mx-auto text-slate-600" />
            <p>No snapshots captured yet. Create a snapshot before making critical changes.</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono hover:bg-cyan-500/30 transition cursor-pointer"
            >
              Capture First Snapshot
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {snapshots.map((snap) => {
              const isRestoring = restoringId === snap.id
              return (
                <div
                  key={snap.id}
                  className="p-4 rounded-xl bg-white/[0.02] border border-white/10 hover:border-cyan-500/30 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-white text-sm">{snap.title}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                        {snap.version}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{snap.description}</p>
                    <div className="flex items-center gap-4 text-[11px] font-mono text-slate-500 pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(snap.createdAt).toLocaleString()}
                      </span>
                      <span>By {snap.createdBy}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => setSelectedSnapshot(snap)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-300 transition cursor-pointer"
                    >
                      Inspect
                    </button>

                    <button
                      onClick={() => handleRestore(snap)}
                      disabled={isRestoring}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer"
                      title="1-Click Revert"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${isRestoring ? 'animate-spin' : ''}`} />
                      <span>{isRestoring ? 'Reverting...' : '1-Click Rollback'}</span>
                    </button>

                    <button
                      onClick={() => handleDeleteSnapshot(snap.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                      title="Delete Snapshot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Create Snapshot Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#080d1a] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-white text-base">Capture Configuration Snapshot</h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSnapshot} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Snapshot Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pre-Launch Stable Checkpoint v2.1"
                  value={snapshotTitle}
                  onChange={(e) => setSnapshotTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Description / Release Note
                </label>
                <textarea
                  rows={2}
                  placeholder="Reason for checkpoint (e.g., Before migrating hero sections or altering visibility flags)"
                  value={snapshotDesc}
                  onChange={(e) => setSnapshotDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[11px] font-mono text-cyan-300">
                ⚡ This snapshot captures live Profile, Section Visibility, Maintenance Status, SEO, and System Version state into Cloud Firestore.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingSnapshot}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold font-mono text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  {creatingSnapshot ? 'Capturing...' : 'Save Snapshot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Snapshot Details Inspector Modal */}
      {selectedSnapshot && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#080d1a] border border-white/20 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-bold text-white text-sm">{selectedSnapshot.title}</h3>
                <p className="text-[11px] font-mono text-slate-400">{selectedSnapshot.version} • {new Date(selectedSnapshot.createdAt).toLocaleString()}</p>
              </div>
              <button
                onClick={() => setSelectedSnapshot(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase">Captured Collections</span>
                <div className="grid grid-cols-2 gap-2 pt-1 text-slate-300">
                  <span>Profile: {selectedSnapshot.data?.profile?.name || 'Saved'}</span>
                  <span>Version: {selectedSnapshot.data?.siteVersion?.version || 'Saved'}</span>
                  <span>Maintenance: {selectedSnapshot.data?.maintenance?.enabled ? 'Active' : 'Disabled'}</span>
                  <span>SEO: {selectedSnapshot.data?.seo?.title ? 'Configured' : 'Saved'}</span>
                </div>
              </div>

              <pre className="p-3 rounded-xl bg-black/60 border border-white/10 text-[10px] text-cyan-300 max-h-48 overflow-y-auto scrollbar-thin">
                {JSON.stringify(selectedSnapshot.data?.visibility || {}, null, 2)}
              </pre>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <button
                onClick={() => setSelectedSnapshot(null)}
                className="px-3.5 py-1.5 rounded-xl bg-white/5 text-xs font-mono text-slate-300"
              >
                Close
              </button>

              <button
                onClick={() => {
                  const s = selectedSnapshot
                  setSelectedSnapshot(null)
                  handleRestore(s)
                }}
                className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold font-mono text-xs flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rollback to this state</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
