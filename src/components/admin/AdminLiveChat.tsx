import React, { useState, useEffect, useRef, useMemo } from 'react'
import { collection, query, orderBy, limit, onSnapshot, doc, setDoc } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import {
  subscribeAllChatThreads,
  subscribeChatMessages,
  sendChatMessage,
  markChatReadByAdmin,
  subscribeAdminPresence,
  updateAdminPresence,
  subscribeScheduledMeetings,
  createScheduledMeeting,
  updateScheduledMeeting,
  DEFAULT_ADMIN_PRESENCE,
  COLLECTIONS,
  markMessageRead,
  clearVisitorChat,
  deleteChatThread,
  clearAllMessages,
} from '../../services/dbService'
import type {
  LiveChatThread,
  ChatMessage,
  ScheduledMeeting,
  AdminPresence,
  ContactMessage,
} from '../../types'
import {
  createVIPRoom,
  DEFAULT_HOST_MASTER_CODE,
  DEFAULT_FIXED_ROOM_ID,
  extractVIPRoomInfo,
  ensureVIPRoomProvisioned,
} from '../../services/meetService'

import { sound } from '../../utils/sound'
import {
  MessageSquare,
  Video,
  Send,
  Calendar,
  Clock,
  Sparkles,
  User,
  Bot,
  ExternalLink,
  Copy,
  Check,
  Search,
  Plus,
  Trash2,
  CalendarCheck,
  CheckCircle2,
  Radio,
  Power,
  Phone,
  Mail,
  UserCheck,
  AlertTriangle,
  Shield,
  Key,
  Lock,
} from 'lucide-react'

interface AdminLiveChatProps {
  inboxMessages?: ContactMessage[]
  onRefreshInbox?: () => void
}

function safeIsoDate(val: any): string {
  if (!val) return new Date().toISOString()
  if (typeof val === 'string') return val
  if (typeof val?.toDate === 'function') return val.toDate().toISOString()
  if (typeof val?.seconds === 'number') return new Date(val.seconds * 1000).toISOString()
  if (typeof val === 'number') return new Date(val).toISOString()
  if (val instanceof Date) return val.toISOString()
  return new Date().toISOString()
}

function safeDateMillis(val: any): number {
  if (!val) return 0
  if (typeof val === 'number') return val
  if (typeof val?.toMillis === 'function') return val.toMillis()
  if (typeof val?.toDate === 'function') return val.toDate().getTime()
  if (typeof val?.seconds === 'number') return val.seconds * 1000
  if (val instanceof Date) return val.getTime()
  if (typeof val === 'string') {
    const t = new Date(val).getTime()
    return isNaN(t) ? 0 : t
  }
  return 0
}

