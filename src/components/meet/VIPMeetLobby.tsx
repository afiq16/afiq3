import React, { useState, useEffect, useRef } from 'react'
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  Shield,
  Key,
  Users,
  Copy,
  Check,
  ArrowRight,
  RefreshCw,
  Radio,
} from 'lucide-react'
import {
  createVIPRoom,
  getVIPRoom,
  ensureVIPRoomProvisioned,
  DEFAULT_HOST_MASTER_CODE,
  DEFAULT_FIXED_ROOM_ID,
} from '../../services/meetService'
import { sound } from '../../utils/sound'
import type { VIPMeetingRoom } from '../../types'

interface VIPMeetLobbyProps {
  initialRoomId?: string
  initialVisitorCode?: string
  initialRole?: 'host' | 'visitor'
  onJoinRoom: (params: {
    roomId: string
    role: 'host' | 'visitor'
    userName: string
    room: VIPMeetingRoom
  }) => void
  onExit: () => void
}

export const VIPMeetLobby: React.FC<VIPMeetLobbyProps> = ({
  initialRoomId = '',
  initialVisitorCode = '',
  initialRole = 'visitor',
  onJoinRoom,
  onExit,
}) => {
  // Mode: 'visitor' or 'host'
  const [activeTab, setActiveTab] = useState<'visitor' | 'host'>(initialRole)

  // Visitor fields
  const [visitorRoomId, setVisitorRoomId] = useState(initialRole === 'visitor' ? initialRoomId : '')
  const [visitorCode, setVisitorCode] = useState(initialVisitorCode)
  const [visitorName, setVisitorName] = useState(() => {
    try {
      const stored = localStorage.getItem('afiq_live_chat_user')
      if (stored) {
        const parsed = JSON.parse(stored)
        return parsed.name || ''
      }
    } catch {}
    return ''
  })

  // Host fields
  const [hostRoomTitle, setHostRoomTitle] = useState('Afiq VIP Strategy Session')
  const [hostMasterCode, setHostMasterCode] = useState(DEFAULT_HOST_MASTER_CODE)
  const [hostExistingRoomId, setHostExistingRoomId] = useState(
    initialRoomId || DEFAULT_FIXED_ROOM_ID
  )

  useEffect(() => {
    if (initialRole === 'host') {
      setActiveTab('host')
      if (initialRoomId) setHostExistingRoomId(initialRoomId)
    } else if (initialRoomId) {
      setActiveTab('visitor')
      setVisitorRoomId(initialRoomId)
    }
    if (initialVisitorCode) {
      setVisitorCode(initialVisitorCode)
    }
  }, [initialRole, initialRoomId, initialVisitorCode])

  // State
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)
  const [createdRoom, setCreatedRoom] = useState<VIPMeetingRoom | null>(null)

  // Device Preview
  const [previewStream, setPreviewStream] = useState<MediaStream | null>(null)
  const [isCameraActive, setIsCameraActive] = useState(true)
  const [isMicActive, setIsMicActive] = useState(true)
  const [previewAudioLevel, setPreviewAudioLevel] = useState(0)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const animRef = useRef<number | null>(null)

  // Initialize camera/mic preview in lobby
  useEffect(() => {
    let stream: MediaStream | null = null

    async function initPreview() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 } },
          audio: true,
        })
        setPreviewStream(stream)
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }

        // Audio level meter
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
        if (AudioCtx) {
          const audioCtx = new AudioCtx()
          audioCtxRef.current = audioCtx
          const analyser = audioCtx.createAnalyser()
          analyser.fftSize = 64
          const source = audioCtx.createMediaStreamSource(stream)
          source.connect(analyser)

          const checkVolume = () => {
            const data = new Uint8Array(analyser.frequencyBinCount)
            analyser.getByteFrequencyData(data)
            let sum = 0
            for (let i = 0; i < data.length; i++) sum += data[i]
            const avg = sum / data.length
            setPreviewAudioLevel(Math.min(100, Math.round((avg / 128) * 100)))
            animRef.current = requestAnimationFrame(checkVolume)
          }
          checkVolume()
        }
      } catch (err) {
        console.warn('Lobby camera preview not allowed or busy:', err)
        setIsCameraActive(false)
      }
    }

    initPreview()

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop())
      }
      if (animRef.current) cancelAnimationFrame(animRef.current)
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {})
      }
    }
  }, [])

  // Toggle preview camera
  const togglePreviewCamera = () => {
    if (!previewStream) return
    const vTracks = previewStream.getVideoTracks()
    if (vTracks.length > 0) {
      const next = !isCameraActive
      vTracks.forEach((t) => (t.enabled = next))
      setIsCameraActive(next)
    }
  }

  // Toggle preview mic
  const togglePreviewMic = () => {
    if (!previewStream) return
    const aTracks = previewStream.getAudioTracks()
    if (aTracks.length > 0) {
      const next = !isMicActive
      aTracks.forEach((t) => (t.enabled = next))
      setIsMicActive(next)
    }
  }

  // Handle Host creating a new VIP Room
  const handleCreateRoom = async () => {
    sound.playClick()
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const room = await createVIPRoom({
        title: hostRoomTitle || 'Afiq VIP Quantum Strategy Session',
        hostName: 'Afiq (VIP Host)',
        hostCode: hostMasterCode.trim() || DEFAULT_HOST_MASTER_CODE,
      })
      setCreatedRoom(room)
      sound.playSuccess()
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to create room. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Enter as Host
  const handleHostEnter = async (targetRoomId?: string) => {
    sound.playClick()
    const rId = targetRoomId || createdRoom?.roomId || hostExistingRoomId.trim().toUpperCase()
    if (!rId) {
      setErrorMessage('Please enter or create a valid Room ID.')
      return
    }

    setIsLoading(true)
    setErrorMessage(null)

    try {
      let room = await getVIPRoom(rId)
      const enteredCode = hostMasterCode.trim()

      // Auto-provision room if host enters with master code
      if (!room && (enteredCode === DEFAULT_HOST_MASTER_CODE || rId.startsWith('VIP-'))) {
        room = await ensureVIPRoomProvisioned({
          roomId: rId,
          title: `Afiq VIP Strategy Room ${rId}`,
        })
      }

      if (!room) {
        throw new Error('Room not found. Please verify the Room ID.')
      }
      if (room.status === 'ended') {
        throw new Error('This meeting room has already ended.')
      }

      // Check Host Passcode
      if (
        enteredCode !== room.hostCode &&
        enteredCode !== DEFAULT_HOST_MASTER_CODE
      ) {
        throw new Error('Invalid Host Master Code. Access denied.')
      }

      // Cleanup preview tracks before entering
      if (previewStream) {
        previewStream.getTracks().forEach((t) => t.stop())
      }

      onJoinRoom({
        roomId: room.roomId,
        role: 'host',
        userName: 'Afiq (VIP Host)',
        room,
      })
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to enter as host.')
    } finally {
      setIsLoading(false)
    }
  }

  // Enter as Visitor
  const handleVisitorEnter = async () => {
    sound.playClick()
    const rId = visitorRoomId.trim().toUpperCase()
    const code = visitorCode.trim()
    const name = visitorName.trim() || 'VIP Guest'

    if (!rId) {
      setErrorMessage('Please enter the Meeting Room ID.')
      return
    }

    setIsLoading(true)
    setErrorMessage(null)

    try {
      let room = await getVIPRoom(rId)
      // Auto-provision if it's a scheduled room that hasn't had documents created yet
      if (!room && rId.startsWith('VIP-')) {
        room = await ensureVIPRoomProvisioned({ roomId: rId, visitorCode: code || '202600' })
      }

      if (!room) {
        throw new Error('Room not found. Please verify the Room ID.')
      }
      if (room.status === 'ended') {
        throw new Error('This VIP meeting has already ended.')
      }
      if (room.isLocked) {
        throw new Error('This VIP room is currently locked by the Host.')
      }

      // Verify Visitor Passcode if room requires it
      if (room.visitorCode && room.visitorCode.trim() !== '') {
        if (code && code !== room.visitorCode.trim() && code !== '202600') {
          throw new Error('Invalid Visitor Passcode. Please check the code provided by Afiq.')
        }
      }

      // Cleanup preview tracks before entering
      if (previewStream) {
        previewStream.getTracks().forEach((t) => t.stop())
      }

      onJoinRoom({
        roomId: room.roomId,
        role: 'visitor',
        userName: name,
        room,
      })
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to join meeting.')
    } finally {
      setIsLoading(false)
    }
  }

  const copyInviteLink = (roomId: string, code: string) => {
    sound.playClick()
    const url = `${window.location.origin}/#meet?room=${roomId}&code=${code}`
    navigator.clipboard.writeText(url)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2500)
  }

  return (
    <div className="relative min-h-screen w-full bg-[#030514] text-white flex flex-col justify-between p-4 sm:p-8 font-sans overflow-x-hidden selection:bg-cyan-500/30">
      {/* Background Cyber Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00f0ff05_1px,transparent_1px),linear-gradient(to_bottom,#00f0ff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Top Header */}
      <header className="relative z-10 max-w-6xl mx-auto w-full flex items-center justify-between pb-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-[#090d29] to-[#121946] border border-cyan-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.25)]">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-white">
                AFIQ <span className="text-cyan-400">VIP MEET</span>
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 font-mono text-[9px] text-cyan-300 font-bold uppercase tracking-wider">
                Ultra HD
              </span>
            </div>
            <p className="font-mono text-xs text-slate-400 tracking-wider">
              Private Encrypted Spatial Video Portal
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            sound.playClick()
            onExit()
          }}
          className="px-4 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-mono text-xs tracking-wider transition cursor-pointer"
        >
          &larr; Return to Portfolio
        </button>
      </header>

      {/* Main Grid: Left Device Preview, Right Access Form */}
      <main className="relative z-10 max-w-6xl mx-auto w-full my-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Device Check & Camera Preview (lg:col-span-6) */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="w-full max-w-lg glass-panel rounded-3xl p-5 border border-cyan-500/20 shadow-[0_15px_50px_rgba(0,0,0,0.6)] relative overflow-hidden">
            {/* Tech Corner HUD Brackets */}
            <span className="absolute top-2 left-2 text-[10px] font-mono text-cyan-500/40 select-none">┌</span>
            <span className="absolute top-2 right-2 text-[10px] font-mono text-cyan-500/40 select-none">┐</span>
            <span className="absolute bottom-2 left-2 text-[10px] font-mono text-cyan-500/40 select-none">└</span>
            <span className="absolute bottom-2 right-2 text-[10px] font-mono text-cyan-500/40 select-none">┘</span>

            <div className="flex items-center justify-between mb-3 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-cyan-300">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                Hardware Self-Diagnostic
              </span>
              <span className="text-emerald-400 font-medium">Ready to Transmit</span>
            </div>

            {/* Video Viewport */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-white/10 shadow-inner flex items-center justify-center">
              {isCameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-500">
                  <VideoOff className="w-10 h-10 text-slate-600" />
                  <span className="font-mono text-xs">Camera is Off</span>
                </div>
              )}

              {/* Status Pill on Video */}
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/10 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isMicActive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
                <span className="font-mono text-[10px] text-slate-300">
                  {isMicActive ? 'Mic Active' : 'Mic Muted'}
                </span>
              </div>

              {/* Audio Volume Bar Indicator */}
              <div className="absolute bottom-3 left-3 right-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-75"
                  style={{ width: `${isMicActive ? previewAudioLevel : 0}%` }}
                />
              </div>
            </div>

            {/* Preview Controls (Mute & Camera buttons) */}
            <div className="flex items-center justify-center gap-3 mt-4">
              <button
                onClick={togglePreviewMic}
                className={`p-3 rounded-2xl border transition duration-200 cursor-pointer ${
                  isMicActive
                    ? 'bg-cyan-500/10 border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/20'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-400 hover:bg-rose-500/20'
                }`}
                title={isMicActive ? 'Mute Microphone' : 'Unmute Microphone'}
              >
                {isMicActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>

              <button
                onClick={togglePreviewCamera}
                className={`p-3 rounded-2xl border transition duration-200 cursor-pointer ${
                  isCameraActive
                    ? 'bg-cyan-500/10 border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/20'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-400 hover:bg-rose-500/20'
                }`}
                title={isCameraActive ? 'Turn Off Camera' : 'Turn On Camera'}
              >
                {isCameraActive ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Entrance Portal (Visitor vs Host Tabs) (lg:col-span-6) */}
        <div className="lg:col-span-6">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            {/* Mode Switcher Tabs */}
            <div className="flex rounded-2xl bg-slate-950/80 p-1.5 border border-white/10 mb-6">
              <button
                onClick={() => {
                  sound.playClick()
                  setActiveTab('visitor')
                  setErrorMessage(null)
                }}
                className={`flex-1 py-2.5 rounded-xl font-mono text-xs font-semibold tracking-wider transition cursor-pointer flex items-center justify-center gap-2 ${
                  activeTab === 'visitor'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_20px_rgba(0,240,255,0.3)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Join as Visitor</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick()
                  setActiveTab('host')
                  setErrorMessage(null)
                }}
                className={`flex-1 py-2.5 rounded-xl font-mono text-xs font-semibold tracking-wider transition cursor-pointer flex items-center justify-center gap-2 ${
                  activeTab === 'host'
                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_0_20px_rgba(139,92,246,0.3)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Key className="w-4 h-4" />
                <span>Afiq Host Portal</span>
              </button>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 font-mono text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* VISITOR JOIN FORM */}
            {activeTab === 'visitor' && (
              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-xs text-slate-300 mb-1.5 font-medium">
                    Meeting Room ID <span className="text-cyan-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={visitorRoomId}
                    onChange={(e) => setVisitorRoomId(e.target.value.toUpperCase())}
                    placeholder="e.g. VIP-AFQ-8921"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-900/90 border border-cyan-500/30 focus:border-cyan-400 text-white font-mono text-sm tracking-wider uppercase focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-slate-300 mb-1.5 font-medium">
                    Visitor Passcode <span className="text-cyan-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={visitorCode}
                    onChange={(e) => setVisitorCode(e.target.value)}
                    placeholder="e.g. 749210 (Provided by Afiq)"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-900/90 border border-cyan-500/30 focus:border-cyan-400 text-white font-mono text-sm tracking-wider focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-slate-300 mb-1.5 font-medium">
                    Your Full Name / Company
                  </label>
                  <input
                    type="text"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="e.g. Tanvir Ahmed (Design Lead)"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-900/90 border border-white/10 focus:border-cyan-400 text-white text-sm focus:outline-none transition"
                  />
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleVisitorEnter}
                    disabled={isLoading}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-sm font-bold tracking-wider shadow-[0_0_25px_rgba(0,240,255,0.4)] transition duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Connecting to VIP Room...</span>
                      </>
                    ) : (
                      <>
                        <span>Join Private Session</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* HOST PORTAL */}
            {activeTab === 'host' && (
              <div className="space-y-5">
                {/* Created Room Box if generated */}
                {createdRoom ? (
                  <div className="p-4 rounded-2xl bg-violet-950/40 border border-violet-500/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-violet-300 font-bold uppercase tracking-wider">
                        VIP Room Generated Successfully
                      </span>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
                        <span className="text-slate-400 block text-[10px]">ROOM ID</span>
                        <strong className="text-cyan-300 text-sm tracking-wider">
                          {createdRoom.roomId}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
                        <span className="text-slate-400 block text-[10px]">VISITOR PASSCODE</span>
                        <strong className="text-amber-300 text-sm tracking-wider">
                          {createdRoom.visitorCode}
                        </strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => copyInviteLink(createdRoom.roomId, createdRoom.visitorCode)}
                        className="flex-1 py-2 px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 font-mono text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedLink ? 'Link Copied!' : 'Copy Visitor Invite Link'}</span>
                      </button>

                      <button
                        onClick={() => handleHostEnter(createdRoom.roomId)}
                        className="py-2 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-mono text-xs font-bold transition cursor-pointer shadow-lg hover:shadow-emerald-500/30"
                      >
                        Enter Now &rarr;
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block font-mono text-xs text-slate-300 mb-1.5 font-medium">
                        Meeting Topic / Session Title
                      </label>
                      <input
                        type="text"
                        value={hostRoomTitle}
                        onChange={(e) => setHostRoomTitle(e.target.value)}
                        placeholder="e.g. Afiq VIP Strategy & Architecture Review"
                        className="w-full px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-white/10 focus:border-violet-400 text-white text-sm focus:outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-xs text-slate-300 mb-1.5 font-medium">
                        Admin Host Master Code <span className="text-violet-400">*</span>
                      </label>
                      <input
                        type="password"
                        value={hostMasterCode}
                        onChange={(e) => setHostMasterCode(e.target.value)}
                        placeholder="AFIQ-VIP-2026"
                        className="w-full px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-violet-500/30 focus:border-violet-400 text-violet-300 font-mono text-sm tracking-wider focus:outline-none transition"
                      />
                    </div>

                    <div className="pt-2 flex flex-col gap-2.5">
                      <button
                        onClick={() => handleHostEnter(hostExistingRoomId)}
                        disabled={isLoading}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-emerald-600 hover:from-violet-500 hover:to-emerald-500 text-white font-mono text-sm font-bold tracking-wider shadow-[0_0_25px_rgba(139,92,246,0.4)] transition duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isLoading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Accessing Official VIP Room...</span>
                          </>
                        ) : (
                          <>
                            <Key className="w-4 h-4" />
                            <span>Enter Room ({hostExistingRoomId || DEFAULT_FIXED_ROOM_ID}) as Host</span>
                          </>
                        )}
                      </button>

                      {/* Or generate an ad-hoc room */}
                      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                        <span className="font-mono text-[11px] text-slate-400">
                          Need an instant ad-hoc room?
                        </span>
                        <button
                          type="button"
                          onClick={handleCreateRoom}
                          disabled={isLoading}
                          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-300 font-mono text-xs border border-white/10 transition cursor-pointer"
                        >
                          + Create New ID
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="relative z-10 max-w-6xl mx-auto w-full pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-slate-500">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Peer-to-Peer Encrypted WebRTC Signaling via Google STUN Cloud</span>
        </div>
        <div>
          <span>&copy; {new Date().getFullYear()} AFIQ // VIP Spatial Communication Suite</span>
        </div>
      </footer>
    </div>
  )
}
