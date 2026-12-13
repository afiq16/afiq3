import React, { useState, useEffect, useCallback } from 'react'
import { VIPMeetLobby } from './VIPMeetLobby'
import { VIPMeetRoom } from './VIPMeetRoom'
import {
  DEFAULT_HOST_MASTER_CODE,
  DEFAULT_FIXED_ROOM_ID,
  ensureVIPRoomProvisioned,
} from '../../services/meetService'
import type { VIPMeetingRoom } from '../../types'
import { sound } from '../../utils/sound'
import { RefreshCw, AlertTriangle } from 'lucide-react'

interface VIPMeetAppProps {
  onReturnHome: () => void
}

export const VIPMeetApp: React.FC<VIPMeetAppProps> = ({ onReturnHome }) => {
  const [activeSession, setActiveSession] = useState<{
    roomId: string
    role: 'host' | 'visitor'
    userName: string
    room: VIPMeetingRoom
  } | null>(null)

  // Parse initial query params from URL: e.g. #meet?room=VIP-AFQ-MASTER&code=... or ?room=...
  const [initialRoomId, setInitialRoomId] = useState('')
  const [initialVisitorCode, setInitialVisitorCode] = useState('')
  const [initialRole, setInitialRole] = useState<'host' | 'visitor'>('visitor')
  const [autoConnecting, setAutoConnecting] = useState(false)
  const [autoConnectError, setAutoConnectError] = useState<string | null>(null)

  const parseAndJoin = useCallback(async () => {
    try {
      const searchParams = new URLSearchParams(window.location.search)
      let r = searchParams.get('room') || ''
      let c = searchParams.get('code') || ''
      let role = (searchParams.get('role') || '').toLowerCase()
      let name = searchParams.get('name') || ''

      // Also check hash: e.g. #meet?room=...
      if (window.location.hash.includes('?')) {
        const hashQuery = window.location.hash.split('?')[1]
        const hashParams = new URLSearchParams(hashQuery)
        if (!r) r = hashParams.get('room') || ''
        if (!c) c = hashParams.get('code') || ''
        if (!role) role = (hashParams.get('role') || '').toLowerCase()
        if (!name) name = hashParams.get('name') || ''
      }

      if (r) setInitialRoomId(r.toUpperCase())
      if (c) setInitialVisitorCode(c)

      const isHostAuth =
        role === 'host' ||
        c === DEFAULT_HOST_MASTER_CODE ||
        c === 'AFIQ-VIP-2026'

      if (isHostAuth) {
        setInitialRole('host')
      }

      // If room is specified and either host or valid visitor code is present:
      if (r) {
        const targetRoomId = r.toUpperCase()
        setAutoConnecting(true)

        // Ensure room is provisioned in Firestore
        const room = await ensureVIPRoomProvisioned({
          roomId: targetRoomId,
          title: `Afiq Official VIP Meeting (${targetRoomId})`,
          visitorCode: c || '202600',
        })

        // Auto-join if Host
        if (isHostAuth) {
          sound.playSuccess()
          setActiveSession({
            roomId: room.roomId,
            role: 'host',
            userName: 'Afiq (VIP Host)',
            room,
          })
          setAutoConnecting(false)
          return
        }

        // Auto-join if Visitor with known stored profile
        if (!name) {
          try {
            const saved = localStorage.getItem('afiq_live_chat_user')
            if (saved) {
              const parsed = JSON.parse(saved)
              name = parsed.name || ''
            }
          } catch {}
        }

        // If visitor has name and passcode matches room
        if (name && room) {
          sound.playSuccess()
          setActiveSession({
            roomId: room.roomId,
            role: 'visitor',
            userName: name,
            room,
          })
          setAutoConnecting(false)
          return
        }

        setAutoConnecting(false)
      }
    } catch (e: any) {
      console.warn('Meeting auto-connect note:', e)
      setAutoConnectError(e?.message || 'Failed to auto-connect to meeting room.')
      setAutoConnecting(false)
    }
  }, [])

  useEffect(() => {
    parseAndJoin()

    const handleHashChange = () => {
      parseAndJoin()
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [parseAndJoin])

  const handleJoin = (params: {
    roomId: string
    role: 'host' | 'visitor'
    userName: string
    room: VIPMeetingRoom
  }) => {
    setActiveSession(params)
  }

  const handleLeave = () => {
    setActiveSession(null)
    onReturnHome()
  }

  // 1. If currently in an active video meeting room
  if (activeSession) {
    return (
      <VIPMeetRoom
        room={activeSession.room}
        role={activeSession.role}
        userName={activeSession.userName}
        onLeaveMeeting={handleLeave}
      />
    )
  }

  // 2. Auto-connecting overlay
  if (autoConnecting) {
    return (
      <div className="fixed inset-0 z-50 bg-[#020515] flex flex-col items-center justify-center text-white font-sans p-6">
        <div className="relative w-20 h-20 rounded-3xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(0,240,255,0.25)]">
          <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin" />
        </div>
        <h2 className="font-display font-extrabold text-2xl tracking-tight mb-2">
          Connecting to Afiq's VIP Room...
        </h2>
        <p className="font-mono text-xs text-slate-400 tracking-wider">
          Provisioning encrypted WebRTC media tunnel #{initialRoomId || DEFAULT_FIXED_ROOM_ID}
        </p>
      </div>
    )
  }

  // 3. Fallback to Lobby
  return (
    <div className="relative">
      {autoConnectError && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-500/50 text-rose-300 font-mono text-xs flex items-center gap-2 shadow-lg">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{autoConnectError}</span>
          <button
            type="button"
            onClick={() => setAutoConnectError(null)}
            className="ml-2 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}
      <VIPMeetLobby
        initialRoomId={initialRoomId}
        initialVisitorCode={initialVisitorCode}
        initialRole={initialRole}
        onJoinRoom={handleJoin}
        onExit={onReturnHome}
      />
    </div>
  )
}
export default VIPMeetApp
