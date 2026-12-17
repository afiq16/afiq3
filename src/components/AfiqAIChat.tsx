import React, { useState, useRef, useEffect } from 'react'
import { sound } from '../utils/sound'
import {
  subscribeAdminPresence,
  getOrCreateChatThread,
  subscribeChatMessages,
  sendChatMessage,
  markChatReadByVisitor,
  DEFAULT_ADMIN_PRESENCE,
  isAfiqOnline,
  submitContactMessage,
  updateVisitorIdentity,
  clearVisitorChat,
} from '../services/dbService'
import type {
  ChatUser,
  ChatMessage,
  AdminPresence,
} from '../types'
import {
  extractVIPRoomInfo,
  ensureVIPRoomProvisioned,
} from '../services/meetService'
import {
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Calendar,
  Clock,
  Video,
  ExternalLink,
  CalendarCheck,
  Check,
  CheckCircle2,
  Radio,
  ArrowRight,
  Shield,
  Copy,
  ChevronRight,
  Pencil,
  Trash2,
  UserCheck,
} from 'lucide-react'

const KNOWLEDGE_BASE: { keywords: string[]; response: string }[] = [
  {
    keywords: ['stack', 'tech', 'skills', 'technologies', 'tools', 'languages'],
    response:
      "Afiq specializes in Python, React 19, Modern JavaScript, HTML5/CSS3 (Tailwind CSS v4), Three.js for 3D graphics, and full-stack integration with Firebase Firestore.",
  },
  {
    keywords: ['studyroom', 'study room', 'ocr', 'pomodoro'],
    response:
      "StudyRoom Pro is one of Afiq's signature full-stack platforms! It features a strict daily accountability log, Tesseract OCR syllabus scanner, timed model test quizzes, Pomodoro timer, formula cheat sheet, and study streaks.",
  },
  {
    keywords: ['hire', 'available', 'job', 'internship', 'contact', 'freelance'],
    response:
      "Yes! Afiq is actively open for creative developer positions, modern web internships, and ambitious freelance projects. You can connect directly via email at contact.afiq16@gmail.com or scroll to the Contact section below.",
  },
  {
    keywords: ['design', 'video', 'creative', 'motion', 'animation'],
    response:
      "Afiq is passionate about Creative Visual Design, Video Editing, Motion Graphics, and 3D web experiences with Three.js and Framer Motion.",
  },
  {
    keywords: ['github', 'code', 'repo', 'source'],
    response:
      "You can explore all of Afiq's open source code repositories on GitHub at: https://github.com/afiq16",
  },
]