export const AdminLiveChat: React.FC<AdminLiveChatProps> = ({
  inboxMessages = [],
  onRefreshInbox,
}) => {
  const [activeTab, setActiveTab] = useState<'chats' | 'meetings'>('chats')
  const [threads, setThreads] = useState<LiveChatThread[]>([])
  const [liveInbox, setLiveInbox] = useState<ContactMessage[]>(inboxMessages)
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [presence, setPresence] = useState<AdminPresence>(DEFAULT_ADMIN_PRESENCE)
  const [meetings, setMeetings] = useState<ScheduledMeeting[]>([])
  const [approvingSlot, setApprovingSlot] = useState<string | null>(null)

  // Clear Thread / Purge All states
  const [threadToClear, setThreadToClear] = useState<LiveChatThread | null>(null)
  const [isClearingThread, setIsClearingThread] = useState(false)
  const [showPurgeAllModal, setShowPurgeAllModal] = useState(false)
  const [isPurgingAll, setIsPurgingAll] = useState(false)

  // Keep liveInbox in sync with prop
  useEffect(() => {
    if (inboxMessages && inboxMessages.length > 0) {
      setLiveInbox(inboxMessages)
    }
  }, [inboxMessages])

  // Real-time listener for incoming messages collection
  useEffect(() => {
    try {
      const colRef = collection(db, COLLECTIONS.MESSAGES)
      const q = query(colRef, orderBy('createdAt', 'desc'), limit(100))
      const unsub = onSnapshot(
        q,
        (snapshot) => {
          const list: ContactMessage[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<ContactMessage, 'id'>),
          }))
          setLiveInbox(list)
        },
        (err) => {
          console.warn('Real-time messages listener notice:', err)
        }
      )
      return () => unsub()
    } catch (e) {
      console.warn('Live messages setup notice:', e)
    }
  }, [])

  // Synthesize rich conversation threads from contact/live chat transmissions
  const inboxThreads = useMemo(() => {
    if (!liveInbox || liveInbox.length === 0) return []

    const map = new Map<string, ContactMessage[]>()
    for (const msg of liveInbox) {
      const key = (msg.email || msg.name || 'visitor').trim().toLowerCase()
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(msg)
    }

    const result: (LiveChatThread & { messagesList?: ChatMessage[] })[] = []

    map.forEach((items, key) => {
      // Sort items chronologically
      const sorted = [...items].sort((a, b) => safeDateMillis(a.createdAt) - safeDateMillis(b.createdAt))

      const latest = sorted[sorted.length - 1]
      const unreadCount = sorted.filter((m) => !m.read).length

      // Convert items to ChatMessage list with initial bot greeting
      const chatMsgs: ChatMessage[] = [
        {
          id: `welcome_${key}`,
          sender: 'bot',
          text: `Direct Link established with visitor: ${latest.name || 'Visitor'}. All direct transmissions and requests are logged below.`,
          timestamp: safeIsoDate(sorted[0]?.createdAt),
          type: 'text',
        },
        ...sorted.map((m) => ({
          id: m.id,
          sender: 'visitor' as const,
          text: m.subject && m.subject !== 'Live Chat Transmission' && !m.subject.startsWith('Live Chat Transmission')
            ? `[${m.subject}]\n${m.message || ''}`
            : m.message || '',
          timestamp: safeIsoDate(m.createdAt),
          type: 'text' as const,
        })),
      ]

      result.push({
        id: `inbox_${key.replace(/[^a-zA-Z0-9]/g, '_')}`,
        visitorId: `visitor_${key.replace(/[^a-zA-Z0-9]/g, '_')}`,
        visitorName: latest.name || 'Visitor',
        visitorEmail: latest.email || key,
        visitorPhone: latest.phone || '',
        lastMessage: typeof latest.message === 'string' ? latest.message : '',
        lastMessageTime: safeIsoDate(latest.createdAt),
        lastSender: 'visitor',
        unreadAdmin: unreadCount,
        unreadVisitor: 0,
        createdAt: safeIsoDate(sorted[0]?.createdAt),
        updatedAt: safeIsoDate(latest.createdAt),
        messagesList: chatMsgs,
      })
    })

    return result.sort((a, b) => safeDateMillis(b.updatedAt) - safeDateMillis(a.updatedAt))
  }, [liveInbox])

  // Merge real-time cloud chat threads with inbox-synthesized threads
  const allThreads = useMemo(() => {
    const combined: (LiveChatThread & { messagesList?: ChatMessage[] })[] = [...threads]
    const existingEmails = new Set(threads.map((t) => (t.visitorEmail || '').toLowerCase().trim()))

    for (const inb of inboxThreads) {
      if (!existingEmails.has((inb.visitorEmail || '').toLowerCase().trim())) {
        combined.push(inb)
      }
    }
    return combined
  }, [threads, inboxThreads])

  // Free slots editor modal / state
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false)
  const [slotsList, setSlotsList] = useState<string[]>(DEFAULT_ADMIN_PRESENCE.freeSlots || [])
  const [newSlotInput, setNewSlotInput] = useState('')
  const [actionToast, setActionToast] = useState<string | null>(null)

  // Meeting scheduler modal
  const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false)
  const [meetingDate, setMeetingDate] = useState('')
  const [meetingTime, setMeetingTime] = useState('')
  const [customMeetUrl, setCustomMeetUrl] = useState('')
  const [copiedLink, setCopiedLink] = useState<string | null>(null)

  // Meeting Room ID & Security Configuration modal
  const [isMeetingConfigOpen, setIsMeetingConfigOpen] = useState(false)
  const [configuredFixedRoomId, setConfiguredFixedRoomId] = useState(DEFAULT_FIXED_ROOM_ID)
  const [configuredMasterCode, setConfiguredMasterCode] = useState(DEFAULT_HOST_MASTER_CODE)
  const [allowedRoomsList, setAllowedRoomsList] = useState<string[]>([DEFAULT_FIXED_ROOM_ID])
  const [newRoomIdInput, setNewRoomIdInput] = useState('')
  const [isSavingMeetingConfig, setIsSavingMeetingConfig] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 1. Subscribe to presence
  useEffect(() => {
    const unsub = subscribeAdminPresence((pres) => {
      setPresence(pres)
      if (pres.freeSlots) {
        setSlotsList(pres.freeSlots)
      }
      if (pres.fixedMeetingId) {
        setConfiguredFixedRoomId(pres.fixedMeetingId)
      }
      if (pres.hostMasterCode) {
        setConfiguredMasterCode(pres.hostMasterCode)
      }
      if (pres.allowedRoomIds && pres.allowedRoomIds.length > 0) {
        setAllowedRoomsList(pres.allowedRoomIds)
      }
    })
    return () => unsub()
  }, [])

  // 2. Subscribe to all threads
  useEffect(() => {
    const unsub = subscribeAllChatThreads((list) => {
      setThreads(list)
    })
    return () => unsub()
  }, [])

  // Auto-select first thread if none is selected
  useEffect(() => {
    if (!selectedThreadId && allThreads.length > 0) {
      setSelectedThreadId(allThreads[0].id)
    }
  }, [allThreads, selectedThreadId])

  // 3. Subscribe to messages of active thread
  useEffect(() => {
    if (!selectedThreadId) return
    const canonicalId = selectedThreadId.replace(/^inbox_/, 'visitor_')
    markChatReadByAdmin(selectedThreadId)
    if (canonicalId !== selectedThreadId) {
      markChatReadByAdmin(canonicalId)
    }
    const unsub = subscribeChatMessages(canonicalId, (msgs) => {
      setMessages(msgs)
    })
    return () => unsub()
  }, [selectedThreadId])

  // 4. Subscribe to meetings
  useEffect(() => {
    const unsub = subscribeScheduledMeetings((list) => {
      setMeetings(list)
    })
    return () => unsub()
  }, [])

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const selectedThread = allThreads.find((t) => t.id === selectedThreadId)
  const inboxSelected = inboxThreads.find((t) => t.id === selectedThreadId)

  // Determine active messages list (from cloud chats or synthesized inbox)
  const displayedMessages = useMemo(() => {
    if (selectedThread?.lastMessage === 'Chat history cleared.' && messages.length === 0) {
      return []
    }
    if (messages.length > 0) return messages
    if (inboxSelected?.messagesList) {
      const nonWelcome = inboxSelected.messagesList.filter((m) => !m.id.startsWith('welcome_'))
      if (nonWelcome.length === 0) return []
      return inboxSelected.messagesList
    }
    return []
  }, [messages, inboxSelected, selectedThread])

  // Mark all messages for selected visitor as read
  const handleMarkThreadRead = async () => {
    if (!selectedThread) return
    sound.playClick()
    if (selectedThread.id && !selectedThread.id.startsWith('inbox_')) {
      await markChatReadByAdmin(selectedThread.id).catch(() => {})
    }
    if (inboxSelected?.messagesList) {
      for (const m of inboxSelected.messagesList) {
        if (!m.id.startsWith('welcome_')) {
          await markMessageRead(m.id, true).catch(() => {})
        }
      }
      if (onRefreshInbox) onRefreshInbox()
    }
    sound.playSuccess()
  }

  // Clear Selected Visitor Chat
  const handleConfirmClearThread = async () => {
    if (!threadToClear) return
    sound.playClick()
    setIsClearingThread(true)
    try {
      await clearVisitorChat(threadToClear.visitorEmail, threadToClear.id, threadToClear.visitorName)
      setMessages([])

      // Instantly filter out this visitor's messages from liveInbox so inboxSelected doesn't bring them back
      setLiveInbox((prev) =>
        prev.filter((m) => {
          const normVisitorEmail = (threadToClear.visitorEmail || '').toLowerCase().trim()
          const normVisitorName = (threadToClear.visitorName || '').toLowerCase().trim()
          const mEmail = (m.email || '').toLowerCase().trim()
          const mName = (m.name || '').toLowerCase().trim()
          if (normVisitorEmail && mEmail === normVisitorEmail) return false
          if (normVisitorName && mName === normVisitorName) return false
          return true
        })
      )

      // Mark the thread as cleared in state
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadToClear.id
            ? { ...t, lastMessage: 'Chat history cleared.', unreadAdmin: 0 }
            : t
        )
      )

      if (onRefreshInbox) onRefreshInbox()
      sound.playSuccess()
      setThreadToClear(null)
    } catch (err: any) {
      console.error('Error clearing thread:', err)
      alert(`Failed to clear chat: ${err.message}`)
    } finally {
      setIsClearingThread(false)
    }
  }

  // Permanently Delete Thread & Subcollection & Contact Messages
  const handleConfirmDeleteThread = async () => {
    if (!threadToClear) return
    sound.playClick()
    setIsClearingThread(true)
    try {
      await deleteChatThread(threadToClear.id, threadToClear.visitorEmail)
      setMessages([])
      if (selectedThreadId === threadToClear.id) {
        setSelectedThreadId(null)
      }

      setLiveInbox((prev) =>
        prev.filter((m) => {
          const normVisitorEmail = (threadToClear.visitorEmail || '').toLowerCase().trim()
          const normVisitorName = (threadToClear.visitorName || '').toLowerCase().trim()
          const mEmail = (m.email || '').toLowerCase().trim()
          const mName = (m.name || '').toLowerCase().trim()
          if (normVisitorEmail && mEmail === normVisitorEmail) return false
          if (normVisitorName && mName === normVisitorName) return false
          return true
        })
      )

      setThreads((prev) => prev.filter((t) => t.id !== threadToClear.id))

      if (onRefreshInbox) onRefreshInbox()
      sound.playSuccess()
      setThreadToClear(null)
    } catch (err: any) {
      console.error('Error deleting thread:', err)
      alert(`Failed to delete thread: ${err.message}`)
    } finally {
      setIsClearingThread(false)
    }
  }

  // Purge All Messages & Chats in Database
  const handleConfirmPurgeAll = async () => {
    sound.playClick()
    setIsPurgingAll(true)
    try {
      await clearAllMessages()
      setMessages([])
      setSelectedThreadId(null)
      setLiveInbox([])
      setThreads([])
      if (onRefreshInbox) onRefreshInbox()
      sound.playSuccess()
      setShowPurgeAllModal(false)
    } catch (err: any) {
      console.error('Error purging messages:', err)
      alert(`Failed to purge messages: ${err.message}`)
    } finally {
      setIsPurgingAll(false)
    }
  }

  // Toggle Admin Online / Offline
  const handleToggleOnline = async () => {
    sound.playClick()
    const nextStatus = !presence.isOnline
    if (nextStatus) {
      sessionStorage.removeItem('afiq_manual_offline')
    } else {
      sessionStorage.setItem('afiq_manual_offline', 'true')
    }
    await updateAdminPresence({
      isOnline: nextStatus,
      statusText: nextStatus
        ? 'Active on Terminal & Ready to Collaborate'
        : 'Offline • Assistant Bot Active',
    })
  }

  // Handle Send Admin Message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!selectedThread || !inputText.trim()) return

    const textToSend = inputText.trim()
    setInputText('')
    sound.playClick()

    const targetChatId = (selectedThread.visitorId || selectedThread.id).replace(/^inbox_/, 'visitor_')

    // 1. Optimistic message
    const adminMsg: ChatMessage = {
      id: 'admin_' + Date.now(),
      sender: 'admin',
      text: textToSend,
      timestamp: new Date().toISOString(),
      type: 'text',
    }

    setMessages((prev) => [...prev, adminMsg])

    try {
      await sendChatMessage(targetChatId, {
        sender: 'admin',
        text: textToSend,
        type: 'text',
        metadata: {
          visitorName: selectedThread.visitorName,
          visitorEmail: selectedThread.visitorEmail,
          visitorPhone: selectedThread.visitorPhone,
        },
      }).catch((err) => console.warn('Cloud chats send notice:', err))

      // Mark visitor messages as read
      if (inboxSelected?.messagesList) {
        for (const m of inboxSelected.messagesList) {
          if (!m.id.startsWith('welcome_')) {
            markMessageRead(m.id, true).catch(() => {})
          }
        }
        if (onRefreshInbox) onRefreshInbox()
      }

      sound.playSuccess()
    } catch (err) {
      console.error('Error sending message:', err)
    }
  }

  // Send Free Slots directly into chat for visitor to choose (Step 2)
  const handleSendFreeSlots = async () => {
    if (!selectedThread) return
    sound.playClick()
    const targetChatId = (selectedThread.visitorId || selectedThread.id).replace(/^inbox_/, 'visitor_')
    const available = slotsList.length > 0 ? slotsList : DEFAULT_ADMIN_PRESENCE.freeSlots!
    
    await sendChatMessage(targetChatId, {
      sender: 'admin',
      text: 'Here are my upcoming available time windows for our 1-on-1 discussion. Tap any slot to confirm your preference:',
      type: 'meeting_slots',
      metadata: {
        slots: available,
        visitorName: selectedThread?.visitorName,
        visitorEmail: selectedThread?.visitorEmail,
      },
    })
  }

  // Approve visitor selected slot & auto-generate exclusive meeting room (Step 4 & 5)
  const handleApproveMeeting = async (slotTime: string, messageDoc?: ChatMessage) => {
    sound.playClick()
    setApprovingSlot(slotTime)

    try {
      const cleanSlotTime = (slotTime.match(/Selected time slot:\s*(.*?)\.\s*Awaiting/)?.[1] || slotTime).trim()
      const visitorEmail = messageDoc?.metadata?.visitorEmail || selectedThread?.visitorEmail || ''
      const visitorName = messageDoc?.metadata?.visitorName || selectedThread?.visitorName || 'Visitor'
      const visitorPhone = messageDoc?.metadata?.visitorPhone || selectedThread?.visitorPhone || ''
      const targetChatId = (
        selectedThread?.visitorId ||
        selectedThread?.id ||
        (visitorEmail ? `visitor_${visitorEmail.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}` : '')
      ).replace(/^inbox_/, 'visitor_')

      if (!targetChatId) {
        throw new Error('Could not identify visitor chat thread. Please select the visitor thread from the sidebar.')
      }

      // Primary Fixed Meeting ID for Afiq
      const fixedRoomId = (presence.fixedMeetingId || DEFAULT_FIXED_ROOM_ID).trim().toUpperCase()
      const hostMasterCode = (presence.hostMasterCode || DEFAULT_HOST_MASTER_CODE).trim()
      const meetingNumber = fixedRoomId.replace(/^VIP-/, '#')
      const roomId = fixedRoomId
      const visitorPasscode = Math.floor(100000 + Math.random() * 900000).toString()
      const roomName = `Afiq's VIP Meeting Room ${meetingNumber}`

      // 1. Create real VIP Meeting Room in Firestore (backed by chats/{roomId})
      await createVIPRoom({
        roomId,
        title: roomName,
        hostName: 'Afiq (VIP Host)',
        hostCode: hostMasterCode,
        visitorCode: visitorPasscode,
      })

      const meetUrl = `${window.location.origin}/#meet?room=${roomId}&code=${visitorPasscode}`

      // 2. Create scheduled meeting in Firestore (skipChatNotification so we send custom approved card)
      await createScheduledMeeting(
        {
          chatId: targetChatId,
          visitorName,
          visitorEmail,
          visitorPhone,
          meetingTime: cleanSlotTime,
          topic: '1-on-1 Consultation & Architecture Discussion',
          meetUrl,
          meetingNumber,
          roomName,
          status: 'scheduled',
        },
        { skipChatNotification: true }
      )

      // 3. Transmit approved meeting card into chat thread
      await sendChatMessage(targetChatId, {
        sender: 'admin',
        text: `🎉 Meeting Approved! Exclusive VIP Room "${roomName}" has been generated for ${cleanSlotTime}. Join using your personal VIP meeting portal below.`,
        type: 'meeting_approved',
        metadata: {
          meetingNumber,
          roomName,
          meetingTime: cleanSlotTime,
          meetUrl,
          roomId,
          visitorCode: visitorPasscode,
          hostCode: hostMasterCode,
          status: 'approved',
          visitorName,
          visitorEmail,
        },
      })

      // 4. Mark the selected slot message document as approved in Firestore and in local state
      if (messageDoc?.id) {
        try {
          const msgDocRef = doc(db, COLLECTIONS.CHATS, targetChatId, 'messages', messageDoc.id)
          await setDoc(
            msgDocRef,
            {
              status: 'approved',
              metadata: {
                status: 'approved',
                approvedMeetingNumber: meetingNumber,
                approvedRoomId: roomId,
                approvedVisitorCode: visitorPasscode,
                approvedAt: new Date().toISOString(),
              },
            },
            { merge: true }
          )
        } catch (e) {
          console.warn('Notice updating slot message doc status:', e)
        }

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === messageDoc.id
              ? {
                  ...msg,
                  status: 'approved',
                  metadata: {
                    ...msg.metadata,
                    status: 'approved',
                    approvedMeetingNumber: meetingNumber,
                    approvedRoomId: roomId,
                    approvedVisitorCode: visitorPasscode,
                  },
                }
              : msg
          )
        )
      }

      setActionToast(`🎉 Meeting Approved! Exclusive VIP Room ${meetingNumber} is now live & transmitted to visitor!`)
      setTimeout(() => setActionToast(null), 5000)
      sound.playSuccess()
    } catch (err: any) {
      console.error('Error approving meeting:', err)
      alert('Approval Error: ' + (err?.message || 'Failed to approve meeting'))
    } finally {
      setApprovingSlot(null)
    }
  }

  // Save free slots to presence
  const handleSaveFreeSlots = async () => {
    sound.playClick()
    await updateAdminPresence({ freeSlots: slotsList })
    setIsSlotModalOpen(false)
  }

  const handleAddSlot = () => {
    if (!newSlotInput.trim()) return
    setSlotsList([...slotsList, newSlotInput.trim()])
    setNewSlotInput('')
  }

  const handleRemoveSlot = (index: number) => {
    setSlotsList(slotsList.filter((_, i) => i !== index))
  }

  // Save fixed meeting ID, host master code, and allowed rooms to presence
  const handleSaveMeetingConfig = async () => {
    sound.playClick()
    setIsSavingMeetingConfig(true)
    try {
      const cleanFixedId = (configuredFixedRoomId.trim().toUpperCase() || DEFAULT_FIXED_ROOM_ID)
      const cleanFixedFormatted = cleanFixedId.startsWith('VIP-') ? cleanFixedId : `VIP-${cleanFixedId}`
      const cleanMasterCode = configuredMasterCode.trim() || DEFAULT_HOST_MASTER_CODE
      const safeAllowedRooms = Array.from(new Set([cleanFixedFormatted, ...allowedRoomsList.filter(Boolean)]))

      await updateAdminPresence({
        fixedMeetingId: cleanFixedFormatted,
        hostMasterCode: cleanMasterCode,
        allowedRoomIds: safeAllowedRooms,
      })

      await ensureVIPRoomProvisioned({
        roomId: cleanFixedFormatted,
        title: `Afiq Executive VIP Suite (${cleanFixedFormatted})`,
      }).catch(console.warn)

      setActionToast(`🔒 Meeting Security Updated! Fixed Room: ${cleanFixedFormatted}`)
      setTimeout(() => setActionToast(null), 4000)
      sound.playSuccess()
      setIsMeetingConfigOpen(false)
    } catch (err: any) {
      console.error('Error saving meeting security settings:', err)
      alert(`Failed to save settings: ${err.message}`)
    } finally {
      setIsSavingMeetingConfig(false)
    }
  }

  const handleAddAllowedRoom = () => {
    if (!newRoomIdInput.trim()) return
    let clean = newRoomIdInput.trim().toUpperCase()
    if (!clean.startsWith('VIP-')) clean = `VIP-${clean}`
    if (!allowedRoomsList.includes(clean)) {
      setAllowedRoomsList([...allowedRoomsList, clean])
    }
    setNewRoomIdInput('')
    sound.playClick()
  }

  const handleRemoveAllowedRoom = (roomIdToRemove: string) => {
    if (roomIdToRemove === configuredFixedRoomId) {
      alert('Cannot remove the primary fixed meeting room ID.')
      return
    }
    setAllowedRoomsList(allowedRoomsList.filter((r) => r !== roomIdToRemove))
    sound.playClick()
  }

  // Direct create meeting for current visitor
  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedThread) return
    sound.playClick()

    const targetChatId = (selectedThread.visitorId || selectedThread.id).replace(/^inbox_/, 'visitor_')
    const formattedTime = `${meetingDate} ${meetingTime}`.trim()
    let finalUrl = customMeetUrl.trim()
    const fixedRoomId = (presence.fixedMeetingId || DEFAULT_FIXED_ROOM_ID).trim().toUpperCase()
    const hostMasterCode = (presence.hostMasterCode || DEFAULT_HOST_MASTER_CODE).trim()
    const meetingNumber = fixedRoomId.replace(/^VIP-/, '#')
    const roomId = fixedRoomId
    const visitorPasscode = Math.floor(100000 + Math.random() * 900000).toString()
    const roomName = `Afiq's VIP Meeting Room ${meetingNumber}`

    if (!finalUrl || finalUrl.includes('jit.si')) {
      await createVIPRoom({
        roomId,
        title: roomName,
        hostName: 'Afiq (VIP Host)',
        hostCode: hostMasterCode,
        visitorCode: visitorPasscode,
      })
      finalUrl = `${window.location.origin}/#meet?room=${roomId}&code=${visitorPasscode}`
    }

    try {
      await createScheduledMeeting(
        {
          chatId: targetChatId,
          visitorName: selectedThread.visitorName,
          visitorEmail: selectedThread.visitorEmail,
          visitorPhone: selectedThread.visitorPhone,
          meetingTime: formattedTime,
          topic: '1-on-1 Consultation & Architecture Review',
          meetUrl: finalUrl,
          meetingNumber,
          roomName,
          status: 'scheduled',
        },
        { skipChatNotification: true }
      )

      // Send approved meeting card into chat thread so visitor immediately sees it
      await sendChatMessage(targetChatId, {
        sender: 'admin',
        text: `📅 Meeting Scheduled! VIP Room "${roomName}" has been scheduled for ${formattedTime}. Join using your personal VIP meeting portal below.`,
        type: 'meeting_approved',
        metadata: {
          meetingNumber,
          roomName,
          meetingTime: formattedTime,
          meetUrl: finalUrl,
          roomId,
          visitorCode: visitorPasscode,
          status: 'scheduled',
          visitorName: selectedThread.visitorName,
          visitorEmail: selectedThread.visitorEmail,
        },
      })

      setIsMeetingModalOpen(false)
      setMeetingDate('')
      setMeetingTime('')
      setCustomMeetUrl('')
      sound.playSuccess()
    } catch (err) {
      console.error('Error scheduling meeting:', err)
    }
  }

  // Copy visitor invite link for VIP meeting
  const handleCopyVIPInviteLink = async (meta: any) => {
    sound.playClick()
    const { roomId } = extractVIPRoomInfo({
      meetUrl: meta?.meetUrl,
      meetingNumber: meta?.meetingNumber,
      roomName: meta?.roomName,
    })
    await ensureVIPRoomProvisioned({
      roomId,
      title: meta?.roomName || `Afiq VIP Meeting ${roomId}`,
      visitorCode: meta?.visitorCode || '202600',
    })
    const visitorCode = meta?.visitorCode || '202600'
    const visitorUrl = `${window.location.origin}/#meet?room=${roomId}&code=${visitorCode}`
    await navigator.clipboard.writeText(visitorUrl)
    setCopiedLink(visitorUrl)
    setTimeout(() => setCopiedLink(null), 2500)
  }

  const filteredThreads = allThreads.filter(
    (t) =>
      t &&
      ((t.visitorName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.visitorEmail || '').toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const pendingMeetingCount = meetings.filter((m) => m.status === 'scheduled').length

  return (
    <div className="space-y-6">
      {/* Top Telemetry & Control Banner */}
      <div className="p-6 rounded-2xl glass-panel border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-2">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>REAL-TIME TRANSMISSION DISPATCH</span>
          </div>
          <h2 className="font-display text-2xl font-black text-white flex items-center gap-2.5">
            LIVE CHAT &amp; MEETING ENGINE
          </h2>
          <p className="text-xs text-slate-400 font-light mt-0.5">
            Instant communication with visitors, automated smart bot offline-fallback, and automated meeting scheduling.
          </p>
        </div>

        {/* Presence and Slot Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={handleToggleOnline}
            className={`px-4 py-2 rounded-xl border font-mono text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              presence.isOnline
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.2)]'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                presence.isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
              }`}
            />
            <span>{presence.isOnline ? 'STATUS: ONLINE' : 'STATUS: OFFLINE (BOT ACTIVE)'}</span>
            <Power className="w-3.5 h-3.5 ml-1 opacity-70" />
          </button>

          <button
            onClick={() => {
              sound.playClick()
              setIsSlotModalOpen(true)
            }}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-200 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Manage Free Slots ({slotsList.length})</span>
          </button>

          <button
            onClick={() => {
              sound.playClick()
              setIsMeetingConfigOpen(true)
            }}
            className="px-3.5 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/40 text-xs font-mono text-violet-200 flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(139,92,246,0.15)]"
            title="Configure Fixed Meeting ID, Master Passcode and Allowed Room Codes"
          >
            <Shield className="w-3.5 h-3.5 text-violet-400" />
            <span>Meeting Security &amp; IDs</span>
          </button>

          <button
            onClick={() => {
              sound.playClick()
              setShowPurgeAllModal(true)
            }}
            className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-mono text-rose-300 flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(244,63,94,0.15)]"
            title="Delete all messages and wipe database chat records"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            <span>Purge All Messages</span>
          </button>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex items-center gap-3 border-b border-white/10 pb-3">
        <button
          onClick={() => {
            sound.playClick()
            setActiveTab('chats')
          }}
          className={`px-4 py-2 rounded-xl font-mono text-xs tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'chats'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(0,240,255,0.2)]'
              : 'text-slate-400 hover:text-white bg-white/[0.02]'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Active Threads ({allThreads.length})</span>
        </button>

        <button
          onClick={() => {
            sound.playClick()
            setActiveTab('meetings')
          }}
          className={`px-4 py-2 rounded-xl font-mono text-xs tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'meetings'
              ? 'bg-violet-500/20 text-violet-300 border border-violet-400/40 shadow-[0_0_15px_rgba(139,92,246,0.2)]'
              : 'text-slate-400 hover:text-white bg-white/[0.02]'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Scheduled Meetings</span>
          {pendingMeetingCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-400 text-black">
              {pendingMeetingCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: CHATS VIEW */}
      {activeTab === 'chats' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[650px]">
          {/* Left Column: Threads List (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl glass-panel border border-white/10 flex flex-col overflow-hidden">
            {/* Search Box */}
            <div className="p-3 border-b border-white/10">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by visitor name / email..."
                  className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50"
                />
              </div>
            </div>

            {/* Threads List */}
            <div className="flex-1 overflow-y-auto divide-y divide-white/5">
              {filteredThreads.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs font-mono">
                  No active visitor threads found.
                </div>
              ) : (
                filteredThreads.map((thread) => {
                  const isSelected = thread.id === selectedThreadId
                  return (
                    <button
                      key={thread.id}
                      onClick={() => {
                        sound.playClick()
                        setSelectedThreadId(thread.id)
                      }}
                      className={`w-full text-left p-4 transition-all flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-500/10 border-l-4 border-l-cyan-400 text-white'
                          : 'hover:bg-white/[0.03] text-slate-300'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-white/10 flex items-center justify-center shrink-0 text-cyan-300 font-bold text-xs uppercase">
                        {(thread.visitorName || thread.visitorEmail || 'VI').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <h4 className="font-semibold text-xs text-white truncate">
                            {thread.visitorName || thread.visitorEmail || 'Visitor'}
                          </h4>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {thread.unreadAdmin > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-400 text-black animate-pulse">
                                {thread.unreadAdmin}
                              </span>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                sound.playClick()
                                setThreadToClear(thread)
                              }}
                              className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-rose-500/10 transition-colors"
                              title="Clear thread"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mb-1">
                          {thread.visitorEmail}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate font-mono">
                          {thread.lastMessage || 'Transmission open'}
                        </p>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>

          {/* Right Column: Chat Window (8 cols) */}
          <div className="lg:col-span-8 rounded-2xl glass-panel border border-white/10 flex flex-col overflow-hidden">
            {selectedThread ? (
              <>
                {/* Chat Top Header */}
                <div className="p-4 bg-[#080d24] border-b border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300 font-bold uppercase">
                      {(selectedThread.visitorName || selectedThread.visitorEmail || 'VI').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm text-white">
                        {selectedThread.visitorName || selectedThread.visitorEmail || 'Visitor'}
                      </h3>
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1 font-mono">
                          <Mail className="w-3 h-3 text-cyan-400" />
                          {selectedThread.visitorEmail}
                        </span>
                        {selectedThread.visitorPhone && (
                          <span className="flex items-center gap-1 font-mono">
                            <Phone className="w-3 h-3 text-emerald-400" />
                            {selectedThread.visitorPhone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions: Direct Email, WhatsApp, Send Slots & Schedule Meeting */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Direct Email Link */}
                    {selectedThread.visitorEmail && (
                      <a
                        href={`mailto:${selectedThread.visitorEmail}?subject=${encodeURIComponent(
                          'Re: Afiq Portfolio Transmission'
                        )}&body=${encodeURIComponent(
                          `Hi ${selectedThread.visitorName},\n\nThank you for reaching out via my portfolio transmission terminal.\n\nBest regards,\nAfiq`
                        )}`}
                        onClick={() => sound.playClick()}
                        className="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
                        title="Open Email Client"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email</span>
                      </a>
                    )}

                    {/* WhatsApp Link if phone is provided */}
                    {selectedThread.visitorPhone && (
                      <a
                        href={`https://wa.me/${(selectedThread.visitorPhone || '').replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sound.playClick()}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
                        title="Chat on WhatsApp"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    {/* Mark Read Button */}
                    <button
                      onClick={handleMarkThreadRead}
                      className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Mark transmissions from this visitor as read"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Mark Read</span>
                    </button>

                    {/* Send Schedule Slots Shortcut */}
                    <button
                      onClick={handleSendFreeSlots}
                      className="px-3 py-1.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-violet-200 font-mono text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm hover:shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                      title="Dispatch available time slots directly to visitor chat"
                    >
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Send Slots (সময়সূচি)</span>
                    </button>

                    <button
                      onClick={() => {
                        sound.playClick()
                        setIsMeetingModalOpen(true)
                      }}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-semibold hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Custom Meeting</span>
                    </button>

                    {/* Clear Selected Thread Button */}
                    <button
                      onClick={() => {
                        sound.playClick()
                        setThreadToClear(selectedThread)
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Clear this visitor's conversation history"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>Clear Chat</span>
                    </button>
                  </div>
                </div>

                {/* Messages Body */}
                <div className="flex-1 p-5 overflow-y-auto space-y-4 font-sans text-xs flex flex-col">
                  {displayedMessages.length === 0 && (
                    <div className="my-auto flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-2">
                      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <p className="font-mono text-xs text-slate-300">Chat history cleared.</p>
                      <p className="font-mono text-[11px] text-slate-500">Send a message below to restart transmission with this visitor.</p>
                    </div>
                  )}
                  {displayedMessages.map((m) => {
                    const isBot = m.sender === 'bot'
                    const isAdmin = m.sender === 'admin'
                    const isAudit =
                      m.type === 'audit' ||
                      m.metadata?.event === 'identity_updated' ||
                      (m.text || '').includes('[IDENTITY UPDATED]') ||
                      (m.text || '').includes('Visitor Updated Identity:')

                    if (isAudit) {
                      return (
                        <div key={m.id} className="flex justify-center my-2">
                          <div className="max-w-[85%] rounded-2xl p-4 bg-gradient-to-r from-amber-500/15 to-yellow-500/10 border border-amber-500/30 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.15)] space-y-1.5">
                            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                              <UserCheck className="w-4 h-4 text-amber-400" />
                              <span>Visitor Identity Profile Updated</span>
                            </div>
                            <p className="whitespace-pre-wrap text-xs text-amber-100 font-mono leading-relaxed">
                              {m.text}
                            </p>
                            <span className="block text-[9px] font-mono text-amber-400/60 pt-1">
                              Logged &bull; Transmitted to Terminal
                            </span>
                          </div>
                        </div>
                      )
                    }

                    return (
                      <div
                        key={m.id}
                        className={`flex gap-3 ${
                          isAdmin ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {!isAdmin && (
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                              isBot
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                            }`}
                          >
                            {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                          </div>
                        )}

                        <div className="max-w-[78%] space-y-2">
                          <div
                            className={`rounded-2xl p-3.5 leading-relaxed ${
                              isAdmin
                                ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white rounded-br-none shadow-md'
                                : isBot
                                ? 'bg-amber-500/10 border border-amber-500/20 text-amber-100 rounded-bl-none'
                                : 'bg-white/[0.05] border border-white/10 text-slate-200 rounded-bl-none'
                            }`}
                          >
                            {isBot && (
                              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 mb-1 flex items-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                <span>Afiq Assistant Bot System</span>
                              </div>
                            )}

                            <p className="whitespace-pre-wrap">{m.text || ''}</p>

                            {/* 1. Meeting Request Card (Visitor asking for meeting) */}
                            {m.type === 'meeting_request' && (
                              <div className="mt-3 p-3.5 rounded-xl bg-[#090e29] border border-violet-500/40 text-violet-100 space-y-2.5 shadow-md">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] font-bold text-violet-300 flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4 text-cyan-400" />
                                    Visitor Requested 1-on-1 Meeting
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-violet-500/20 text-violet-300 border border-violet-500/40">
                                    PENDING SLOTS
                                  </span>
                                </div>
                                <p className="font-mono text-xs text-white">
                                  {m.text}
                                </p>
                                <div className="pt-1">
                                  <button
                                    onClick={handleSendFreeSlots}
                                    className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-mono text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                                  >
                                    <Clock className="w-3.5 h-3.5 text-cyan-300" />
                                    <span>Send Schedule Slots (সময়সূচি পাঠান)</span>
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* 2. Meeting Slots Card (Admin or Bot sent available slots) */}
                            {m.type === 'meeting_slots' && m.metadata?.slots && (
                              <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                                <span className="font-mono text-[10px] uppercase text-cyan-300 font-bold flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-cyan-400" />
                                  Available Time Windows Sent to Visitor:
                                </span>
                                <div className="grid grid-cols-1 gap-1.5">
                                  {m.metadata.slots.map((slot: string, idx: number) => (
                                    <div
                                      key={idx}
                                      className="px-3 py-1.5 rounded-lg bg-black/40 border border-cyan-500/30 text-cyan-200 font-mono text-[11px] flex items-center justify-between"
                                    >
                                      <span>⏱ {slot}</span>
                                      <span className="text-[9px] text-slate-500 font-mono">Offered</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* 3. Slot Selected by Visitor (Awaiting Admin approval or Approved) */}
                            {m.type === 'meeting_slot_selected' && (() => {
                              const isSlotApproved =
                                m.status === 'approved' ||
                                m.metadata?.status === 'approved' ||
                                displayedMessages.some(
                                  (other) =>
                                    (other.type === 'meeting_approved' || other.type === 'meeting_scheduled') &&
                                    (other.metadata?.meetingTime === (m.metadata?.selectedSlot || m.text) ||
                                      other.metadata?.approvedRoomId)
                                )

                              if (isSlotApproved) {
                                return (
                                  <div className="mt-3 p-3.5 rounded-xl bg-[#041720] border border-emerald-500/50 text-emerald-100 space-y-2.5 shadow-md">
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                        Visitor Slot Confirmed:
                                      </span>
                                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                                        SLOT APPROVED & ROOM READY
                                      </span>
                                    </div>
                                    <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 font-mono text-xs font-bold text-white flex items-center justify-between">
                                      <span>⏱ {m.metadata?.selectedSlot || m.text}</span>
                                      <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                                        <Check className="w-3 h-3" /> Approved
                                      </span>
                                    </div>
                                  </div>
                                )
                              }

                              return (
                                <div className="mt-3 p-3.5 rounded-xl bg-[#0b0e2b] border border-amber-500/40 text-amber-100 space-y-3 shadow-md">
                                  <div className="flex items-center justify-between">
                                    <span className="font-mono text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                                      <Clock className="w-4 h-4 text-amber-400" />
                                      Visitor Selected Time Slot:
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                                      AWAITING YOUR APPROVAL
                                    </span>
                                  </div>
                                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 font-mono text-xs font-bold text-white flex items-center justify-between">
                                    <span>⏱ {m.metadata?.selectedSlot || m.text}</span>
                                  </div>
                                  <div className="pt-1 flex items-center gap-2">
                                    <button
                                      onClick={() => handleApproveMeeting(m.metadata?.selectedSlot || m.text, m)}
                                      disabled={approvingSlot === (m.metadata?.selectedSlot || m.text)}
                                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-mono text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-50"
                                    >
                                      <CheckCircle2 className="w-4 h-4 text-black" />
                                      <span>
                                        {approvingSlot === (m.metadata?.selectedSlot || m.text)
                                          ? 'Generating Room...'
                                          : 'Approve & Generate Room (অনুমোদন করুন)'}
                                      </span>
                                    </button>
                                  </div>
                                </div>
                              )
                            })()}

                            {/* 4. Meeting Approved & Room Ready Card */}
                            {(m.type === 'meeting_approved' || m.type === 'meeting_scheduled') && m.metadata && (
                              <div className="mt-3 p-3.5 rounded-xl bg-[#030617] border border-emerald-500/50 text-emerald-100 space-y-2.5 shadow-[0_0_20px_rgba(16,185,129,0.15)]">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                                    <CalendarCheck className="w-4 h-4 text-emerald-400" />
                                    Meeting Room Active
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold uppercase tracking-wider">
                                    CONFIRMED
                                  </span>
                                </div>

                                <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 font-mono text-xs space-y-1">
                                  <div className="text-cyan-300 font-bold flex items-center gap-1.5">
                                    <Video className="w-3.5 h-3.5 text-cyan-400" />
                                    <span>{m.metadata.roomName || "Afiq's Meeting Room"}</span>
                                  </div>
                                  {m.metadata.meetingNumber && (
                                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                      <span>Meeting ID:</span>
                                      <span className="text-amber-300 font-bold">{m.metadata.meetingNumber}</span>
                                    </div>
                                  )}
                                  <div className="text-[10px] text-slate-300 flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-emerald-400" />
                                    <span>{m.metadata.meetingTime}</span>
                                  </div>
                                </div>

                                {m.metadata && (m.metadata.meetUrl || m.metadata.meetingNumber) && (() => {
                                  const { roomId } = extractVIPRoomInfo({
                                    meetUrl: m.metadata.meetUrl,
                                    meetingNumber: m.metadata.meetingNumber,
                                    roomName: m.metadata.roomName,
                                  })
                                  const effectiveRoomId = roomId || presence.fixedMeetingId || DEFAULT_FIXED_ROOM_ID
                                  const hostMasterCode = presence.hostMasterCode || DEFAULT_HOST_MASTER_CODE
                                  const hostUrl = `${window.location.origin}/#meet?room=${effectiveRoomId}&code=${hostMasterCode}&role=host`

                                  return (
                                    <div className="flex items-center gap-2 pt-1">
                                      <a
                                        href={hostUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => {
                                          ensureVIPRoomProvisioned({
                                            roomId,
                                            title: m.metadata?.roomName || `Afiq VIP Meeting ${roomId}`,
                                            visitorCode: m.metadata?.visitorCode || '202600',
                                          }).catch(console.warn)
                                          sound.playClick()
                                        }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-mono text-[10px] font-bold hover:bg-emerald-400 transition cursor-pointer shadow-[0_0_12px_rgba(16,185,129,0.4)]"
                                      >
                                        <Video className="w-3 h-3" />
                                        <span>Join Video Room (Host)</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                      <button
                                        type="button"
                                        onClick={() => handleCopyVIPInviteLink(m.metadata)}
                                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 transition-colors cursor-pointer"
                                        title="Copy Visitor VIP Invite Link"
                                      >
                                        {copiedLink ? (
                                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                    </div>
                                  )
                                })()}
                              </div>
                            )}
                          </div>
                        </div>

                        {isAdmin && (
                          <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 flex items-center justify-center shrink-0 mt-0.5 font-bold text-[10px]">
                            AF
                          </div>
                        )}
                      </div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input Bar */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3 bg-[#080d24] border-t border-white/10 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`Reply to ${selectedThread.visitorName} as Afiq...`}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold disabled:opacity-40 hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Send</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
                <MessageSquare className="w-12 h-12 text-slate-600 mb-3" />
                <p className="font-mono text-xs">Select a visitor thread to initiate transmission.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SCHEDULED MEETINGS VIEW */}
      {activeTab === 'meetings' && (
        <div className="space-y-5">
          {/* Personal VIP Meeting Room Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-violet-950/60 via-[#0e1338] to-cyan-950/40 border border-violet-500/40 shadow-[0_10px_35px_rgba(139,92,246,0.2)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(139,92,246,0.5)]">
                <Video className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-lg text-white">
                    Personal VIP Meeting Portal
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-400/10 border border-emerald-400/30 text-emerald-300 font-mono text-[10px] font-bold">
                    WebRTC Ultra HD
                  </span>
                </div>
                <p className="font-mono text-xs text-slate-400">
                  Auto-create private encrypted meeting rooms. Admin logs in with master code, guests join with unique room code.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto">
              <button
                type="button"
                onClick={() => {
                  sound.playClick()
                  const effectiveRoomId = presence.fixedMeetingId || DEFAULT_FIXED_ROOM_ID
                  const hostMasterCode = presence.hostMasterCode || DEFAULT_HOST_MASTER_CODE
                  window.location.href = `/#meet?room=${effectiveRoomId}&code=${hostMasterCode}&role=host`
                }}
                className="flex-1 md:flex-none px-5 py-3 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-mono text-xs font-bold tracking-wider shadow-[0_0_20px_rgba(139,92,246,0.4)] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Video className="w-4 h-4" />
                <span>Launch VIP Room ({presence.fixedMeetingId || DEFAULT_FIXED_ROOM_ID})</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {meetings.length === 0 ? (
              <div className="col-span-full p-12 text-center rounded-2xl glass-panel border border-white/10 text-slate-500 font-mono text-xs">
                No scheduled meetings yet. When visitors confirm a slot from the chat, they appear here.
              </div>
            ) : (
              meetings.map((meet) => (
                <div
                  key={meet.id}
                  className="p-5 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                        <CalendarCheck className="w-3 h-3 text-cyan-400" />
                        {meet.status.toUpperCase()}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {meet.topic || 'Strategy Session'}
                      </span>
                    </div>

                    <h4 className="font-display font-bold text-base text-white mb-1">
                      {meet.visitorName}
                    </h4>
                    <p className="text-xs text-slate-400 font-mono mb-3">
                      {meet.visitorEmail}
                    </p>

                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                      <div className="flex items-center gap-2 text-xs font-mono text-cyan-200">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{meet.meetingTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    {(() => {
                      const { roomId } = extractVIPRoomInfo({
                        meetUrl: meet.meetUrl,
                        meetingNumber: meet.meetingNumber,
                        roomName: meet.roomName,
                      })
                      const effectiveRoomId = roomId || presence.fixedMeetingId || DEFAULT_FIXED_ROOM_ID
                      const hostMasterCode = presence.hostMasterCode || DEFAULT_HOST_MASTER_CODE
                      const hostUrl = `${window.location.origin}/#meet?room=${effectiveRoomId}&code=${hostMasterCode}&role=host`

                      return (
                        <a
                          href={hostUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            ensureVIPRoomProvisioned({
                              roomId,
                              title: meet.roomName || `Afiq VIP Meeting ${roomId}`,
                              visitorCode: '202600',
                            }).catch(console.warn)
                            sound.playClick()
                          }}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-semibold flex items-center gap-1.5 hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Room (Host)</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )
                    })()}

                    <div className="flex items-center gap-1">
                      {meet.status === 'scheduled' && (
                        <button
                          onClick={async () => {
                            sound.playClick()
                            await updateScheduledMeeting(meet.id, { status: 'completed' })
                          }}
                          className="p-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs"
                          title="Mark Completed"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyVIPInviteLink({
                          meetUrl: meet.meetUrl,
                          meetingNumber: meet.meetingNumber,
                          roomName: meet.roomName,
                        })}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
                        title="Copy Visitor VIP Invite Link"
                      >
                        {copiedLink ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: Free Slots Editor */}
      {isSlotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl bg-[#090d26] border border-cyan-500/30 p-6 space-y-4 shadow-[0_0_50px_rgba(0,240,255,0.2)]">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-white text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                Manage Free Meeting Windows
              </h3>
              <button
                onClick={() => setIsSlotModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-400">
              These pre-defined slots are offered to visitors in the live chat when they request a meeting.
            </p>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {slotsList.map((slot, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-cyan-200"
                >
                  <span>{slot}</span>
                  <button
                    onClick={() => handleRemoveSlot(idx)}
                    className="text-rose-400 hover:text-rose-300 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={newSlotInput}
                onChange={(e) => setNewSlotInput(e.target.value)}
                placeholder="e.g. Tomorrow • 05:00 PM (BST)"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
              />
              <button
                onClick={handleAddSlot}
                className="px-3 py-2 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-mono text-xs hover:bg-cyan-500/30"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
              <button
                onClick={() => setIsSlotModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-mono"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveFreeSlots}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold"
              >
                Save Free Slots
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Direct Meeting Scheduler */}
      {isMeetingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <form
            onSubmit={handleCreateMeeting}
            className="w-full max-w-md rounded-2xl bg-[#090d26] border border-cyan-500/30 p-6 space-y-4 shadow-[0_0_50px_rgba(0,240,255,0.2)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-white text-base flex items-center gap-2">
                <Video className="w-4 h-4 text-cyan-400" />
                Schedule Meeting with {selectedThread?.visitorName}
              </h3>
              <button
                type="button"
                onClick={() => setIsMeetingModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Meeting Date
                </label>
                <input
                  type="date"
                  required
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Meeting Time &amp; Timezone
                </label>
                <input
                  type="time"
                  required
                  value={meetingTime}
                  onChange={(e) => setMeetingTime(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Custom Video Room Link (Optional)
                </label>
                <input
                  type="url"
                  placeholder="Leave empty for auto-generated Personal VIP Room"
                  value={customMeetUrl}
                  onChange={(e) => setCustomMeetUrl(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsMeetingModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-mono"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold"
              >
                Confirm &amp; Send Invite
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: Clear Visitor Chat Modal */}
      {threadToClear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-[#0b0e24] border border-rose-500/40 p-6 space-y-4 shadow-[0_0_50px_rgba(244,63,94,0.25)]">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-white text-base">
                  Manage Visitor Conversation
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  {threadToClear.visitorName} ({threadToClear.visitorEmail})
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Choose an action for this conversation: Clear all chat messages to reset the conversation history, or permanently delete the entire thread from the system.
            </p>

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setThreadToClear(null)}
                disabled={isClearingThread}
                className="px-3.5 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-mono hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearThread}
                disabled={isClearingThread}
                className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {isClearingThread ? 'Processing...' : 'Clear Messages Only'}
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteThread}
                disabled={isClearingThread}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold shadow-[0_0_15px_rgba(244,63,94,0.4)] transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Thread</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Purge All Messages Modal */}
      {showPurgeAllModal && (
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
                  Irreversible Global Action
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              This action will completely wipe <strong>all messages</strong> from the inbox and <strong>all chat conversations</strong> across the entire database. Fresh incoming messages will start with an empty slate.
            </p>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowPurgeAllModal(false)}
                disabled={isPurgingAll}
                className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-mono hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPurgeAll}
                disabled={isPurgingAll}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold shadow-[0_0_20px_rgba(244,63,94,0.5)] transition-all flex items-center gap-2 cursor-pointer"
              >
                {isPurgingAll ? (
                  <span>Purging Database...</span>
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

      {/* MODAL 5: Meeting ID & Security Configuration Modal */}
      {isMeetingConfigOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-[#070a24] border border-violet-500/50 p-6 sm:p-7 space-y-5 shadow-[0_0_60px_rgba(139,92,246,0.35)] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center text-white shadow-lg">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white text-base">
                    Meeting ID &amp; Security Manager
                  </h3>
                  <p className="text-xs text-violet-300/80 font-mono">
                    Permanent VIP Room &amp; Access Controls
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMeetingConfigOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 font-mono text-xs">
              {/* 1. Primary Fixed Meeting ID */}
              <div className="space-y-1.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                <label className="block text-cyan-300 font-bold flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-cyan-400" />
                  Primary Fixed Meeting Room ID (স্থায়ী রুম আইডি)
                </label>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  This is your permanent VIP Room. When you approve any visitor appointment, both you and the visitor join this exact room.
                </p>
                <input
                  type="text"
                  value={configuredFixedRoomId}
                  onChange={(e) => setConfiguredFixedRoomId(e.target.value.toUpperCase())}
                  placeholder="VIP-AFQ-MASTER"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-cyan-500/40 focus:border-cyan-400 text-cyan-200 text-sm font-bold tracking-wider focus:outline-none"
                />
              </div>

              {/* 2. Host Master Code */}
              <div className="space-y-1.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                <label className="block text-violet-300 font-bold flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-violet-400" />
                  Host Master Authorization Passcode (অ্যাডমিন পাসকোড)
                </label>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  Private master passcode that gives you instant Host permissions and unlocks your meeting room.
                </p>
                <input
                  type="text"
                  value={configuredMasterCode}
                  onChange={(e) => setConfiguredMasterCode(e.target.value)}
                  placeholder="AFIQ-VIP-2026"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-violet-500/40 focus:border-violet-400 text-violet-200 text-sm font-bold tracking-wider focus:outline-none"
                />
              </div>

              {/* 3. Manage Additional Allowed Room IDs */}
              <div className="space-y-2 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                <label className="block text-emerald-300 font-bold flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-emerald-400" />
                    Additional Allowed Meeting IDs ({allowedRoomsList.length})
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">Custom Room Codes</span>
                </label>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  You can register special secondary room codes (e.g., for specific projects or clients). Visitors can only enter rooms that you approve.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {allowedRoomsList.map((rId) => {
                    const isPrimary = rId === configuredFixedRoomId
                    return (
                      <div
                        key={rId}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                          isPrimary
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                            : 'bg-white/5 text-slate-300 border-white/10'
                        }`}
                      >
                        <span>{rId}</span>
                        {isPrimary ? (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-400/20 text-cyan-300 uppercase tracking-widest font-mono">
                            PRIMARY
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRemoveAllowedRoom(rId)}
                            className="text-rose-400 hover:text-rose-300 ml-1 text-xs"
                            title="Remove Room ID"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="text"
                    value={newRoomIdInput}
                    onChange={(e) => setNewRoomIdInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddAllowedRoom()
                      }
                    }}
                    placeholder="e.g. VIP-AFQ-CLIENT"
                    className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 text-white text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddAllowedRoom}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add ID</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsMeetingConfigOpen(false)}
                disabled={isSavingMeetingConfig}
                className="px-4 py-2.5 rounded-xl bg-white/5 text-slate-300 text-xs font-mono hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveMeetingConfig}
                disabled={isSavingMeetingConfig}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-mono text-xs font-bold shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSavingMeetingConfig ? (
                  <span>Saving Configuration...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save Security Settings</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Toast Notification */}
      {actionToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md p-4 rounded-2xl bg-[#031c26]/95 border border-emerald-500/60 text-emerald-200 shadow-[0_10px_30px_rgba(16,185,129,0.3)] backdrop-blur-md flex items-center gap-3 animate-fade-in font-mono text-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="flex-1">{actionToast}</span>
          <button
            onClick={() => setActionToast(null)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
