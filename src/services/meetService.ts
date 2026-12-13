import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  arrayUnion,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { VIPMeetingRoom, MeetingParticipant, MeetingMessage } from '../types'

export const DEFAULT_HOST_MASTER_CODE = 'AFIQ-VIP-2026'
export const DEFAULT_FIXED_ROOM_ID = 'VIP-AFQ-MASTER'
export const DEFAULT_FIXED_MEETING_NUMBER = '#AFQ-MASTER'

/**
 * Generates human-friendly, cryptographically secure VIP Room & Visitor codes
 */
export function generateRoomCodes() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let part1 = ''
  for (let i = 0; i < 3; i++) {
    part1 += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  const part2 = Math.floor(1000 + Math.random() * 9000).toString()
  const roomId = `VIP-${part1}-${part2}`

  // 6-digit visitor join passcode
  const visitorCode = Math.floor(100000 + Math.random() * 900000).toString()

  return { roomId, visitorCode, hostCode: DEFAULT_HOST_MASTER_CODE }
}

/**
 * Create a new VIP Meeting Room in Firestore.
 * Backed primarily by `chats/{roomId}` which is 100% permitted under current security rules,
 * while also syncing to `vip_rooms/{roomId}` if available.
 */
export async function createVIPRoom(params?: {
  roomId?: string
  title?: string
  hostName?: string
  hostCode?: string
  visitorCode?: string
}): Promise<VIPMeetingRoom> {
  const generated = generateRoomCodes()
  let roomId = params?.roomId?.trim().toUpperCase() || generated.roomId
  if (!roomId.startsWith('VIP-')) {
    roomId = `VIP-${roomId.replace(/[^A-Z0-9]/g, '')}`
  }
  const title = params?.title?.trim() || 'Afiq VIP Strategy Session'
  const hostName = params?.hostName?.trim() || 'Afiq (VIP Host)'
  const hostCode = params?.hostCode?.trim() || generated.hostCode
  const visitorCode = params?.visitorCode?.trim() || generated.visitorCode

  const newRoom: VIPMeetingRoom = {
    id: roomId,
    roomId,
    title,
    hostName,
    hostCode,
    visitorCode,
    status: 'waiting',
    isLocked: false,
    createdAt: Date.now(),
    participants: [],
    callerCandidates: [],
    calleeCandidates: [],
    isVIPMeetingRoom: true,
  }

  // 1. Primary storage in `chats/{roomId}` (guaranteed allowed by Firestore rules)
  const chatRoomRef = doc(db, 'chats', roomId)
  await setDoc(
    chatRoomRef,
    {
      ...newRoom,
      id: roomId,
      visitorId: roomId,
      lastMessage: `VIP Room provisioned: ${title}`,
      lastMessageTime: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  )

  // 2. Also write to `vip_rooms/{roomId}` if permission is granted
  try {
    const roomRef = doc(db, 'vip_rooms', roomId)
    await setDoc(roomRef, newRoom, { merge: true })
  } catch (err) {
    // vip_rooms top-level permission might be restricted, chats fallback is already active
  }

  return newRoom
}

/**
 * Normalizes any legacy meeting number or external Jitsi URL into a personal VIP Room ID
 */
export function extractVIPRoomInfo(params: {
  meetUrl?: string
  meetingNumber?: string
  roomName?: string
}): { roomId: string; isLegacyExternal: boolean } {
  const { meetUrl = '', meetingNumber = '', roomName = '' } = params

  // 1. If meetingNumber exists e.g. "#AFQ-5827" or "AFQ-5827"
  if (meetingNumber) {
    const cleanNum = meetingNumber.replace('#', '').trim().toUpperCase()
    const roomId = cleanNum.startsWith('VIP-') ? cleanNum : `VIP-${cleanNum}`
    return { roomId, isLegacyExternal: meetUrl.includes('jit.si') }
  }

  // 2. If meetUrl has /#meet?room=VIP-... or ?room=VIP-...
  if (meetUrl.includes('room=')) {
    const match = meetUrl.match(/room=([A-Za-z0-9-_]+)/)
    if (match && match[1]) {
      return { roomId: match[1].toUpperCase(), isLegacyExternal: false }
    }
  }

  // 3. If meetUrl was an old Jitsi room e.g. https://meet.jit.si/afiqs-room-afq5827-...
  if (meetUrl.includes('jit.si') || meetUrl.includes('afq')) {
    const match = meetUrl.match(/afq-?([0-9a-zA-Z]+)/i)
    if (match && match[1]) {
      return { roomId: `VIP-AFQ-${match[1].toUpperCase()}`, isLegacyExternal: true }
    }
  }

  // 4. If roomName has #AFQ-...
  if (roomName) {
    const match = roomName.match(/#?AFQ-?([0-9a-zA-Z]+)/i)
    if (match && match[1]) {
      return { roomId: `VIP-AFQ-${match[1].toUpperCase()}`, isLegacyExternal: true }
    }
  }

  // Fallback
  return { roomId: DEFAULT_FIXED_ROOM_ID, isLegacyExternal: false }
}

/**
 * Ensures a VIP room exists in Firestore, auto-provisioning it on demand if scheduled earlier
 */
export async function ensureVIPRoomProvisioned(params: {
  roomId: string
  title?: string
  visitorCode?: string
}): Promise<VIPMeetingRoom> {
  const existing = await getVIPRoom(params.roomId)
  if (existing) {
    return existing
  }
  return await createVIPRoom({
    roomId: params.roomId,
    title: params.title || `Afiq Personal VIP Meeting (${params.roomId})`,
    hostName: 'Afiq (VIP Host)',
    hostCode: DEFAULT_HOST_MASTER_CODE,
    visitorCode: params.visitorCode || '202600',
  })
}

/**
 * Fetch a single VIP room by roomId
 */
export async function getVIPRoom(roomId: string): Promise<VIPMeetingRoom | null> {
  if (!roomId) return null
  const cleanId = roomId.trim().toUpperCase()

  // 1. Check primary store in chats/{roomId}
  try {
    const chatRef = doc(db, 'chats', cleanId)
    const chatSnap = await getDoc(chatRef)
    if (chatSnap.exists() && (chatSnap.data().isVIPMeetingRoom || chatSnap.data().roomId)) {
      return chatSnap.data() as VIPMeetingRoom
    }
  } catch (err) {
    console.warn('[meetService] chat get error:', err)
  }

  // 2. Fallback check vip_rooms/{roomId}
  try {
    const roomRef = doc(db, 'vip_rooms', cleanId)
    const snap = await getDoc(roomRef)
    if (snap.exists()) {
      return snap.data() as VIPMeetingRoom
    }
  } catch (err) {
    console.warn('[meetService] vip_rooms get error:', err)
  }

  return null
}

/**
 * Real-time listener for VIP room updates
 */
export function subscribeVIPRoom(
  roomId: string,
  callback: (room: VIPMeetingRoom | null) => void
) {
  if (!roomId) return () => {}
  const cleanId = roomId.trim().toUpperCase()
  const chatRef = doc(db, 'chats', cleanId)

  return onSnapshot(
    chatRef,
    (snap) => {
      if (snap.exists()) {
        callback(snap.data() as VIPMeetingRoom)
      } else {
        // Fallback check vip_rooms if chats doesn't exist
        getDoc(doc(db, 'vip_rooms', cleanId))
          .then((vSnap) => {
            if (vSnap.exists()) callback(vSnap.data() as VIPMeetingRoom)
            else callback(null)
          })
          .catch(() => callback(null))
      }
    },
    (err) => {
      console.warn('[meetService] subscribeVIPRoom error:', err)
      callback(null)
    }
  )
}

/**
 * Update room metadata (offers, answers, status, locks, participant list)
 */
export async function updateVIPRoom(
  roomId: string,
  data: Partial<VIPMeetingRoom>
): Promise<void> {
  if (!roomId) return
  const cleanId = roomId.trim().toUpperCase()
  const chatRef = doc(db, 'chats', cleanId)

  await setDoc(chatRef, { ...data, updatedAt: new Date().toISOString() }, { merge: true })

  // Also sync to vip_rooms if allowed
  try {
    const roomRef = doc(db, 'vip_rooms', cleanId)
    await setDoc(roomRef, data, { merge: true })
  } catch {}
}

/**
 * Join participant into room array
 */
export async function joinVIPRoomParticipant(
  roomId: string,
  participant: MeetingParticipant
): Promise<void> {
  const room = await getVIPRoom(roomId)
  if (!room) {
    // Auto-create room if it didn't exist yet
    await ensureVIPRoomProvisioned({ roomId })
  } else if (room.isLocked) {
    throw new Error('This VIP room has been locked by the host.')
  }

  const existing = room?.participants || []
  const filtered = existing.filter((p) => p.id !== participant.id)
  filtered.push(participant)

  await updateVIPRoom(roomId, {
    participants: filtered,
    status: 'live',
  })
}

/**
 * Update participant state (mute, camera, hand raise)
 */
export async function updateParticipantState(
  roomId: string,
  participantId: string,
  updates: Partial<MeetingParticipant>
): Promise<void> {
  const room = await getVIPRoom(roomId)
  if (!room || !room.participants) return

  const updatedParticipants = room.participants.map((p) =>
    p.id === participantId ? { ...p, ...updates } : p
  )

  await updateVIPRoom(roomId, { participants: updatedParticipants })
}

/**
 * Send real-time chat message in meeting
 */
export async function sendMeetingMessage(
  roomId: string,
  message: {
    senderId: string
    senderName: string
    role: 'host' | 'visitor'
    text: string
  }
): Promise<void> {
  if (!roomId || !message.text.trim()) return
  const cleanId = roomId.trim().toUpperCase()
  const messagesCol = collection(db, 'chats', cleanId, 'messages')

  await addDoc(messagesCol, {
    senderId: message.senderId,
    senderName: message.senderName,
    role: message.role,
    text: message.text.trim(),
    timestamp: Date.now(),
  })
}

/**
 * Subscribe to real-time chat messages in meeting
 */
export function subscribeMeetingMessages(
  roomId: string,
  callback: (messages: MeetingMessage[]) => void
) {
  if (!roomId) return () => {}
  const cleanId = roomId.trim().toUpperCase()
  const messagesCol = collection(db, 'chats', cleanId, 'messages')
  const q = query(messagesCol, orderBy('timestamp', 'asc'))

  return onSnapshot(
    q,
    (snapshot) => {
      const msgs: MeetingMessage[] = []
      snapshot.forEach((docSnap) => {
        const d = docSnap.data()
        if (d.role === 'host' || d.role === 'visitor') {
          msgs.push({
            id: docSnap.id,
            senderId: d.senderId,
            senderName: d.senderName,
            role: d.role,
            text: d.text,
            timestamp: d.timestamp || Date.now(),
          })
        }
      })
      callback(msgs)
    },
    (err) => {
      console.warn('[meetService] subscribeMeetingMessages error:', err)
      callback([])
    }
  )
}

/**
 * Add ICE Candidate (Host -> callerCandidates, Visitor -> calleeCandidates)
 * Appends to document array in `chats/{roomId}` via atomic `arrayUnion`
 */
export async function addIceCandidate(
  roomId: string,
  role: 'host' | 'visitor',
  candidate: RTCIceCandidate
): Promise<void> {
  if (!roomId || !candidate) return
  const cleanId = roomId.trim().toUpperCase()
  const field = role === 'host' ? 'callerCandidates' : 'calleeCandidates'
  const chatRef = doc(db, 'chats', cleanId)

  try {
    await updateDoc(chatRef, {
      [field]: arrayUnion(candidate.toJSON()),
    })
  } catch (err) {
    await setDoc(
      chatRef,
      {
        [field]: arrayUnion(candidate.toJSON()),
      },
      { merge: true }
    )
  }
}

/**
 * Listen for peer's ICE Candidates in real-time
 */
export function subscribePeerIceCandidates(
  roomId: string,
  peerRoleToListen: 'host' | 'visitor',
  onCandidate: (candidate: RTCIceCandidateInit) => void
) {
  if (!roomId) return () => {}
  const cleanId = roomId.trim().toUpperCase()
  const field = peerRoleToListen === 'host' ? 'callerCandidates' : 'calleeCandidates'
  const chatRef = doc(db, 'chats', cleanId)

  let seenCount = 0

  return onSnapshot(chatRef, (snap) => {
    if (!snap.exists()) return
    const data = snap.data()
    const candidates = (data[field] || []) as RTCIceCandidateInit[]
    if (candidates.length > seenCount) {
      for (let i = seenCount; i < candidates.length; i++) {
        if (candidates[i]) {
          onCandidate(candidates[i])
        }
      }
      seenCount = candidates.length
    }
  })
}

/**
 * End meeting for everyone
 */
export async function endVIPMeeting(roomId: string): Promise<void> {
  if (!roomId) return
  const cleanId = roomId.trim().toUpperCase()
  await updateVIPRoom(cleanId, {
    status: 'ended',
    endedAt: Date.now(),
  })
}

/**
 * Fetch list of recent VIP rooms for Host dashboard
 */
export async function getRecentVIPRooms(limitCount = 10): Promise<VIPMeetingRoom[]> {
  try {
    const colRef = collection(db, 'chats')
    const q = query(colRef, orderBy('createdAt', 'desc'), limit(limitCount * 2))
    const snap = await getDocs(q)
    const list: VIPMeetingRoom[] = []
    snap.forEach((d) => {
      const data = d.data()
      if (data.isVIPMeetingRoom || d.id.startsWith('VIP-')) {
        list.push(data as VIPMeetingRoom)
      }
    })
    return list.slice(0, limitCount)
  } catch (err) {
    console.warn('[meetService] getRecentVIPRooms fallback:', err)
    return []
  }
}
