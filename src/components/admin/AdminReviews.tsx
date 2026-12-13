import React, { useState } from 'react'
import type { VisitorReview } from '../../types'
import { updateReviewStatus, deleteReview } from '../../services/dbService'
import { sound } from '../../utils/sound'
import {
  Star,
  CheckCircle2,
  XCircle,
  Trash2,
  Clock,
  MessageSquare,
} from 'lucide-react'

interface AdminReviewsProps {
  reviews: VisitorReview[]
  onRefresh: () => void
}

export const AdminReviews: React.FC<AdminReviewsProps> = ({ reviews, onRefresh }) => {
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending')
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const pendingCount = reviews.filter((r) => r.status === 'pending').length
  const approvedCount = reviews.filter((r) => r.status === 'approved').length
  const rejectedCount = reviews.filter((r) => r.status === 'rejected').length

  const filteredReviews = reviews.filter((r) => {
    if (filter === 'all') return true
    return r.status === filter
  })

  const handleSetStatus = async (id: string, status: 'approved' | 'rejected' | 'pending') => {
    setLoadingId(id)
    sound.playClick()
    try {
      await updateReviewStatus(id, status)
      sound.playSuccess()
      setToastMessage(`Review marked as ${status}.`)
      onRefresh()
      setTimeout(() => setToastMessage(null), 3000)
    } catch (err: any) {
      alert(`Error updating review status: ${err.message}`)
    } finally {
      setLoadingId(null)
    }
  }

  const handleDelete = async (id: string) => {
    sound.playClick()
    try {
      await deleteReview(id)
      setDeleteConfirmId(null)
      sound.playSuccess()
      setToastMessage('Review deleted.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3000)
    } catch (err: any) {
      alert(`Error deleting review: ${err.message}`)
    }
  }

  const handleDeleteAll = async () => {
    sound.playClick()
    try {
      setSaving(true)
      for (const r of reviews) {
        if (r.id) {
          await deleteReview(r.id)
        }
      }
      setConfirmDeleteAll(false)
      sound.playSuccess()
      setToastMessage('All reviews deleted from database.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3500)
    } catch (err: any) {
      alert(`Error deleting all reviews: ${err.message}`)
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
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            <h2 className="text-xl font-bold text-white">Visitor Reviews Moderation</h2>
          </div>
          <p className="text-xs text-slate-400">
            Moderate endorsements and feedback submitted by portfolio visitors before they appear publicly.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {reviews.length > 0 && (
            confirmDeleteAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDeleteAll}
                  disabled={saving}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold cursor-pointer transition-all"
                >
                  Confirm Delete All ({reviews.length})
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
                title="Delete all reviews from database"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Reviews</span>
              </button>
            )
          )}

          {pendingCount > 0 && (
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold flex items-center gap-1.5 animate-pulse">
              <Clock className="w-3.5 h-3.5" />
              <span>{pendingCount} Pending Moderation</span>
            </span>
          )}
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1 rounded-xl bg-black/40 border border-white/10 w-fit">
        <button
          onClick={() => {
            sound.playClick()
            setFilter('pending')
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-2 cursor-pointer ${
            filter === 'pending'
              ? 'bg-amber-500/20 text-amber-300 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span>Pending</span>
          {pendingCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500/30 text-amber-200">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={() => {
            sound.playClick()
            setFilter('approved')
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-2 cursor-pointer ${
            filter === 'approved'
              ? 'bg-emerald-500/20 text-emerald-300 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span>Approved</span>
          <span className="text-[10px] text-slate-500">({approvedCount})</span>
        </button>

        <button
          onClick={() => {
            sound.playClick()
            setFilter('rejected')
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-2 cursor-pointer ${
            filter === 'rejected'
              ? 'bg-rose-500/20 text-rose-300 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span>Rejected</span>
          <span className="text-[10px] text-slate-500">({rejectedCount})</span>
        </button>

        <button
          onClick={() => {
            sound.playClick()
            setFilter('all')
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
            filter === 'all'
              ? 'bg-white/10 text-white font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span>All ({reviews.length})</span>
        </button>
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#080d1a]/50 border border-dashed border-white/10 space-y-3">
          <MessageSquare className="w-10 h-10 mx-auto text-slate-600" />
          <h3 className="text-sm font-semibold text-white">No Reviews in "{filter}"</h3>
          <p className="text-xs text-slate-400">
            {filter === 'pending'
              ? 'All visitor reviews have been reviewed and moderated.'
              : 'No entries currently matching this status.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReviews.map((r) => (
            <div
              key={r.id}
              className={`p-5 rounded-2xl bg-[#080d1a]/80 border transition-all flex flex-col justify-between ${
                r.status === 'pending'
                  ? 'border-amber-500/40 shadow-lg shadow-amber-950/20'
                  : r.status === 'approved'
                  ? 'border-emerald-500/30'
                  : 'border-white/5 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider ${
                      r.status === 'approved'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : r.status === 'pending'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed italic mb-4 font-sans">
                  "{r.comment}"
                </p>

                <div className="flex items-center justify-between text-xs pt-3 border-t border-white/5">
                  <div>
                    <h4 className="font-bold text-white">{r.name}</h4>
                    {r.roleOrAffiliation && (
                      <p className="text-[11px] font-mono text-slate-400">{r.roleOrAffiliation}</p>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-mono text-slate-500">{r.date}</span>
                    {r.website && (
                      <a
                        href={r.website}
                        target="_blank"
                        rel="noreferrer"
                        className="block text-[11px] font-mono text-cyan-400 hover:underline"
                      >
                        Visit Link &rarr;
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {r.status !== 'approved' && (
                    <button
                      onClick={() => handleSetStatus(r.id, 'approved')}
                      disabled={loadingId === r.id}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-mono text-xs flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {r.status !== 'rejected' && (
                    <button
                      onClick={() => handleSetStatus(r.id, 'rejected')}
                      disabled={loadingId === r.id}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-mono text-xs flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}
                </div>

                {deleteConfirmId === r.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDelete(r.id)}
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
                    onClick={() => setDeleteConfirmId(r.id)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                    title="Delete Review"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
