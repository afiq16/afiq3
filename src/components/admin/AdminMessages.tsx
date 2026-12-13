import React, { useState } from 'react'
import type { ContactMessage } from '../../types'
import { markMessageRead, deleteMessage, clearAllMessages } from '../../services/dbService'
import { sound } from '../../utils/sound'
import {
  Mail,
  MailOpen,
  Trash2,
  Reply,
  CheckCircle2,
  Inbox,
} from 'lucide-react'

interface AdminMessagesProps {
  messages: ContactMessage[]
  onRefresh: () => void
}

export const AdminMessages: React.FC<AdminMessagesProps> = ({ messages, onRefresh }) => {
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [showPurgeModal, setShowPurgeModal] = useState(false)
  const [isPurging, setIsPurging] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const unreadCount = messages.filter((m) => !m.read).length

  const filteredMessages = messages.filter((m) => {
    if (filter === 'unread') return !m.read
    return true
  })

  const handleToggleRead = async (msg: ContactMessage) => {
    sound.playClick()
    try {
      await markMessageRead(msg.id, !msg.read)
      onRefresh()
    } catch (err: any) {
      alert(`Error updating message: ${err.message}`)
    }
  }

  const handleDelete = async (id: string) => {
    sound.playClick()
    try {
      await deleteMessage(id)
      setDeleteConfirmId(null)
      sound.playSuccess()
      setToastMessage('Transmission deleted.')
      onRefresh()
      setTimeout(() => setToastMessage(null), 3000)
    } catch (err: any) {
      alert(`Error deleting message: ${err.message}`)
    }
  }

  const handlePurgeAll = async () => {
    sound.playClick()
    setIsPurging(true)
    try {
      const count = await clearAllMessages()
      sound.playSuccess()
      setToastMessage(`All ${count} message(s) and chat records permanently wiped.`)
      setShowPurgeModal(false)
      onRefresh()
      setTimeout(() => setToastMessage(null), 4000)
    } catch (err: any) {
      alert(`Error purging messages: ${err.message}`)
    } finally {
      setIsPurging(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Mail className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Direct Transmissions Inbox</h2>
          </div>
          <p className="text-xs text-slate-400">
            Messages and inquiries received directly through your portfolio contact interface.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <span className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold flex items-center gap-1.5 animate-pulse">
              <Mail className="w-3.5 h-3.5" />
              <span>{unreadCount} Unread Inquiries</span>
            </span>
          )}

          {messages.length > 0 && (
            <button
              onClick={() => {
                sound.playClick()
                setShowPurgeModal(true)
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(244,63,94,0.15)]"
              title="Delete all messages"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Clear All Messages</span>
            </button>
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
            setFilter('all')
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
            filter === 'all'
              ? 'bg-cyan-500/20 text-cyan-300 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span>All Messages ({messages.length})</span>
        </button>

        <button
          onClick={() => {
            sound.playClick()
            setFilter('unread')
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5 cursor-pointer ${
            filter === 'unread'
              ? 'bg-cyan-500/20 text-cyan-300 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span>Unread</span>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-cyan-500/30 text-cyan-200 font-bold">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Messages List */}
      {filteredMessages.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#080d1a]/50 border border-dashed border-white/10 space-y-3">
          <Inbox className="w-10 h-10 mx-auto text-slate-600" />
          <h3 className="text-sm font-semibold text-white">Inbox Clean</h3>
          <p className="text-xs text-slate-400">
            {filter === 'unread'
              ? 'No unread transmissions currently waiting.'
              : 'No contact messages recorded yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMessages.map((msg) => (
            <div
              key={msg.id}
              className={`p-6 rounded-2xl bg-[#080d1a]/80 border transition-all ${
                !msg.read
                  ? 'border-cyan-500/40 shadow-lg shadow-cyan-950/20 bg-gradient-to-r from-cyan-950/20 to-transparent'
                  : 'border-white/10 opacity-75'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base font-bold text-white">{msg.name}</h3>
                    {!msg.read && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase">
                        New Transmission
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-mono text-cyan-400">
                    <a href={`mailto:${msg.email}`} className="hover:underline">
                      {msg.email}
                    </a>
                  </p>

                  {msg.subject && (
                    <p className="text-xs font-mono text-slate-300 font-semibold pt-1">
                      Subject: {msg.subject}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleRead(msg)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                    title={msg.read ? 'Mark as Unread' : 'Mark as Read'}
                  >
                    {msg.read ? <Mail className="w-4 h-4 text-slate-400" /> : <MailOpen className="w-4 h-4 text-cyan-400" />}
                    <span>{msg.read ? 'Unread' : 'Mark Read'}</span>
                  </button>

                  <a
                    href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(
                      msg.subject || 'Portfolio Inquiry'
                    )}`}
                    className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </a>

                  {deleteConfirmId === msg.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(msg.id)}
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
                      onClick={() => setDeleteConfirmId(msg.id)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Delete Message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Message Content Body */}
              <div className="p-4 rounded-xl bg-black/40 border border-white/5 text-xs text-slate-200 font-sans leading-relaxed whitespace-pre-wrap">
                {msg.message}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Global Purge Modal */}
      {showPurgeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-[#0b0e24] border border-rose-500/50 p-6 space-y-4 shadow-[0_0_60px_rgba(244,63,94,0.35)]">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-rose-400 animate-pulse" />
              </div>
              <div>
                <h3 className="font-display font-bold text-white text-base">
                  Purge All Messages &amp; Chats?
                </h3>
                <p className="text-xs text-rose-300/80 font-mono">
                  Permanent Database Clean
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to delete all messages? This action cannot be undone and will permanently wipe all visitor transmissions and chat conversations.
            </p>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowPurgeModal(false)}
                disabled={isPurging}
                className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-mono hover:bg-white/10 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePurgeAll}
                disabled={isPurging}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold shadow-[0_0_20px_rgba(244,63,94,0.5)] transition-all flex items-center gap-2 cursor-pointer"
              >
                {isPurging ? (
                  <span>Wiping All...</span>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete All Messages</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
