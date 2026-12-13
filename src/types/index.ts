export interface Project {
  id: string
  title: string
  subtitle: string
  description: string
  longDescription?: string
  designConcept?: string
  architecture?: string[]
  badge?: string
  category: 'Web & 3D' | 'Full Stack' | 'Cloud & Systems' | string
  image: string
  screenshots?: string[]
  tags: string[]
  metrics?: string[] | { label: string; value: string }[]
  liveUrl: string
  githubUrl: string
  featured: boolean
  published: boolean
  scheduledPublishAt?: string
  caseStudy?: ProjectCaseStudy
  likes?: number
  views?: number
  year?: string
  sortOrder?: number
  createdAt?: any
  updatedAt?: any
}

export interface Skill {
  id?: string
  name: string
  category: 'Core Web' | 'Core Programming' | 'Databases & Cloud' | 'Modern Web (2026)' | 'Future Vision' | 'Tools & Systems' | string
  masteryBadge: string
  iconName: string
  description: string
  highlight: string
  color: string
  published: boolean
  sortOrder?: number
  createdAt?: any
  updatedAt?: any
}

export interface ServiceOffer {
  id: string
  title: string
  subtitle: string
  description: string
  items: string[]
  icon: string
  accentColor: string
  gradient: string
  published: boolean
  sortOrder?: number
  createdAt?: any
  updatedAt?: any
}

export interface CreativeWork {
  id: string
  title: string
  category: 'Graphic Designs' | 'Posters' | 'Logos & Branding' | 'Social Media Designs' | 'Other Creative Works' | string
  description: string
  clientOrContext: string
  image: string
  tags: string[]
  year: string
  aspectRatio: 'square' | 'portrait' | 'landscape' | 'wide'
  featured?: boolean
  published: boolean
  sortOrder?: number
  createdAt?: any
  updatedAt?: any
}

export interface VisitorReview {
  id: string
  name: string
  roleOrAffiliation?: string
  rating: number // 1-5
  comment: string
  website?: string
  date: string
  status: 'pending' | 'approved' | 'rejected'
  avatarColor?: string
  createdAt?: any
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
  read: boolean
  createdAt?: any
}

export interface SocialLinkItem {
  id: string
  name: string
  url: string
  handle: string
  color: string
  published: boolean
  sortOrder?: number
  createdAt?: any
}

export interface JourneyMilestone {
  id?: string
  year: string
  phase: string
  title: string
  description: string
  skillsLearned: string[]
  status: 'Completed' | 'In Progress' | 'Vision' | string
  icon: string
  published: boolean
  sortOrder?: number
  createdAt?: any
  updatedAt?: any
}

export interface EducationItem {
  id: string
  institution: string
  degree: string
  fieldOfStudy?: string
  startDate?: string
  endDate?: string
  current?: boolean
  description?: string
  sortOrder?: number
}

export interface ProfileSettings {
  name: string
  fullName: string
  headline: string
  subtitle: string
  tagline: string
  bio: string
  location: string
  availability: string
  email: string
  phone?: string
  avatarUrl?: string
  coverUrl?: string
  personalLogoUrl?: string
  country?: string
  division?: string
  district?: string
  city?: string
  area?: string
  address?: string
  languages?: string[]
  interests?: string[]
  careerGoals?: string
  outroHeadline?: string
  outroSubtitle?: string
  education?: EducationItem[] | string
  cvUrl?: string
  cvFilename?: string
  updatedAt?: any
}

export interface MaintenanceSettings {
  enabled: boolean
  title: string
  description: string
  statusType: 'scheduled' | 'emergency' | 'upgrade'
  imageUrl?: string
  returnDateTime?: string // e.g. "2026-12-15T20:00"
  showCountdown: boolean
  announcementNotice?: string
  allowedSocials?: boolean
  contactAllowed?: boolean
  updatedAt?: any
}

export interface Announcement {
  id: string
  title: string
  content: string
  category: 'Update' | 'Release' | 'Milestone' | 'Maintenance' | 'Notice' | string
  imageUrl?: string
  date: string
  isImportant: boolean
  published: boolean
  scheduledPublishAt?: string
  sortOrder?: number
  createdAt?: any
  updatedAt?: any
}

export interface AnalyticsOverview {
  totalVisits: number
  desktopVisits: number
  mobileVisits: number
  tabletVisits: number
  popularProjects?: { id: string; title: string; clicks: number }[]
  trafficSources?: { source: string; count: number }[]
  lastVisitAt?: any
}

export interface ActivityLog {
  id: string
  action: string
  adminEmail: string
  timestamp: string
  details?: string
}

export interface StatItem {
  label: string
  value: string
  subtext: string
  icon: string
}

export interface AdminUser {
  uid: string
  email: string
  role: 'admin' | 'editor'
  createdAt?: any
}

export interface SectionVisibilitySettings {
  hero: boolean
  about: boolean
  services: boolean
  skills: boolean
  featured: boolean
  projects: boolean
  creative: boolean
  journey: boolean
  reviews: boolean
  contact: boolean
  whatsNew?: boolean
  digitalLab?: boolean
  knowledgeHub?: boolean
  guestbook?: boolean
  updatedAt?: any
}

export interface SEOSettings {
  title: string
  description: string
  keywords: string[]
  author: string
  ogImage?: string
  canonicalUrl?: string
  twitterHandle?: string
  updatedAt?: any
}

