import React, { useState, useEffect, useRef } from 'react'
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  ScreenShare,
  Hand,
  Disc,
  MessageSquare,
  Users,
  Lock,
  Unlock,
  PhoneOff,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  Send,
  X,
  Share2,
  ShieldCheck,
  Radio,
  Crown,
  Volume2,
} from 'lucide-react'
import { useWebRTC } from '../../hooks/useWebRTC'
import { sound } from '../../utils/sound'
import type { VIPMeetingRoom } from '../../types'

interface VIPMeetRoomProps {
  room: VIPMeetingRoom
  role: 'host' | 'visitor'
  userName: string
  onLeaveMeeting: () => void
}

export const VIPMeetRoom: React.FC<VIPMeetRoomProps> = ({
  room: initialRoom,
  role,
  userName,
  onLeaveMeeting,
}) => {
  const [activeDrawer, setActiveDrawer] = useState<'chat' | 'participants' | null>(null)
  const [chatInput, setChatInput] = useState('')
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedRoomId, setCopiedRoomId] = useState(false)
  const [layoutMode, setLayoutMode] = useState<'pip' | 'grid'>('grid')
  const [meetingTimer, setMeetingTimer] = useState(0)

  // WebRTC Hook
  const {
    localStream,
    remoteStream,
    screenStream,
    isAudioMuted,
    isVideoOff,
    isScreenSharing,
    isHandRaised,
    isRecording,
    recordingDuration,
    connectionState,
    room,
    messages,
    participants,
    audioLevel,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    toggleHandRaise,
    startRecording,
    stopRecording,
    sendMessage,
    toggleLockRoom,
    endCall,
  } = useWebRTC({
    roomId: initialRoom.roomId,
    role,
    userName,
    onMeetingEnd: onLeaveMeeting,
  })

  // Video element refs
  const localVideoRef = useRef<HTMLVideoElement | null>(null)
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null)
  const screenVideoRef = useRef<HTMLVideoElement | null>(null)
  const chatMessagesEndRef = useRef<HTMLDivElement | null>(null)

  // Attach local stream
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream
    }
  }, [localStream])

  // Attach remote stream
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream
    }
  }, [remoteStream])

  // Attach screen stream
  useEffect(() => {
    if (screenVideoRef.current && screenStream) {
      screenVideoRef.current.srcObject = screenStream
    }
  }, [screenStream])

  // Scroll chat to bottom
  useEffect(() => {
    if (activeDrawer === 'chat' && chatMessagesEndRef.current) {
      chatMessagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, activeDrawer])

  // Meeting duration timer
  useEffect(() => {
    const timer = setInterval(() => {
      setMeetingTimer((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim()) return
    sound.playClick()
    sendMessage(chatInput)
    setChatInput('')
  }

  const copyInvite = () => {
    sound.playClick()
    const activeRoom = room || initialRoom
    const url = `${window.location.origin}/#meet?room=${activeRoom.roomId}&code=${activeRoom.visitorCode}`
    navigator.clipboard.writeText(url)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2500)
  }

  const copyRoomCodeOnly = () => {
    sound.playClick()
    const activeRoom = room || initialRoom
    navigator.clipboard.writeText(activeRoom.roomId)
    setCopiedRoomId(true)
    setTimeout(() => setCopiedRoomId(false), 2500)
  }

  const currentRoom = room || initialRoom

  return (
    <div className="relative h-screen w-screen bg-[#030514] text-white flex flex-col justify-between overflow-hidden font-sans select-none">
      {/* Background Cyber Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-10 left-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-10 right-1/3 w-96 h-96 bg-violet-600/10 rounded-full blur-[140px]" />
      </div>

      {/* TOP HEADER HUD */}
      <header className="relative z-20 px-4 py-3 flex items-center justify-between border-b border-white/10 bg-[#06081be6] backdrop-blur-xl">
        {/* Brand & Room Info */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-violet-500/20 border border-cyan-400/40 flex items-center justify-center">
            <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-sm tracking-tight text-white">
                AFIQ <span className="text-cyan-400">VIP MEET</span>
              </span>
              <button
                onClick={copyRoomCodeOnly}
                className="group flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 font-mono text-[10px] tracking-wider hover:bg-cyan-500/20 transition cursor-pointer"
                title="Click to copy Room Code"
              >
                <span>{currentRoom.roomId}</span>
                {copiedRoomId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 opacity-60 group-hover:opacity-100" />}
              </button>
            </div>
            <p className="font-mono text-[10px] text-slate-400 flex items-center gap-1.5">
              <span>{currentRoom.title}</span>
              <span className="text-slate-600">&bull;</span>
              <span className="text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> P2P Encrypted
              </span>
              <span className="text-slate-600">&bull;</span>
              <span className={`capitalize font-mono text-[10px] ${
                connectionState === 'connected' ? 'text-emerald-400 font-semibold' :
                connectionState === 'connecting' ? 'text-cyan-400 animate-pulse' :
                'text-slate-400'
              }`}>
                {connectionState}
              </span>
            </p>
          </div>
        </div>

        {/* Center Indicators: Timer & Recording */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Meeting Timer */}
          <div className="px-3 py-1 rounded-full bg-slate-900/80 border border-white/10 font-mono text-xs text-slate-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>{formatTime(meetingTimer)}</span>
          </div>

          {/* Recording Badge */}
          {isRecording && (
            <div className="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/50 font-mono text-xs text-rose-300 flex items-center gap-1.5 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>REC {formatTime(recordingDuration)}</span>
            </div>
          )}

          {/* Locked Badge */}
          {currentRoom.isLocked && (
            <div className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 font-mono text-[11px] text-amber-300 flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Locked</span>
            </div>
          )}
        </div>

        {/* Right Top Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsInviteModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-xs tracking-wider transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Invite VIP</span>
          </button>

          <button
            onClick={() => setLayoutMode((prev) => (prev === 'grid' ? 'pip' : 'grid'))}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            title="Toggle View Mode"
          >
            {layoutMode === 'grid' ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* MAIN VIDEO STAGE */}
      <main className="relative flex-1 p-3 sm:p-5 flex items-center justify-center overflow-hidden">
        {/* Case 1: Screen Share is Active (Show screen full size) */}
        {screenStream ? (
          <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black border border-cyan-400/40 shadow-2xl flex items-center justify-center">
            <video
              ref={screenVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-contain"
            />
            {/* Screen Share Tag */}
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-cyan-400/40 font-mono text-xs text-cyan-300 flex items-center gap-2">
              <ScreenShare className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Presenting Screen / Application</span>
            </div>

            {/* Floating PiP Local Camera */}
            <div className="absolute bottom-4 right-4 w-44 sm:w-60 aspect-video rounded-xl overflow-hidden border-2 border-cyan-400/70 shadow-2xl bg-slate-900 z-10">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform scale-x-[-1]"
              />
              <span className="absolute bottom-1.5 left-2 font-mono text-[10px] text-white/90 bg-black/60 px-2 py-0.5 rounded-full">
                {userName} (You)
              </span>
            </div>
          </div>
        ) : (
          /* Case 2: Camera View (Grid or Spotlight) */
          <div
            className={`w-full h-full max-w-7xl mx-auto grid gap-4 transition-all duration-300 ${
              remoteStream
                ? layoutMode === 'grid'
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 relative'
                : 'grid-cols-1 max-w-4xl'
            }`}
          >
            {/* Remote Peer View (or Waiting Screen if alone) */}
            {remoteStream ? (
              <div className="relative w-full h-full rounded-2xl overflow-hidden bg-slate-950 border border-violet-500/40 shadow-[0_10px_40px_rgba(139,92,246,0.25)] flex items-center justify-center group">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />

                {/* Peer Badge */}
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/10 flex items-center gap-2 font-mono text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-white font-medium">
                    {role === 'host' ? 'VIP Visitor' : 'Afiq (VIP Host)'}
                  </span>
                </div>
              </div>
            ) : (
              /* Waiting for Peer to join */
              <div className="relative w-full h-full rounded-3xl overflow-hidden bg-slate-950/60 border border-cyan-500/20 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center">
                <div className="relative mb-4">
                  <div className="w-20 h-20 rounded-full border-2 border-dashed border-cyan-400/40 animate-spin" style={{ animationDuration: '15s' }} />
                  <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-cyan-500/20 to-violet-500/20 flex items-center justify-center">
                    <Radio className="w-8 h-8 text-cyan-400 animate-pulse" />
                  </div>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-2">
                  Waiting for {role === 'host' ? 'Visitor' : 'Afiq'} to Join...
                </h3>
                <p className="font-mono text-xs text-slate-400 max-w-md mb-6">
                  {role === 'host'
                    ? 'Share the room code or visitor invite link. The video feed will automatically establish as soon as they connect.'
                    : 'Afiq has been notified. Please remain in the lobby, your meeting will begin momentarily.'}
                </p>

                {role === 'host' && (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={copyInvite}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-bold tracking-wider shadow-[0_0_20px_rgba(0,240,255,0.4)] transition cursor-pointer flex items-center gap-2"
                    >
                      {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedLink ? 'Invite Link Copied!' : 'Copy Visitor Invite Link'}</span>
                    </button>
                    <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 font-mono text-xs text-slate-300">
                      Passcode: <strong className="text-amber-300 font-bold">{currentRoom.visitorCode}</strong>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Local Video (Self) */}
            <div
              className={`relative rounded-2xl overflow-hidden bg-slate-950 border transition-all duration-300 ${
                remoteStream && layoutMode === 'pip'
                  ? 'absolute bottom-4 right-4 w-44 sm:w-64 aspect-video z-10 border-cyan-400/70 shadow-2xl'
                  : 'w-full h-full border-cyan-500/30 shadow-[0_10px_40px_rgba(0,240,255,0.15)]'
              }`}
            >
              {/* Audio visualizer glow around self when speaking */}
              {audioLevel > 15 && !isAudioMuted && (
                <div
                  className="absolute -inset-1 rounded-2xl border-2 border-cyan-400 pointer-events-none transition-all duration-75"
                  style={{ opacity: audioLevel / 100 }}
                />
              )}

              {isVideoOff ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-tr from-[#090d29] to-[#040615]">
                  <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center">
                    <VideoOff className="w-8 h-8 text-cyan-400" />
                  </div>
                  <span className="font-mono text-xs text-slate-400">Camera is Turned Off</span>
                </div>
              ) : (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />
              )}

              {/* Self Name & Status Tag */}
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/10 flex items-center gap-2 font-mono text-xs z-10">
                {role === 'host' && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                <span className="text-white font-medium">{userName} (You)</span>
                {isAudioMuted && <MicOff className="w-3 h-3 text-rose-400 ml-1" />}
                {isHandRaised && <Hand className="w-3.5 h-3.5 text-amber-400 animate-bounce ml-1" />}
              </div>

              {/* Mini Audio Level Pill */}
              {!isAudioMuted && (
                <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-slate-950/80 border border-white/10 flex items-center gap-1 z-10">
                  <Volume2 className="w-3 h-3 text-cyan-400" />
                  <div className="w-8 h-1 bg-white/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-75"
                      style={{ width: `${audioLevel}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* FLOATING ZOOM-STYLE CONTROLS DOCK */}
      <footer className="relative z-20 pb-4 pt-2 px-4 flex items-center justify-center">
        <div className="glass-panel px-4 py-2.5 rounded-3xl border border-white/10 bg-[#06081be6] backdrop-blur-2xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
          {/* 1. Mute / Unmute Mic */}
          <button
            onClick={() => {
              sound.playClick()
              toggleAudio()
            }}
            className={`p-3 rounded-2xl border transition duration-200 cursor-pointer flex flex-col items-center ${
              isAudioMuted
                ? 'bg-rose-500/20 border-rose-500/60 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                : 'bg-white/[0.04] border-white/10 text-white hover:bg-cyan-500/10 hover:border-cyan-400/40'
            }`}
            title={isAudioMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isAudioMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-cyan-300" />}
          </button>

          {/* 2. Video On / Off */}
          <button
            onClick={() => {
              sound.playClick()
              toggleVideo()
            }}
            className={`p-3 rounded-2xl border transition duration-200 cursor-pointer flex flex-col items-center ${
              isVideoOff
                ? 'bg-rose-500/20 border-rose-500/60 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                : 'bg-white/[0.04] border-white/10 text-white hover:bg-cyan-500/10 hover:border-cyan-400/40'
            }`}
            title={isVideoOff ? 'Start Video' : 'Stop Video'}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5 text-cyan-300" />}
          </button>

          {/* 3. Screen Share */}
          <button
            onClick={() => {
              sound.playClick()
              toggleScreenShare()
            }}
            className={`p-3 rounded-2xl border transition duration-200 cursor-pointer flex flex-col items-center ${
              isScreenSharing
                ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                : 'bg-white/[0.04] border-white/10 text-white hover:bg-cyan-500/10 hover:border-cyan-400/40'
            }`}
            title={isScreenSharing ? 'Stop Screen Share' : 'Share Screen'}
          >
            <ScreenShare className="w-5 h-5" />
          </button>

          {/* 4. Raise Hand */}
          <button
            onClick={() => {
              sound.playClick()
              toggleHandRaise()
            }}
            className={`p-3 rounded-2xl border transition duration-200 cursor-pointer flex flex-col items-center ${
              isHandRaised
                ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                : 'bg-white/[0.04] border-white/10 text-white hover:bg-white/10'
            }`}
            title="Raise / Lower Hand"
          >
            <Hand className="w-5 h-5" />
          </button>

          {/* 5. Meeting Recording (VIP Exclusive) */}
          <button
            onClick={() => {
              sound.playClick()
              if (isRecording) {
                stopRecording()
              } else {
                startRecording()
              }
            }}
            className={`p-3 rounded-2xl border transition duration-200 cursor-pointer flex flex-col items-center ${
              isRecording
                ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse shadow-[0_0_20px_rgba(244,63,94,0.4)]'
                : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title={isRecording ? 'Stop Local Recording' : 'Record VIP Meeting (HD .webm)'}
          >
            <Disc className="w-5 h-5" />
          </button>

          <div className="w-[1px] h-8 bg-white/10 mx-1 hidden sm:block" />

          {/* 6. Chat Drawer Toggle */}
          <button
            onClick={() => {
              sound.playClick()
              setActiveDrawer((prev) => (prev === 'chat' ? null : 'chat'))
            }}
            className={`relative p-3 rounded-2xl border transition duration-200 cursor-pointer flex flex-col items-center ${
              activeDrawer === 'chat'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title="Live Meeting Chat"
          >
            <MessageSquare className="w-5 h-5" />
            {messages.length > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-cyan-400 text-slate-950 font-mono text-[9px] font-bold">
                {messages.length}
              </span>
            )}
          </button>

          {/* 7. Participants Drawer Toggle */}
          <button
            onClick={() => {
              sound.playClick()
              setActiveDrawer((prev) => (prev === 'participants' ? null : 'participants'))
            }}
            className={`p-3 rounded-2xl border transition duration-200 cursor-pointer flex flex-col items-center ${
              activeDrawer === 'participants'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title="Participants Roster"
          >
            <Users className="w-5 h-5" />
          </button>

          {/* 8. Host Lock Room Toggle (Host only) */}
          {role === 'host' && (
            <button
              onClick={() => {
                sound.playClick()
                toggleLockRoom()
              }}
              className={`p-3 rounded-2xl border transition duration-200 cursor-pointer flex flex-col items-center ${
                currentRoom.isLocked
                  ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                  : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
              title={currentRoom.isLocked ? 'Unlock Room for Guests' : 'Lock Room (Prevent new entrants)'}
            >
              {currentRoom.isLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
            </button>
          )}

          {/* 9. End / Leave Meeting Button (Red) */}
          <button
            onClick={() => {
              sound.playClick()
              endCall()
            }}
            className="px-4 sm:px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-mono text-xs font-bold tracking-wider shadow-[0_0_20px_rgba(244,63,94,0.5)] transition duration-200 cursor-pointer flex items-center gap-2"
            title={role === 'host' ? 'End Meeting for Everyone' : 'Leave Meeting'}
          >
            <PhoneOff className="w-4 h-4" />
            <span className="hidden sm:inline">{role === 'host' ? 'End Session' : 'Leave Call'}</span>
          </button>
        </div>
      </footer>

      {/* RIGHT SIDE DRAWER (Chat & Participants) */}
      {activeDrawer && (
        <aside className="absolute top-16 bottom-20 right-4 w-80 sm:w-96 rounded-3xl bg-[#080c2cf5] backdrop-blur-2xl border border-cyan-500/30 shadow-[0_15px_50px_rgba(0,0,0,0.8)] z-30 flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
          {/* Drawer Tabs */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/20">
            <div className="flex rounded-xl bg-white/5 p-1 border border-white/10">
              <button
                onClick={() => setActiveDrawer('chat')}
                className={`px-3 py-1 rounded-lg font-mono text-xs transition cursor-pointer ${
                  activeDrawer === 'chat' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Live Chat ({messages.length})
              </button>
              <button
                onClick={() => setActiveDrawer('participants')}
                className={`px-3 py-1 rounded-lg font-mono text-xs transition cursor-pointer ${
                  activeDrawer === 'participants' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Roster ({participants.length})
              </button>
            </div>

            <button
              onClick={() => setActiveDrawer(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* CHAT TAB */}
          {activeDrawer === 'chat' && (
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 font-mono text-xs">
                    <MessageSquare className="w-8 h-8 mb-2 opacity-40" />
                    <span>No chat messages yet.</span>
                    <span className="text-[10px] text-slate-600">Send notes, links, or questions during the call.</span>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.senderName === userName ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 font-mono text-[10px] text-slate-400">
                        {msg.role === 'host' && <Crown className="w-3 h-3 text-amber-400 inline" />}
                        <span className="font-semibold text-slate-300">{msg.senderName}</span>
                        <span>&bull;</span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div
                        className={`px-3.5 py-2 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                          msg.senderName === userName
                            ? 'bg-cyan-500/20 border border-cyan-400/40 text-cyan-100 rounded-tr-none'
                            : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))
                )}
                <div ref={chatMessagesEndRef} />
              </div>

              {/* Chat Input Box */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-black/40 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type a message to participants..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-white/10 focus:border-cyan-400 text-white font-sans text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition cursor-pointer disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* PARTICIPANTS TAB */}
          {activeDrawer === 'participants' && (
            <div className="flex-1 p-4 overflow-y-auto space-y-2.5 font-mono text-xs">
              <span className="text-slate-500 text-[10px] uppercase tracking-wider block mb-2">
                Active Participants ({participants.length})
              </span>

              {participants.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center font-bold text-cyan-300">
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 font-medium text-white">
                        <span>{p.name}</span>
                        {p.role === 'host' && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">
                            HOST
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 capitalize">{p.role}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {p.handRaised && <Hand className="w-3.5 h-3.5 text-amber-400 animate-bounce" />}
                    {p.isMuted ? <MicOff className="w-3.5 h-3.5 text-rose-400" /> : <Mic className="w-3.5 h-3.5 text-emerald-400" />}
                    {p.isCameraOff ? <VideoOff className="w-3.5 h-3.5 text-slate-500" /> : <Video className="w-3.5 h-3.5 text-cyan-400" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      )}

      {/* QUICK INVITE MODAL */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#090d2e] border border-cyan-500/40 p-6 shadow-2xl relative">
            <button
              onClick={() => setIsInviteModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <Share2 className="w-5 h-5 text-cyan-400" />
              <h4 className="font-display font-bold text-lg text-white">Invite Guest to VIP Session</h4>
            </div>

            <p className="font-mono text-xs text-slate-300 mb-4 leading-relaxed">
              Send this private link to your guest. They will automatically bypass manual input and join your room securely.
            </p>

            <div className="space-y-3 mb-5">
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 font-mono text-xs">
                <span className="text-slate-400 block text-[10px] mb-1">ROOM ID</span>
                <span className="text-cyan-300 font-bold text-sm tracking-wider">{currentRoom.roomId}</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 font-mono text-xs">
                <span className="text-slate-400 block text-[10px] mb-1">VISITOR PASSCODE</span>
                <span className="text-amber-300 font-bold text-sm tracking-wider">{currentRoom.visitorCode}</span>
              </div>
            </div>

            <button
              onClick={copyInvite}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-bold tracking-wider shadow-[0_0_20px_rgba(0,240,255,0.4)] transition cursor-pointer flex items-center justify-center gap-2"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Link Copied to Clipboard!' : 'Copy 1-Click Invite Link'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