export const AfiqAIChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [inputVal, setInputVal] = useState('')
  const [presence, setPresence] = useState<AdminPresence>(DEFAULT_ADMIN_PRESENCE)
  const [now, setNow] = useState(Date.now())

  // Check heartbeat freshness every 10s to detect if Afiq went offline
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10000)
    return () => clearInterval(timer)
  }, [])

  const isOnline = isAfiqOnline(presence, now)
  
  // Stored visitor profile (one identity per device/browser)
  const [chatUser, setChatUser] = useState<ChatUser | null>(() => {
    try {
      const saved = localStorage.getItem('afiq_live_chat_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  // Registration form inputs
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)

  // Live Chat state with instant deterministic fallback
  const [chatId, setChatId] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem('afiq_live_chat_user')
      if (saved) {
        const u = JSON.parse(saved)
        return u.id || `visitor_${u.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}`
      }
      return null
    } catch {
      return null
    }
  })

  // 100% Cloud Firestore synchronized messages (no localStorage bottlenecks)
  const [liveMessages, setLiveMessages] = useState<ChatMessage[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  // Meeting requesting state
  const [isSlotPickerOpen, setIsSlotPickerOpen] = useState(false)
  const [customSlotDate, setCustomSlotDate] = useState('')
  const [customSlotTime, setCustomSlotTime] = useState('')
  const [copiedLink, setCopiedLink] = useState<string | null>(null)

  // Profile editing state
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false)
  const [isClearingChat, setIsClearingChat] = useState(false)
  const [isSubmittingMessage, setIsSubmittingMessage] = useState(false)
  const [profileToast, setProfileToast] = useState<string | null>(null)

  const isSendingRef = useRef(false)
  const notifiedOfflineRef = useRef(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 1. Subscribe to Admin Presence (Online / Offline status)
  useEffect(() => {
    const unsub = subscribeAdminPresence((pres) => {
      setPresence(pres)
    })
    return () => unsub()
  }, [])

  // 1.5 Listen for global open chat events (e.g. from Review section VIP Consultation card)
  useEffect(() => {
    const handleOpenChat = (e: Event) => {
      const customEvent = e as CustomEvent<{ requestMeeting?: boolean }>
      setIsOpen(true)
      if (customEvent.detail?.requestMeeting) {
        setIsSlotPickerOpen(true)
      }
    }
    window.addEventListener('open-afiq-chat', handleOpenChat)
    return () => window.removeEventListener('open-afiq-chat', handleOpenChat)
  }, [])

  // 2. Initialize or restore chat thread if user is known
  useEffect(() => {
    if (!chatUser) return
    const initThread = async () => {
      try {
        const id = await getOrCreateChatThread(chatUser)
        setChatId(id)
      } catch (err) {
        console.warn('Notice: Remote chat thread queued/pending:', err)
      }
    }
    initThread()
  }, [chatUser])

  // 3. Subscribe to real-time chat messages
  useEffect(() => {
    if (!chatId) return
    const unsub = subscribeChatMessages(chatId, (msgs) => {
      // A. If remote messages is empty, the chat has been cleared!
      if (!msgs || msgs.length === 0) {
        setLiveMessages([])
        return
      }

      // B. Deduplicate messages (prevent any consecutive duplicates with same sender and text within 8 seconds)
      const deduplicated: ChatMessage[] = []
      for (const m of msgs) {
        const isDup = deduplicated.some(
          (d) =>
            d.id === m.id ||
            (d.sender === m.sender &&
              d.text.trim() === m.text.trim() &&
              Math.abs(new Date(d.timestamp).getTime() - new Date(m.timestamp).getTime()) < 8000)
        )
        if (!isDup) {
          deduplicated.push(m)
        }
      }

      setLiveMessages(deduplicated)

      if (isOpen) {
        markChatReadByVisitor(chatId).catch(() => {})
      } else {
        const lastMsg = deduplicated[deduplicated.length - 1]
        if (lastMsg && (lastMsg.sender === 'admin' || lastMsg.sender === 'bot')) {
          setUnreadCount((c) => c + 1)
        }
      }
    })
    return () => unsub()
  }, [chatId, isOpen])

  // Auto scroll
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [liveMessages, isOpen, isSlotPickerOpen])

  // Handle visitor registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!regName.trim() || !regEmail.trim()) return

    sound.playClick()
    setIsRegistering(true)

    const normalizedEmail = regEmail.trim().toLowerCase()
    const uid = `visitor_${normalizedEmail.replace(/[^a-zA-Z0-9]/g, '_')}`
    const newUser: ChatUser = {
      id: uid,
      name: regName.trim(),
      email: normalizedEmail,
      phone: regPhone.trim(),
      createdAt: new Date().toISOString(),
    }

    try {
      localStorage.setItem('afiq_live_chat_user', JSON.stringify(newUser))
      setChatUser(newUser)
      setChatId(uid)

      // Initialize welcome message in Firestore
      const welcomeMsg: ChatMessage = {
        id: 'welcome_' + Date.now(),
        sender: 'bot',
        text: `👋 Greetings ${newUser.name}! I am Afiq's Assistant Bot. Afiq is currently ${isOnline ? 'Online' : 'Offline'}. Type any question or message below to start transmission!`,
        timestamp: new Date().toISOString(),
        type: 'text',
      }
      setLiveMessages([welcomeMsg])
      sendChatMessage(uid, welcomeMsg).catch(() => {})

      // Sync thread with cloud if available
      getOrCreateChatThread(newUser).catch((err) => {
        console.warn('Notice: Cloud chat thread sync queued:', err)
      })

      sound.playSuccess()
    } catch (err) {
      console.error('Registration failed:', err)
    } finally {
      setIsRegistering(false)
    }
  }

  // Handle sending a message
  const handleSend = async (textToSend?: string) => {
    if (isSendingRef.current || isSubmittingMessage) return
    const text = (textToSend || inputVal).trim()
    if (!text || !chatUser) return

    isSendingRef.current = true
    setIsSubmittingMessage(true)
    try {
      const activeChatId =
        chatId ||
        chatUser.id ||
        `visitor_${chatUser.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}`

      if (!chatId) setChatId(activeChatId)

      sound.playClick()
      setInputVal('')

      // 1. Transmit visitor message to Firestore chats with complete visitor metadata
      await sendChatMessage(activeChatId, {
        sender: 'visitor',
        text,
        type: 'text',
        metadata: {
          visitorName: chatUser.name,
          visitorEmail: chatUser.email,
          visitorPhone: chatUser.phone || '',
        },
      })

      // 2. Also forward to Admin priority messages inbox
      submitContactMessage({
        name: chatUser.name,
        email: chatUser.email,
        phone: chatUser.phone || '',
        subject: `Live Chat Transmission [${isOnline ? 'Direct' : 'Offline Message'}]`,
        message: text,
      }).catch((err) => console.warn('Contact fallback notice:', err))

      // Check online status in real-time (guaranteed consistent with header status)
      const afiqIsOnline = isAfiqOnline(presence, Date.now())

      // 3. Automated Bot response when Afiq is offline or instant FAQ matches
      if (!afiqIsOnline) {
        // Strictly prevent spamming identical offline replies on every message
        const threadHasOfflineNotice =
          liveMessages.some(
            (m) =>
              m.sender === 'bot' &&
              typeof m.text === 'string' &&
              (m.text.includes('currently offline') || m.text.includes('priority inbox'))
          )

        const localAlreadyNotified =
          localStorage.getItem(`afiq_offline_notified_${activeChatId}`) === 'true'
        const sessionAlreadyNotified =
          sessionStorage.getItem(`afiq_offline_notified_${activeChatId}`) === 'true'
        const alreadyNotified =
          threadHasOfflineNotice ||
          localAlreadyNotified ||
          sessionAlreadyNotified ||
          notifiedOfflineRef.current

        if (!alreadyNotified) {
          // Immediately latch in ref, session, and local storage so subsequent messages in this session won't trigger duplicate offline notice
          notifiedOfflineRef.current = true
          sessionStorage.setItem(`afiq_offline_notified_${activeChatId}`, 'true')
          localStorage.setItem(`afiq_offline_notified_${activeChatId}`, 'true')

          setTimeout(async () => {
            const isOwnerEmail =
              chatUser.email &&
              (chatUser.email.toLowerCase().includes('afiq51661') ||
                chatUser.email.toLowerCase() === 'afiq51661@gmail.com')
            const emailContactNote =
              chatUser.email && !isOwnerEmail
                ? `, or reach out to you via your email at: ${chatUser.email}.`
                : '.'

            let botReply = `👋 Hi ${chatUser.name}! Afiq is currently offline from his terminal. Your transmission has been safely delivered to his priority inbox! As soon as Afiq returns, he will review your transmission and reply directly here${emailContactNote}`

            // Search knowledge base for quick instant answers
            const lower = text.toLowerCase()
            for (const entry of KNOWLEDGE_BASE) {
              if (entry.keywords.some((k) => lower.includes(k))) {
                botReply += `\n\n💡 Quick Bot Insight: ${entry.response}`
                break
              }
            }

            try {
              await sendChatMessage(activeChatId, {
                sender: 'bot',
                text: botReply,
                type: 'text',
              })
              sound.playHover()
            } catch (e) {
              console.warn('Bot reply notice:', e)
            }
          }, 500)
        } else {
          // If already greeted with offline notice, DO NOT repeat the offline greeting!
          // Only reply if the visitor asked a specific knowledge base question
          const lower = text.toLowerCase()
          const matched = KNOWLEDGE_BASE.find((entry) =>
            entry.keywords.some((k) => lower.includes(k))
          )
          if (matched) {
            setTimeout(async () => {
              try {
                await sendChatMessage(activeChatId, {
                  sender: 'bot',
                  text: `🤖 Afiq's Assistant Bot: ${matched.response}`,
                  type: 'text',
                })
                sound.playHover()
              } catch (e) {
                console.warn('FAQ bot notice:', e)
              }
            }, 500)
          }
        }
      } else {
        const lower = text.toLowerCase()
        const matched = KNOWLEDGE_BASE.find((entry) =>
          entry.keywords.some((k) => lower.includes(k))
        )
        if (matched) {
          setTimeout(async () => {
            try {
              await sendChatMessage(activeChatId, {
                sender: 'bot',
                text: `🤖 Afiq's Assistant Bot: ${matched.response}`,
                type: 'text',
              })
              sound.playHover()
            } catch (e) {
              console.warn('FAQ bot notice:', e)
            }
          }, 600)
        }
      }
    } catch (err) {
      console.error('Error handling message send:', err)
    } finally {
      setTimeout(() => {
        isSendingRef.current = false
        setIsSubmittingMessage(false)
      }, 400)
    }
  }

  // Handle requesting a meeting (Step 1 of Meeting Flow)
  const handleRequestMeeting = async () => {
    if (!chatUser) return
    const activeChatId =
      chatId ||
      chatUser.id ||
      `visitor_${chatUser.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}`

    sound.playClick()
    setIsSlotPickerOpen(false)

    try {
      await sendChatMessage(activeChatId, {
        sender: 'visitor',
        text: '📅 I would like to schedule a 1-on-1 meeting/consultation with Afiq.',
        type: 'meeting_request',
        metadata: {
          visitorName: chatUser.name,
          visitorEmail: chatUser.email,
          visitorPhone: chatUser.phone || '',
          requestedAt: new Date().toISOString(),
          status: 'pending_slots',
        },
      })

      submitContactMessage({
        name: chatUser.name,
        email: chatUser.email,
        phone: chatUser.phone || '',
        subject: `[MEETING REQUEST] 1-on-1 Consultation Requested by ${chatUser.name}`,
        message: `Visitor ${chatUser.name} (${chatUser.email}, ${chatUser.phone || 'N/A'}) requested a 1-on-1 consultation session with you. Open Admin Live Chat to dispatch schedule slots!`,
      }).catch(() => {})

      // If Afiq is currently offline, bot assists with available slots after a brief delay
      const afiqIsOnline = isOnline || isAfiqOnline(presence, Date.now())
      if (!afiqIsOnline) {
        setTimeout(async () => {
          const available =
            presence.freeSlots && presence.freeSlots.length > 0
              ? presence.freeSlots
              : DEFAULT_ADMIN_PRESENCE.freeSlots!
          await sendChatMessage(activeChatId, {
            sender: 'bot',
            text: `👋 Hi ${chatUser.name}! Afiq is currently offline, but here are his upcoming available time slots. Please tap your preferred slot so Afiq can review and approve your room:`,
            type: 'meeting_slots',
            metadata: {
              slots: available,
              visitorName: chatUser.name,
              visitorEmail: chatUser.email,
            },
          }).catch(() => {})
        }, 800)
      }
    } catch (err) {
      console.error('Error requesting meeting:', err)
    }
  }

  // Handle selecting a meeting slot (Step 3: Visitor selects slot, awaits Admin approval)
  const handleSelectSlot = async (slotTime: string) => {
    if (!chatUser) return
    const activeChatId =
      chatId ||
      chatUser.id ||
      `visitor_${chatUser.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}`

    sound.playClick()
    setIsSlotPickerOpen(false)

    try {
      await sendChatMessage(activeChatId, {
        sender: 'visitor',
        text: `Selected time slot: ${slotTime}. Awaiting Afiq's confirmation.`,
        type: 'meeting_slot_selected',
        metadata: {
          selectedSlot: slotTime,
          visitorName: chatUser.name,
          visitorEmail: chatUser.email,
          visitorPhone: chatUser.phone || '',
          status: 'pending_admin_approval',
        },
      })

      submitContactMessage({
        name: chatUser.name,
        email: chatUser.email,
        phone: chatUser.phone || '',
        subject: `[SLOT SELECTED] ${chatUser.name} picked ${slotTime}`,
        message: `Visitor ${chatUser.name} has chosen time slot: ${slotTime}.\nPlease open Admin Live Chat to approve and generate Afiq's Meeting Room!`,
      }).catch(() => {})
      sound.playSuccess()
    } catch (err) {
      console.error('Error selecting slot:', err)
    }
  }

  const handleCustomSlotSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customSlotDate || !customSlotTime) return
    const formatted = `${customSlotDate} • ${customSlotTime}`
    handleSelectSlot(formatted)
    setCustomSlotDate('')
    setCustomSlotTime('')
  }

  const handleVisitorJoinRoom = (meta: any) => {
    sound.playClick()
    const { roomId } = extractVIPRoomInfo({
      meetUrl: meta?.meetUrl,
      meetingNumber: meta?.meetingNumber,
      roomName: meta?.roomName,
    })
    const visitorCode = meta?.visitorCode || '202600'
    ensureVIPRoomProvisioned({
      roomId,
      title: meta?.roomName || `Afiq VIP Meeting ${roomId}`,
      visitorCode,
    }).catch(console.warn)

    // Close chat drawer and transition directly into the VIP Meet App
    setIsOpen(false)
    window.location.hash = `#meet?room=${roomId}&code=${visitorCode}`
  }

  const handleCopyVisitorLink = async (meta: any) => {
    sound.playClick()
    const { roomId } = extractVIPRoomInfo({
      meetUrl: meta?.meetUrl,
      meetingNumber: meta?.meetingNumber,
      roomName: meta?.roomName,
    })
    const visitorCode = meta?.visitorCode || '202600'
    ensureVIPRoomProvisioned({
      roomId,
      title: meta?.roomName || `Afiq VIP Meeting ${roomId}`,
      visitorCode,
    }).catch(console.warn)

    const visitorUrl = `${window.location.origin}/#meet?room=${roomId}&code=${visitorCode}`
    await navigator.clipboard.writeText(visitorUrl)
    setCopiedLink(visitorUrl)
    setTimeout(() => setCopiedLink(null), 2500)
  }

  const availableSlots =
    presence.freeSlots && presence.freeSlots.length > 0
      ? presence.freeSlots
      : DEFAULT_ADMIN_PRESENCE.freeSlots!

  // Profile Edit Handlers
  const handleOpenEditProfile = () => {
    if (!chatUser) return
    sound.playClick()
    setEditName(chatUser.name)
    setEditEmail(chatUser.email)
    setEditPhone(chatUser.phone || '')
    setIsEditProfileOpen(true)
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatUser || !editName.trim() || !editEmail.trim()) return
    setIsUpdatingProfile(true)
    sound.playClick()

    const normalizedEmail = editEmail.trim().toLowerCase()
    const updatedUser: ChatUser = {
      ...chatUser,
      name: editName.trim(),
      email: normalizedEmail,
      phone: editPhone.trim(),
    }

    const activeChatId =
      chatId ||
      chatUser.id ||
      `visitor_${normalizedEmail.replace(/[^a-zA-Z0-9]/g, '_')}`

    try {
      const { auditText, hasChanges } = await updateVisitorIdentity(
        chatUser,
        updatedUser,
        activeChatId
      )

      if (hasChanges) {
        // 1. Update localStorage & state
        localStorage.setItem('afiq_live_chat_user', JSON.stringify(updatedUser))
        setChatUser(updatedUser)

        // 2. Optimistic audit message in chat
        const auditMsg: ChatMessage = {
          id: 'audit_' + Date.now(),
          sender: 'bot',
          text: auditText,
          timestamp: new Date().toISOString(),
          type: 'audit',
          metadata: {
            event: 'identity_updated',
            oldName: chatUser.name,
            newName: updatedUser.name,
            oldEmail: chatUser.email,
            newEmail: updatedUser.email,
            oldPhone: chatUser.phone || '',
            newPhone: updatedUser.phone || '',
          },
        }

        setLiveMessages((prev) => [...prev, auditMsg])
        sendChatMessage(activeChatId, auditMsg).catch(() => {})

        sound.playSuccess()
        setProfileToast('Identity updated & logged for Afiq!')
        setTimeout(() => setProfileToast(null), 3500)
      }

      setIsEditProfileOpen(false)
    } catch (err: any) {
      console.error('Error updating identity:', err)
      alert(`Failed to update identity: ${err.message}`)
    } finally {
      setIsUpdatingProfile(false)
    }
  }

  const handleClearLocalChat = async () => {
    if (!window.confirm('Clear all conversation history? This will erase the chat from both this device and the cloud.')) return
    sound.playClick()
    setIsClearingChat(true)
    const activeChatId =
      chatId || (chatUser ? chatUser.id : null)
    if (activeChatId) {
      sessionStorage.removeItem(`afiq_offline_notified_${activeChatId}`)
      localStorage.removeItem(`afiq_offline_notified_${activeChatId}`)
    }
    notifiedOfflineRef.current = false
    setLiveMessages([])

    try {
      if (chatUser) {
        await clearVisitorChat(chatUser.email, activeChatId || undefined, chatUser.name)
      }
      sound.playSuccess()
      setProfileToast('Chat conversation cleared!')
      setTimeout(() => setProfileToast(null), 3000)
    } catch (err) {
      console.warn('Notice clearing chat:', err)
    } finally {
      setIsClearingChat(false)
    }
  }

  return (
    <aside aria-label="Afiq Live Chat & Smart Assistant" className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40">
      {/* Floating Trigger Capsule */}
      {!isOpen && (
        <button
          onClick={() => {
            sound.playClick()
            setIsOpen(true)
            setUnreadCount(0)
            if (chatId) markChatReadByVisitor(chatId)
          }}
          onMouseEnter={() => sound.playHover()}
          className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#0a0d29] border border-cyan-400/40 hover:border-cyan-300 text-white shadow-[0_0_25px_rgba(0,240,255,0.35)] hover:shadow-[0_0_35px_rgba(0,240,255,0.6)] backdrop-blur-xl transition-all duration-300 cursor-pointer transform hover:scale-105"
        >
          <div className="relative">
            <Radio className="w-5 h-5 text-cyan-400 group-hover:rotate-12 transition-transform" />
            <span
              className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${
                isOnline
                  ? 'bg-emerald-400 animate-pulse'
                  : 'bg-slate-500'
              }`}
            />
          </div>
          <span className="font-mono text-xs font-semibold tracking-wider text-cyan-100 hidden sm:inline">
            {isOnline ? 'Live Chat with Afiq' : 'Afiq Bot & Leave Msg'}
          </span>

          {unreadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-400 text-black animate-bounce">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div className="w-[94vw] sm:w-[420px] rounded-3xl bg-[#080b24] border border-cyan-500/30 shadow-[0_20px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(0,240,255,0.25)] flex flex-col h-[560px] overflow-hidden backdrop-blur-2xl animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-[#0a0e2d] border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 font-bold uppercase">
                {isOnline ? (
                  <Radio className="w-5 h-5 text-cyan-300 animate-pulse" />
                ) : (
                  <Bot className="w-5 h-5 text-slate-400" />
                )}
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0a0e2d] ${
                    isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                  }`}
                />
              </div>
              <div>
                <h4 className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                  AFIQ // TRANSMISSION
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                </h4>
                <div className="flex items-center gap-1.5 font-mono text-[10px]">
                  {isOnline ? (
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      Afiq Online &bull; Direct Live Chat
                    </span>
                  ) : (
                    <span className="text-slate-400 font-medium flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                      Afiq Offline &bull; Assistant Bot Active
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  sound.playClick()
                  setIsOpen(false)
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* VIEW A: Registration Screen for First-Time Visitor */}
          {!chatUser ? (
            <div className="flex-1 p-6 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-200 space-y-1">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold text-cyan-300 uppercase">
                    <Shield className="w-3.5 h-3.5" />
                    <span>Direct Identity Setup</span>
                  </div>
                  <p className="text-xs text-slate-300 font-light">
                    Enter your name and email once. Your session will be securely remembered on this device so Afiq can reply to you directly.
                  </p>
                </div>

                <form onSubmit={handleRegister} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      Your Name <span className="text-cyan-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. Alex Hunter"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      Gmail / Work Email <span className="text-cyan-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="e.g. alex@gmail.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      Phone / WhatsApp (Optional)
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="e.g. +880 1700 000000"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isRegistering || !regName.trim() || !regEmail.trim()}
                    className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                  >
                    <span>{isRegistering ? 'Connecting...' : 'Connect With Afiq'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

              <div className="text-center pt-4 border-t border-white/5 text-[10px] font-mono text-slate-500">
                Encrypted Real-Time Link &bull; Single-Device Identity Saved
              </div>
            </div>
          ) : (
            /* VIEW B: Active Live Chat Window */
            <>
              {/* Quick Bar: Visitor Tag & Schedule Meeting Shortcut */}
              <div className="px-3.5 py-2 bg-[#06081c] border-b border-white/5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400 min-w-0">
                  <div className="flex items-center gap-1 truncate max-w-[120px]">
                    <User className="w-3 h-3 text-cyan-400 shrink-0" />
                    <span className="text-cyan-200 font-semibold truncate" title={chatUser.name}>
                      {chatUser.name}
                    </span>
                  </div>
                  <button
                    onClick={handleOpenEditProfile}
                    className="px-2 py-0.5 rounded-md bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer shrink-0"
                    title="Edit your name, email, or phone number"
                  >
                    <Pencil className="w-2.5 h-2.5 text-cyan-400" />
                    <span>Edit Info</span>
                  </button>
                  <button
                    onClick={handleClearLocalChat}
                    disabled={isClearingChat}
                    className="p-1 rounded-md bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                    title="Clear chat on this device and cloud"
                  >
                    <Trash2 className={`w-2.5 h-2.5 ${isClearingChat ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                <button
                  onClick={handleRequestMeeting}
                  className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-violet-500/20 to-cyan-500/20 hover:from-violet-500/30 hover:to-cyan-500/30 border border-violet-500/40 text-violet-200 font-mono text-[10px] flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-[0_0_10px_rgba(139,92,246,0.2)]"
                  title="Request a 1-on-1 meeting with Afiq"
                >
                  <Calendar className="w-3 h-3 text-cyan-400" />
                  <span>Request Meeting</span>
                </button>
              </div>

              {/* Profile Update Toast */}
              {profileToast && (
                <div className="px-3 py-1.5 bg-emerald-500/20 border-b border-emerald-500/30 text-emerald-300 text-[10px] font-mono flex items-center gap-1.5 justify-center animate-fade-in">
                  <UserCheck className="w-3 h-3" />
                  <span>{profileToast}</span>
                </div>
              )}

              {/* Edit Profile Modal Fold */}
              {isEditProfileOpen && (
                <div className="p-4 bg-[#090d29] border-b border-cyan-500/30 space-y-3 animate-fade-in text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                      <Pencil className="w-3 h-3 text-cyan-400" />
                      Edit Your Identity Profile:
                    </span>
                    <button
                      onClick={() => setIsEditProfileOpen(false)}
                      className="text-slate-400 hover:text-white text-xs cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-2.5">
                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 mb-0.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="e.g. Alex Mercer"
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-400/60"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-mono text-slate-400 mb-0.5">
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          placeholder="name@mail.com"
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-400/60"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-slate-400 mb-0.5">
                          Phone (WhatsApp)
                        </label>
                        <input
                          type="tel"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          placeholder="+880..."
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-400/60"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsEditProfileOpen(false)}
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-[10px] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isUpdatingProfile || !editName.trim() || !editEmail.trim()}
                        className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-[10px] font-bold hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                      >
                        <UserCheck className="w-3 h-3" />
                        <span>{isUpdatingProfile ? 'Saving...' : 'Save & Notify Afiq'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Slot Picker Dropdown Fold */}
              {isSlotPickerOpen && (
                <div className="p-4 bg-[#090d29] border-b border-cyan-500/30 space-y-3 animate-fade-in text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      Select Afiq's Open Time Slot:
                    </span>
                    <button
                      onClick={() => setIsSlotPickerOpen(false)}
                      className="text-slate-400 hover:text-white text-xs"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5">
                    {availableSlots.map((slot, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectSlot(slot)}
                        className="text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/50 text-cyan-100 font-mono text-[11px] flex items-center justify-between transition-all cursor-pointer group"
                      >
                        <span>⏱ {slot}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-cyan-400 opacity-60 group-hover:opacity-100" />
                      </button>
                    ))}
                  </div>

                  {/* Custom Propose Form */}
                  <form onSubmit={handleCustomSlotSubmit} className="pt-2 border-t border-white/10 space-y-2">
                    <span className="block font-mono text-[10px] text-slate-400">
                      Or propose your own custom time:
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="date"
                        required
                        value={customSlotDate}
                        onChange={(e) => setCustomSlotDate(e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                      />
                      <input
                        type="time"
                        required
                        value={customSlotTime}
                        onChange={(e) => setCustomSlotTime(e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-[11px] font-bold cursor-pointer"
                    >
                      Confirm Schedule
                    </button>
                  </form>
                </div>
              )}

              {/* Chat Thread Messages */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs flex flex-col">
                {liveMessages.length === 0 && (
                  <div className="my-auto flex flex-col items-center justify-center p-6 text-center space-y-3 opacity-80">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.15)]">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <div className="font-display font-bold text-white text-sm">
                        Direct Transmission Stream
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1.5 font-mono max-w-xs leading-relaxed">
                        {isOnline
                          ? 'Afiq is active on his terminal. Send a message to chat directly in real time!'
                          : 'Afiq is currently offline. Messages sent here will go straight to his priority inbox.'}
                      </p>
                    </div>
                  </div>
                )}
                {liveMessages.map((m) => {
                  const isVisitor = m.sender === 'visitor'
                  const isBot = m.sender === 'bot'
                  const isAdmin = m.sender === 'admin'

                  return (
                    <div
                      key={m.id}
                      className={`flex gap-2.5 ${isVisitor ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isVisitor && (
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            isAdmin
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 font-bold text-[10px]'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {isAdmin ? 'AF' : <Bot className="w-3.5 h-3.5" />}
                        </div>
                      )}

                      <div className="max-w-[85%] space-y-1.5">
                        {m.type === 'audit' ||
                        m.metadata?.event === 'identity_updated' ||
                        m.text.startsWith('📝 Visitor Updated Identity:') ? (
                          <div className="rounded-2xl p-3 bg-gradient-to-r from-cyan-950/60 to-violet-950/60 border border-cyan-400/40 text-cyan-100 space-y-1.5 shadow-lg">
                            <div className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-300 font-bold uppercase tracking-wider">
                              <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Identity Profile Updated</span>
                            </div>
                            <p className="font-mono text-[11px] text-slate-200 whitespace-pre-wrap leading-relaxed">
                              {m.text}
                            </p>
                            <div className="text-[9px] font-mono text-slate-400">
                              Logged & transmitted to Afiq's terminal.
                            </div>
                          </div>
                        ) : (
                          <div
                            className={`rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                              isVisitor
                                ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white rounded-br-none'
                                : isBot
                                ? 'bg-amber-500/10 border border-amber-500/20 text-amber-100 rounded-bl-none'
                                : 'bg-white/[0.06] border border-white/10 text-slate-100 rounded-bl-none shadow-sm'
                            }`}
                          >
                            {isAdmin && (
                              <div className="text-[10px] font-mono text-cyan-400 font-bold mb-1">
                                AFIQ (Direct)
                              </div>
                            )}

                            {isBot && (
                              <div className="text-[9px] font-mono text-amber-400 font-semibold mb-1 flex items-center gap-1">
                                <Sparkles className="w-2.5 h-2.5" />
                                <span>Afiq Assistant Bot</span>
                              </div>
                            )}

                            <p className="whitespace-pre-wrap">{m.text}</p>

                            {/* 1. Meeting Request Card */}
                            {m.type === 'meeting_request' && (
                              <div className="mt-2.5 p-3 rounded-xl bg-[#070b24] border border-violet-500/40 text-violet-100 space-y-1.5 shadow-md">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[10px] font-bold text-violet-300 flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                                    Meeting Requested
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-violet-500/20 text-violet-300 border border-violet-500/40">
                                    AWAITING SLOTS
                                  </span>
                                </div>
                                <div className="text-[10px] font-mono text-cyan-300/90 flex items-center gap-1 pt-0.5">
                                  <Sparkles className="w-3 h-3 text-cyan-400 shrink-0" />
                                  <span>Afiq will send available time windows directly to this chat!</span>
                                </div>
                              </div>
                            )}

                            {/* 2. Interactive Meeting Slots (Admin or Bot shared slots) */}
                            {m.type === 'meeting_slots' && m.metadata?.slots && (
                              <div className="mt-2.5 pt-2 border-t border-white/10 space-y-2">
                                <span className="font-mono text-[10px] text-cyan-300 font-bold block flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-cyan-400" />
                                  Choose Your Preferred Time Window:
                                </span>
                                <div className="grid grid-cols-1 gap-1.5">
                                  {m.metadata.slots.map((s: string, idx: number) => (
                                    <button
                                      key={idx}
                                      onClick={() => handleSelectSlot(s)}
                                      className="w-full text-left px-3 py-2 rounded-xl bg-black/50 hover:bg-cyan-500/20 border border-cyan-400/30 hover:border-cyan-400 text-cyan-100 font-mono text-[11px] flex items-center justify-between transition-all cursor-pointer group shadow-sm hover:shadow-[0_0_12px_rgba(0,240,255,0.2)]"
                                    >
                                      <span className="flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 group-hover:animate-ping" />
                                        ⏱ {s}
                                      </span>
                                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[9px] font-bold uppercase tracking-wider group-hover:bg-cyan-400 group-hover:text-black transition-colors">
                                        Select &rarr;
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* 3. Slot Selected (Waiting for Admin approval or Confirmed) */}
                            {m.type === 'meeting_slot_selected' && (() => {
                              const isSlotApproved =
                                m.status === 'approved' ||
                                m.metadata?.status === 'approved' ||
                                liveMessages.some(
                                  (other) =>
                                    (other.type === 'meeting_approved' || other.type === 'meeting_scheduled') &&
                                    (other.metadata?.meetingTime === (m.metadata?.selectedSlot || m.text) ||
                                      other.metadata?.approvedRoomId)
                                )

                              if (isSlotApproved) {
                                return (
                                  <div className="mt-2.5 p-3 rounded-xl bg-[#03151a] border border-emerald-500/40 text-emerald-100 space-y-2 shadow-md">
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono text-[10px] font-bold text-emerald-300 flex items-center gap-1.5">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                        Slot Confirmed
                                      </span>
                                      <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                                        APPROVED
                                      </span>
                                    </div>
                                    <div className="font-mono text-[12px] font-bold text-white bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/10 flex items-center justify-between">
                                      <span>⏱ {m.metadata?.selectedSlot || m.text}</span>
                                      <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                                        <Check className="w-3 h-3" /> Confirmed
                                      </span>
                                    </div>
                                    <p className="text-[10px] font-mono text-emerald-200/80 flex items-center gap-1">
                                      <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                                      <span>Approved by Afiq! Your exclusive meeting portal is ready below.</span>
                                    </p>
                                  </div>
                                )
                              }

                              return (
                                <div className="mt-2.5 p-3 rounded-xl bg-[#0b0e2b] border border-amber-500/40 text-amber-100 space-y-2 shadow-md">
                                  <div className="flex items-center justify-between">
                                    <span className="font-mono text-[10px] font-bold text-amber-300 flex items-center gap-1.5">
                                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                                      Slot Selected
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                                      WAITING APPROVAL
                                    </span>
                                  </div>
                                  <div className="font-mono text-[12px] font-bold text-white bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/10">
                                    ⏱ {m.metadata?.selectedSlot || m.text}
                                  </div>
                                  <p className="text-[10px] font-mono text-amber-200/80">
                                    ⏳ Waiting for Afiq to review and approve your room link...
                                  </p>
                                </div>
                              )
                            })()}

                            {/* 4. Meeting Approved & Room Generated Card */}
                            {(m.type === 'meeting_approved' || m.type === 'meeting_scheduled') && m.metadata && (
                              <div className="mt-2.5 p-3.5 rounded-2xl bg-gradient-to-br from-[#020517] to-[#08122d] border border-emerald-500/50 text-white space-y-2.5 shadow-[0_0_25px_rgba(16,185,129,0.25)] animate-fade-in">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                                    <CalendarCheck className="w-4 h-4 text-emerald-400" />
                                    Afiq's Meeting Room Ready!
                                  </span>
                                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold uppercase tracking-wider">
                                    APPROVED
                                  </span>
                                </div>

                                <div className="space-y-1 bg-white/[0.04] p-2.5 rounded-xl border border-white/10 font-mono text-[11px]">
                                  <div className="text-cyan-300 font-bold text-xs flex items-center gap-1.5">
                                    <Video className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                    <span>{m.metadata.roomName || "Afiq's Meeting Room"}</span>
                                  </div>
                                  {m.metadata.meetingNumber && (
                                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                      <span className="text-slate-500">Meeting #:</span>
                                      <span className="text-amber-300 font-bold">{m.metadata.meetingNumber}</span>
                                    </div>
                                  )}
                                  <div className="text-[10px] text-slate-300 flex items-center gap-1 pt-0.5">
                                    <Clock className="w-3 h-3 text-emerald-400 shrink-0" />
                                    <span>{m.metadata.meetingTime}</span>
                                  </div>
                                </div>

                                {m.metadata && (m.metadata.meetUrl || m.metadata.meetingNumber) && (() => {
                                  const { roomId } = extractVIPRoomInfo({
                                    meetUrl: m.metadata.meetUrl,
                                    meetingNumber: m.metadata.meetingNumber,
                                    roomName: m.metadata.roomName,
                                  })
                                  const visitorCode = m.metadata.visitorCode || '202600'
                                  const directUrl = `${window.location.origin}/#meet?room=${roomId}&code=${visitorCode}`

                                  return (
                                    <div className="flex items-center gap-2 pt-0.5">
                                      <button
                                        type="button"
                                        onClick={() => handleVisitorJoinRoom(m.metadata)}
                                        className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-black font-mono text-[11px] font-bold hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                                      >
                                        <Video className="w-3.5 h-3.5" />
                                        <span>Enter Afiq's VIP Room</span>
                                      </button>
                                      <a
                                        href={directUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => {
                                          ensureVIPRoomProvisioned({
                                            roomId,
                                            title: m.metadata?.roomName || `Afiq VIP Meeting ${roomId}`,
                                            visitorCode,
                                          }).catch(console.warn)
                                          sound.playClick()
                                        }}
                                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 transition-colors cursor-pointer flex items-center justify-center"
                                        title="Open in New Tab"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </a>
                                      <button
                                        type="button"
                                        onClick={() => handleCopyVisitorLink(m.metadata)}
                                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 transition-colors cursor-pointer"
                                        title="Copy Room Link"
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
                        )}
                      </div>

                      {isVisitor && (
                        <div className="w-6 h-6 rounded-lg bg-violet-500/20 border border-violet-400/30 flex items-center justify-center text-violet-300 shrink-0 mt-0.5">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Box */}
              <div className="p-3 bg-[#0a0e2d] border-t border-white/10 flex items-center gap-2">
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isSubmittingMessage && !isSendingRef.current) {
                      e.preventDefault()
                      handleSend()
                    }
                  }}
                  disabled={isSubmittingMessage}
                  placeholder={
                    isSubmittingMessage
                      ? 'Transmitting...'
                      : isOnline
                      ? 'Message Afiq directly...'
                      : 'Leave a message for Afiq...'
                  }
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60 disabled:opacity-50"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!inputVal.trim() || isSubmittingMessage}
                  className="p-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white disabled:opacity-40 transition-opacity cursor-pointer hover:shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  )
}