export interface VisitorPreferences {
  customCursor: boolean
  reducedMotion: boolean
  soundEnabled: boolean
}

/* ==============================================================
   LIVE CHAT & MEETING SCHEDULER TYPES
   ============================================================== */

export interface ChatUser {
  id: string
  name: string
  email: string
  phone?: string
  createdAt?: string
}

export interface ChatMessage {
  id: string
  sender: 'visitor' | 'admin' | 'bot'
  text: string
  timestamp: any
  status?: 'pending' | 'approved' | 'rejected' | 'completed' | string
  type?:
    | 'text'
    | 'meeting_request'
    | 'meeting_slots'
    | 'meeting_slot_selected'
    | 'meeting_approved'
    | 'meeting_scheduled'
    | 'audit'
  metadata?: {
    slots?: string[]
    selectedSlot?: string
    meetingId?: string
    meetingTime?: string
    meetUrl?: string
    meetingNumber?: string
    roomName?: string
    visitorName?: string
    visitorEmail?: string
    phone?: string
    topic?: string
    status?: string
    event?: string
    oldName?: string
    newName?: string
    oldEmail?: string
    newEmail?: string
    oldPhone?: string
    newPhone?: string
    [key: string]: any
  }
}

export interface LiveChatThread {
  id: string
  visitorId: string
  visitorName: string
  visitorEmail: string
  visitorPhone?: string
  lastMessage: string
  lastMessageTime: any
  lastSender: 'visitor' | 'admin' | 'bot'
  unreadAdmin: number
  unreadVisitor: number
  createdAt: any
  updatedAt: any
}

export interface SiteVersionSettings {
  version: string
  releaseName: string
  channel: 'production' | 'staging' | 'beta'
  releasedAt: string
  changelogSummary: string
  features: string[]
  updatedAt?: any
}

export interface ScheduledMeeting {
  id: string
  chatId: string
  visitorName: string
  visitorEmail: string
  visitorPhone?: string
  meetingTime: string // ISO string or human string
  topic?: string
  meetUrl: string
  meetingNumber?: string
  roomName?: string
  status: 'scheduled' | 'live' | 'completed' | 'cancelled'
  createdAt: any
}

export interface AdminPresence {
  isOnline: boolean
  lastSeen: any
  statusText?: string
  freeSlots?: string[]
  fixedMeetingId?: string
  hostMasterCode?: string
  allowedRoomIds?: string[]
}

export interface MeetingParticipant {
  id: string
  name: string
  role: 'host' | 'visitor'
  isMuted: boolean
  isCameraOff: boolean
  isScreenSharing?: boolean
  handRaised?: boolean
  joinedAt: number
}

export interface MeetingMessage {
  id: string
  senderId: string
  senderName: string
  role: 'host' | 'visitor'
  text: string
  timestamp: number
}

export interface VIPMeetingRoom {
  id: string
  roomId: string
  title: string
  hostName: string
  hostCode: string
  visitorCode: string
  status: 'waiting' | 'live' | 'ended'
  isLocked: boolean
  createdAt: number
  endedAt?: number
  participants?: MeetingParticipant[]
  offer?: any
  answer?: any
  callerCandidates?: any[]
  calleeCandidates?: any[]
  isVIPMeetingRoom?: boolean
}

/* ==============================================================
   NEW ADMIN & VISITOR SHOWCASE SYSTEMS TYPES
   ============================================================== */

export interface ProjectCaseStudy {
  projectId: string
  overview: string
  problemStatement: string
  architectureFlow: { step: string; title: string; description: string; tech: string }[]
  challenges: { title: string; solution: string; impact: string }[]
  metrics: { label: string; value: string; change?: string }[]
  codeSnippet?: { title: string; language: string; code: string }
  demoHighlights?: string[]
}

export interface KnowledgePost {
  id: string
  title: string
  slug: string
  summary: string
  category: 'Modern Web' | 'Spatial & 3D' | 'Systems Architecture' | 'Performance Engineering' | string
  tags: string[]
  readTimeMinutes: number
  date: string
  content: string
  codeSnippets?: { title: string; language: string; code: string }[]
  published: boolean
  likes?: number
  sortOrder?: number
  createdAt?: any
  updatedAt?: any
}

export interface GuestbookEntry {
  id: string
  name: string
  location: string
  message: string
  techBadge: string
  avatarColor: string
  stars: number
  verified?: boolean
  createdAt: any
}

export interface AdminRoleUser {
  id: string
  uid?: string
  email: string
  name: string
  role: 'super_admin' | 'editor' | 'moderator'
  status: 'active' | 'suspended'
  permissions: string[]
  addedAt: string
  lastActive?: string
}

export interface VersionSnapshot {
  id: string
  title: string
  description: string
  version: string
  createdBy: string
  createdAt: string
  timestamp: number
  data: {
    profile?: any
    maintenance?: any
    visibility?: any
    siteVersion?: any
    seo?: any
  }
}

export interface SystemHealthReport {
  databaseStatus: 'online' | 'degraded' | 'offline'
  databasePingMs: number
  authStatus: 'connected' | 'error'
  webrtcStatus: 'operational' | 'offline'
  activeConnections: number
  lastChecked: string
  storageStatus: 'connected' | 'offline'
  fpsEstimate?: number
  errors: { id: string; timestamp: string; message: string; severity: 'warning' | 'error' }[]
}


