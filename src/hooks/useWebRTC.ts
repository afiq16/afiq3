import { useState, useEffect, useRef, useCallback } from 'react'
import {
  subscribeVIPRoom,
  updateVIPRoom,
  addIceCandidate,
  subscribePeerIceCandidates,
  sendMeetingMessage,
  subscribeMeetingMessages,
  joinVIPRoomParticipant,
  updateParticipantState,
  endVIPMeeting,
} from '../services/meetService'
import type { VIPMeetingRoom, MeetingParticipant, MeetingMessage } from '../types'

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
  ],
  iceCandidatePoolSize: 10,
}

export interface UseWebRTCProps {
  roomId: string
  role: 'host' | 'visitor'
  userName: string
  onMeetingEnd?: () => void
}

export function useWebRTC({
  roomId,
  role,
  userName,
  onMeetingEnd,
}: UseWebRTCProps) {
  // Streams
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null)

  // Status flags
  const [isAudioMuted, setIsAudioMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [isHandRaised, setIsHandRaised] = useState(false)
  const [connectionState, setConnectionState] = useState<string>('initializing')
  const [isRecording, setIsRecording] = useState(false)
  const [recordingDuration, setRecordingDuration] = useState(0)

  // Room state
  const [room, setRoom] = useState<VIPMeetingRoom | null>(null)
  const [messages, setMessages] = useState<MeetingMessage[]>([])
  const [participants, setParticipants] = useState<MeetingParticipant[]>([])
  const [audioLevel, setAudioLevel] = useState(0)

  // Refs
  const peerConnection = useRef<RTCPeerConnection | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const screenTrackRef = useRef<MediaStreamTrack | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([])
  const recordingTimerRef = useRef<number | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animFrameRef = useRef<number | null>(null)
  const myParticipantId = useRef<string>(
    `${role}-${Math.random().toString(36).substring(2, 9)}`
  )

  // 1. Initialize Local Media (Camera & Mic)
  const initializeMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })

      localStreamRef.current = stream
      setLocalStream(stream)

      // Audio volume analyzer
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
        if (AudioCtx) {
          const audioCtx = new AudioCtx()
          audioContextRef.current = audioCtx
          const analyser = audioCtx.createAnalyser()
          analyser.fftSize = 64
          analyserRef.current = analyser

          const source = audioCtx.createMediaStreamSource(stream)
          source.connect(analyser)

          const updateVolume = () => {
            if (!analyserRef.current) return
            const data = new Uint8Array(analyserRef.current.frequencyBinCount)
            analyserRef.current.getByteFrequencyData(data)
            let sum = 0
            for (let i = 0; i < data.length; i++) sum += data[i]
            const avg = sum / data.length
            setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)))
            animFrameRef.current = requestAnimationFrame(updateVolume)
          }
          updateVolume()
        }
      } catch (err) {
        console.warn('AudioContext visualization setup note:', err)
      }

      return stream
    } catch (err: any) {
      console.error('Failed to get user media:', err)
      // Fallback: If camera is blocked/busy, try audio-only
      try {
        const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true })
        localStreamRef.current = audioOnly
        setLocalStream(audioOnly)
        setIsVideoOff(true)
        return audioOnly
      } catch (audioErr) {
        console.error('Failed to get even audio media:', audioErr)
        return null
      }
    }
  }, [])

  // 2. Setup PeerConnection & Signaling
  useEffect(() => {
    let unsubscribeRoom: (() => void) | undefined
    let unsubscribeCandidates: (() => void) | undefined
    let unsubscribeMsgs: (() => void) | undefined
    let isDisposed = false

    async function startMeeting() {
      const stream = await initializeMedia()
      if (isDisposed) return

      // Create RTCPeerConnection
      const pc = new RTCPeerConnection(RTC_CONFIG)
      peerConnection.current = pc

      // Add local stream tracks to PC
      if (stream) {
        stream.getTracks().forEach((track) => {
          pc.addTrack(track, stream)
        })
      }

      // Handle incoming remote tracks
      pc.ontrack = (event) => {
        if (event.streams && event.streams[0]) {
          setRemoteStream(event.streams[0])
        }
      }

      // Handle ICE Candidates generated by local machine
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          addIceCandidate(roomId, role, event.candidate)
        }
      }

      // Track connection status
      pc.onconnectionstatechange = () => {
        setConnectionState(pc.connectionState)
      }

      // Join participant in Firestore
      const participantInfo: MeetingParticipant = {
        id: myParticipantId.current,
        name: userName,
        role,
        isMuted: false,
        isCameraOff: false,
        isScreenSharing: false,
        handRaised: false,
        joinedAt: Date.now(),
      }
      try {
        await joinVIPRoomParticipant(roomId, participantInfo)
      } catch (joinErr) {
        console.warn('Join participant error:', joinErr)
      }

      // Subscribe to Chat Messages
      unsubscribeMsgs = subscribeMeetingMessages(roomId, (msgs) => {
        setMessages(msgs)
      })

      // Subscribe to Peer ICE Candidates
      const peerRoleToListen = role === 'host' ? 'visitor' : 'host'
      unsubscribeCandidates = subscribePeerIceCandidates(
        roomId,
        peerRoleToListen,
        async (candidateInit) => {
          if (pc.remoteDescription && candidateInit) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(candidateInit))
            } catch (iceErr) {
              console.warn('Error adding received ice candidate:', iceErr)
            }
          }
        }
      )

      // Subscribe to Room (Offers & Answers)
      unsubscribeRoom = subscribeVIPRoom(roomId, async (roomData) => {
        if (!roomData) return
        setRoom(roomData)
        if (roomData.participants) {
          setParticipants(roomData.participants)
        }

        // If host ended meeting
        if (roomData.status === 'ended') {
          setConnectionState('ended')
          if (onMeetingEnd) onMeetingEnd()
          return
        }

        // Host logic:
        if (role === 'host') {
          // If answer arrives and we don't have remote description yet
          if (roomData.answer && !pc.currentRemoteDescription) {
            const remoteDesc = new RTCSessionDescription(roomData.answer)
            await pc.setRemoteDescription(remoteDesc)
          }
        }

        // Visitor logic:
        if (role === 'visitor') {
          // If host's offer is present and visitor has not created an answer yet
          if (roomData.offer && !pc.currentRemoteDescription) {
            await pc.setRemoteDescription(new RTCSessionDescription(roomData.offer))
            const answer = await pc.createAnswer()
            await pc.setLocalDescription(answer)
            await updateVIPRoom(roomId, {
              answer: { sdp: answer.sdp, type: answer.type },
            })
          }
        }
      })

      // If Host, create the initial SDP Offer
      if (role === 'host') {
        const offer = await pc.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true,
        })
        await pc.setLocalDescription(offer)
        await updateVIPRoom(roomId, {
          offer: { sdp: offer.sdp, type: offer.type },
        })
      }
    }

    startMeeting()

    return () => {
      isDisposed = true
      if (unsubscribeRoom) unsubscribeRoom()
      if (unsubscribeCandidates) unsubscribeCandidates()
      if (unsubscribeMsgs) unsubscribeMsgs()

      // Stop media tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop())
      }
      if (screenTrackRef.current) {
        screenTrackRef.current.stop()
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {})
      }
      if (peerConnection.current) {
        peerConnection.current.close()
      }
    }
  }, [roomId, role, userName, initializeMedia, onMeetingEnd])

  // 3. Audio Mute Toggle
  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks()
      if (audioTracks.length > 0) {
        const nextMuted = !isAudioMuted
        audioTracks.forEach((t) => (t.enabled = isAudioMuted))
        setIsAudioMuted(nextMuted)
        updateParticipantState(roomId, myParticipantId.current, {
          isMuted: nextMuted,
        })
      }
    }
  }, [isAudioMuted, roomId])

  // 4. Video Camera Toggle
  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks()
      if (videoTracks.length > 0) {
        const nextVideoOff = !isVideoOff
        videoTracks.forEach((t) => (t.enabled = isVideoOff))
        setIsVideoOff(nextVideoOff)
        updateParticipantState(roomId, myParticipantId.current, {
          isCameraOff: nextVideoOff,
        })
      }
    }
  }, [isVideoOff, roomId])

  // 5. Screen Sharing Toggle
  const toggleScreenShare = useCallback(async () => {
    if (!peerConnection.current) return

    if (!isScreenSharing) {
      try {
        const sStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        })
        const screenTrack = sStream.getVideoTracks()[0]
        screenTrackRef.current = screenTrack
        setScreenStream(sStream)
        setIsScreenSharing(true)

        // Replace outgoing video track in peer connection
        const senders = peerConnection.current.getSenders()
        const videoSender = senders.find((s) => s.track && s.track.kind === 'video')
        if (videoSender) {
          await videoSender.replaceTrack(screenTrack)
        }

        // When user clicks browser "Stop Sharing" floating button
        screenTrack.onended = () => {
          stopScreenSharing()
        }

        updateParticipantState(roomId, myParticipantId.current, {
          isScreenSharing: true,
        })
      } catch (err) {
        console.warn('Screen share canceled or denied:', err)
      }
    } else {
      stopScreenSharing()
    }
  }, [isScreenSharing, roomId])

  const stopScreenSharing = useCallback(async () => {
    if (screenTrackRef.current) {
      screenTrackRef.current.stop()
      screenTrackRef.current = null
    }
    setScreenStream(null)
    setIsScreenSharing(false)

    // Revert back to camera track
    if (peerConnection.current && localStreamRef.current) {
      const cameraTrack = localStreamRef.current.getVideoTracks()[0]
      const senders = peerConnection.current.getSenders()
      const videoSender = senders.find((s) => s.track && s.track.kind === 'video')
      if (videoSender && cameraTrack) {
        await videoSender.replaceTrack(cameraTrack)
      }
    }

    updateParticipantState(roomId, myParticipantId.current, {
      isScreenSharing: false,
    })
  }, [roomId])

  // 6. Hand Raise Toggle
  const toggleHandRaise = useCallback(() => {
    const nextHand = !isHandRaised
    setIsHandRaised(nextHand)
    updateParticipantState(roomId, myParticipantId.current, {
      handRaised: nextHand,
    })
  }, [isHandRaised, roomId])

  // 7. VIP Local Meeting Recording (Native MediaRecorder)
  const startRecording = useCallback(() => {
    if (!localStreamRef.current) return

    // Mix streams or record local/screen stream
    const streamToRecord = screenStream || remoteStream || localStreamRef.current
    try {
      const options = { mimeType: 'video/webm;codecs=vp9,opus' }
      let recorder: MediaRecorder
      if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')) {
        recorder = new MediaRecorder(streamToRecord, options)
      } else {
        recorder = new MediaRecorder(streamToRecord)
      }

      recordedChunksRef.current = []
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `VIP-Meet-${roomId}-${new Date().toISOString().slice(0, 10)}.webm`
        document.body.appendChild(a)
        a.click()
        setTimeout(() => {
          document.body.removeChild(a)
          window.URL.revokeObjectURL(url)
        }, 100)
      }

      recorder.start(1000)
      mediaRecorderRef.current = recorder
      setIsRecording(true)
      setRecordingDuration(0)

      recordingTimerRef.current = window.setInterval(() => {
        setRecordingDuration((prev) => prev + 1)
      }, 1000)
    } catch (err) {
      console.error('Failed to start recording:', err)
    }
  }, [screenStream, remoteStream, roomId])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current = null
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current)
      recordingTimerRef.current = null
    }
    setIsRecording(false)
  }, [])

  // 8. Send Chat Message
  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return
      await sendMeetingMessage(roomId, {
        senderId: myParticipantId.current,
        senderName: userName,
        role,
        text,
      })
    },
    [roomId, userName, role]
  )

  // 9. Host controls: Lock room, end meeting
  const toggleLockRoom = useCallback(async () => {
    if (role !== 'host' || !room) return
    const nextLocked = !room.isLocked
    await updateVIPRoom(roomId, { isLocked: nextLocked })
  }, [role, room, roomId])

  const endCall = useCallback(async () => {
    if (isRecording) {
      stopRecording()
    }
    if (role === 'host') {
      await endVIPMeeting(roomId)
    } else {
      // Remove self from participants
      if (room && room.participants) {
        const remaining = room.participants.filter(
          (p) => p.id !== myParticipantId.current
        )
        await updateVIPRoom(roomId, { participants: remaining })
      }
    }
    if (onMeetingEnd) onMeetingEnd()
  }, [isRecording, stopRecording, role, roomId, room, onMeetingEnd])

  return {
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
    myParticipantId: myParticipantId.current,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    toggleHandRaise,
    startRecording,
    stopRecording,
    sendMessage,
    toggleLockRoom,
    endCall,
  }
}
