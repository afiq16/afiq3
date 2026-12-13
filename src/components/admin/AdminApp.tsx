import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { AdminLogin } from './AdminLogin'
import { AdminSidebar, type AdminTab } from './AdminSidebar'
import { AdminOverview } from './AdminOverview'
import { AdminProfile } from './AdminProfile'
import { AdminProjects } from './AdminProjects'
import { AdminSkills } from './AdminSkills'
import { AdminServices } from './AdminServices'
import { AdminCreativeWorks } from './AdminCreativeWorks'
import { AdminJourney } from './AdminJourney'
import { AdminReviews } from './AdminReviews'
import { AdminMessages } from './AdminMessages'
import { AdminSocials } from './AdminSocials'
import { AdminSettings } from './AdminSettings'
import { AdminMaintenance } from './AdminMaintenance'
import { AdminAnnouncements } from './AdminAnnouncements'
import { AdminBackup } from './AdminBackup'
import { AdminLiveChat } from './AdminLiveChat'
import { AdminSystemHealth } from './AdminSystemHealth'
import { AdminRolesManager } from './AdminRolesManager'
import {
  getDashboardMetrics,
  getProjects,
  getSkills,
  getServices,
  getCreativeWorks,
  getJourney,
  getReviews,
  getMessages,
  getSocialLinks,
  getMaintenanceSettings,
  updateMaintenanceSettings,
  getAnnouncements,
  DEFAULT_MAINTENANCE,
  updateProfile,
  createSkill,
  createService,
  createJourneyMilestone,
  createSocialLink,
  subscribeAllChatThreads,
  updateAdminPresence,
  type DashboardMetrics,
} from '../../services/dbService'
import { sound } from '../../utils/sound'
import { PERSONAL_INFO, SKILLS, SERVICES, JOURNEY } from '../../data/portfolioData'
import {
  Menu,
  Sparkles,
  ExternalLink,
  Loader2,
  RefreshCw,
  Eye,
} from 'lucide-react'
import type {
  Project,
  Skill,
  ServiceOffer,
  CreativeWork,
  JourneyMilestone,
  VisitorReview,
  ContactMessage,
  SocialLinkItem,
  MaintenanceSettings,
  Announcement,
} from '../../types'

interface AdminAppProps {
  onReturnHome: () => void
  onOpenPreview?: () => void
}

interface TabErrorBoundaryProps {
  children: React.ReactNode
  tabName: string
  onReset?: () => void
}

interface TabErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

class TabErrorBoundary extends React.Component<TabErrorBoundaryProps, TabErrorBoundaryState> {
  constructor(props: TabErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): TabErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Tab render error in:', this.props.tabName, error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 rounded-2xl glass-panel border border-rose-500/30 bg-rose-500/5 text-rose-200 text-center space-y-4 my-6">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
            <Sparkles className="w-6 h-6 text-rose-400" />
          </div>
          <h3 className="font-display font-bold text-lg text-white">
            Tab Recovery Mode ({this.props.tabName})
          </h3>
          <p className="text-xs font-mono text-rose-300 max-w-md mx-auto">
            {this.state.error?.message || 'An unexpected rendering error occurred in this module.'}
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null })
              if (this.props.onReset) this.props.onReset()
            }}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer"
          >
            Reload Module
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

const INITIAL_METRICS: DashboardMetrics = {
  publishedProjects: 0,
  draftProjects: 0,
  totalGalleryItems: 0,
  pendingReviews: 0,
  approvedReviews: 0,
  unreadMessages: 0,
  totalSkills: 0,
  totalServices: 0,
}

export const AdminApp: React.FC<AdminAppProps> = ({ onReturnHome, onOpenPreview }) => {
  const { currentUser, isAdmin, loading: authLoading, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Data states
  const [metrics, setMetrics] = useState<DashboardMetrics>(INITIAL_METRICS)
  const [projects, setProjects] = useState<Project[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [services, setServices] = useState<ServiceOffer[]>([])
  const [creativeWorks, setCreativeWorks] = useState<CreativeWork[]>([])
  const [journey, setJourney] = useState<JourneyMilestone[]>([])
  const [reviews, setReviews] = useState<VisitorReview[]>([])
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [socials, setSocials] = useState<SocialLinkItem[]>([])
  const [maintenanceSettings, setMaintenanceSettings] = useState<MaintenanceSettings>(DEFAULT_MAINTENANCE)
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [unreadLiveChatCount, setUnreadLiveChatCount] = useState(0)
  const [dataLoading, setDataLoading] = useState(true)

  // Real-time listener for unread live chat messages
  useEffect(() => {
    const unsub = subscribeAllChatThreads((threads) => {
      const totalUnread = threads.reduce((acc, t) => acc + (t.unreadAdmin || 0), 0)
      setUnreadLiveChatCount(totalUnread)
    })
    return () => unsub()
  }, [])

  // Fetch all collections
  const loadAllData = useCallback(async () => {
    setDataLoading(true)
    try {
      const [
        metricsData,
        projectsData,
        skillsData,
        servicesData,
        creativeData,
        journeyData,
        reviewsData,
        messagesData,
        socialsData,
        maintenanceData,
        announcementsData,
      ] = await Promise.all([
        getDashboardMetrics(),
        getProjects(false),
        getSkills(false),
        getServices(false),
        getCreativeWorks(false),
        getJourney(false),
        getReviews('all'),
        getMessages(),
        getSocialLinks(false),
        getMaintenanceSettings(),
        getAnnouncements(false),
      ])

      setMetrics(metricsData)
      setProjects(projectsData)
      setSkills(skillsData)
      setServices(servicesData)
      setCreativeWorks(creativeData)
      setJourney(journeyData)
      setReviews(reviewsData)
      setMessages(messagesData)
      setSocials(socialsData)
      setMaintenanceSettings(maintenanceData)
      setAnnouncements(announcementsData)
    } catch (err) {
      console.error('Error loading admin data from Firestore:', err)
    } finally {
      setDataLoading(false)
    }
  }, [])

  useEffect(() => {
    if (currentUser && isAdmin) {
      loadAllData()
    }
  }, [currentUser, isAdmin, loadAllData])

  // Automatically refresh latest messages whenever admin navigates to Live Chat or Messages
  useEffect(() => {
    if (currentUser && isAdmin && (activeTab === 'livechat' || activeTab === 'messages')) {
      loadAllData()
    }
  }, [activeTab, currentUser, isAdmin, loadAllData])

  // Admin Live Presence Heartbeat (keeps Afiq online only while dashboard is open)
  useEffect(() => {
    if (!currentUser || !isAdmin) return

    const sendHeartbeat = async () => {
      // Respect manual offline mode if set in session
      if (sessionStorage.getItem('afiq_manual_offline') === 'true') {
        return
      }
      try {
        await updateAdminPresence({
          isOnline: true,
          statusText: 'Active on Terminal & Ready to Collaborate',
        })
      } catch (err) {
        console.warn('Presence heartbeat notice:', err)
      }
    }

    sendHeartbeat()
    const interval = setInterval(sendHeartbeat, 25000)

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        sendHeartbeat()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    const handleBeforeUnload = () => {
      updateAdminPresence({
        isOnline: false,
        statusText: 'Offline • Assistant Bot Active',
      }).catch(() => {})
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      handleBeforeUnload()
    }
  }, [currentUser, isAdmin])

  // Seed default portfolio data if database is fresh
  const handleSeedInitialData = async () => {
    try {
      // 1. Profile
      await updateProfile({
        name: PERSONAL_INFO.name,
        fullName: PERSONAL_INFO.fullName,
        headline: PERSONAL_INFO.headline,
        subtitle: PERSONAL_INFO.subtitle,
        tagline: PERSONAL_INFO.tagline,
        bio: PERSONAL_INFO.bio,
        location: PERSONAL_INFO.location,
        availability: PERSONAL_INFO.availability,
        email: PERSONAL_INFO.email,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop',
      })

      // 2. Default Skills from portfolioData
      for (const skill of SKILLS) {
        await createSkill(skill)
      }

      // 3. Default Services from portfolioData
      for (const svc of SERVICES) {
        await createService(svc)
      }

      // 4. Default Journey from portfolioData
      for (const m of JOURNEY) {
        await createJourneyMilestone(m)
      }

      // 5. Default Social Coordinates
      const defaultSocials: Omit<SocialLinkItem, 'id'>[] = [
        {
          name: 'GitHub',
          url: 'https://github.com/',
          handle: '@afiq',
          color: '#00f0ff',
          published: true,
          sortOrder: 1,
        },
        {
          name: 'LinkedIn',
          url: 'https://linkedin.com/in/',
          handle: '@afiq-developer',
          color: '#3b82f6',
          published: true,
          sortOrder: 2,
        },
        {
          name: 'X (Twitter)',
          url: 'https://x.com/',
          handle: '@afiq_dev',
          color: '#c084fc',
          published: true,
          sortOrder: 3,
        },
        {
          name: 'Discord',
          url: 'https://discord.com/',
          handle: 'afiq#0001',
          color: '#818cf8',
          published: true,
          sortOrder: 4,
        },
      ]

      for (const s of defaultSocials) {
        await createSocialLink(s)
      }

      await loadAllData()
    } catch (err) {
      console.error('Error seeding data:', err)
      throw err
    }
  }

  // 1. Auth Loading State
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#030014] text-white flex flex-col items-center justify-center p-4">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
        <p className="font-mono text-xs text-slate-400">Verifying Administrator Access...</p>
      </div>
    )
  }

  // 2. Unauthenticated or Non-Admin state -> Login Form
  if (!currentUser || !isAdmin) {
    return <AdminLogin onBackToSite={onReturnHome} />
  }

  // 3. Authenticated Admin Dashboard Layout
  return (
    <div className="min-h-screen bg-[#030014] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30">
      {/* Sidebar Navigation */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        adminEmail={currentUser.email || 'Admin'}
        unreadMessagesCount={metrics.unreadMessages}
        pendingReviewsCount={metrics.pendingReviews}
        unreadLiveChatCount={unreadLiveChatCount}
        onLogout={async () => {
          await updateAdminPresence({
            isOnline: false,
            statusText: 'Offline • Assistant Bot Active',
          }).catch(() => {})
          await signOut()
          onReturnHome()
        }}
        onViewLiveSite={onReturnHome}
        onOpenPreview={onOpenPreview}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="lg:pl-72 flex flex-col flex-1 min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#060913]/85 border-b border-white/10 backdrop-blur-2xl flex items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sound.playClick()
                setSidebarOpen(true)
              }}
              className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-cyan-400 font-bold">
                {activeTab.toUpperCase()}
              </span>
              <span className="text-slate-600">/</span>
              <span className="text-xs text-slate-400 hidden sm:inline">AFIQ Control Center</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sound.playClick()
                loadAllData()
              }}
              disabled={dataLoading}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Refresh Live Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin text-cyan-400' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              onClick={() => {
                sound.playClick()
                if (onOpenPreview) {
                  onOpenPreview()
                } else {
                  window.location.hash = '#preview'
                  onReturnHome()
                }
              }}
              className="px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 hover:text-amber-200 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="Preview changes as visitor with draft simulator"
            >
              <Eye className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Preview Mode</span>
            </button>

            <button
              onClick={() => {
                sound.playClick()
                onReturnHome()
              }}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500/10 via-violet-500/10 to-pink-500/10 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white text-xs font-mono flex items-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Live Website</span>
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </button>
          </div>
        </header>

        {/* Dynamic Tab Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <TabErrorBoundary tabName={activeTab} onReset={loadAllData}>
            {activeTab === 'overview' && (
              <AdminOverview
                metrics={metrics}
                setActiveTab={setActiveTab}
                onRefresh={loadAllData}
                onSeedData={handleSeedInitialData}
              />
            )}

            {activeTab === 'livechat' && (
              <AdminLiveChat
                inboxMessages={messages}
                onRefreshInbox={loadAllData}
              />
            )}

            {activeTab === 'profile' && <AdminProfile onSaved={loadAllData} />}

            {activeTab === 'projects' && (
              <AdminProjects projects={projects} onRefresh={loadAllData} />
            )}

            {activeTab === 'skills' && (
              <AdminSkills skills={skills} onRefresh={loadAllData} />
            )}

            {activeTab === 'services' && (
              <AdminServices services={services} onRefresh={loadAllData} />
            )}

            {activeTab === 'creative' && (
              <AdminCreativeWorks works={creativeWorks} onRefresh={loadAllData} />
            )}

            {activeTab === 'journey' && (
              <AdminJourney journey={journey} onRefresh={loadAllData} />
            )}

            {activeTab === 'reviews' && (
              <AdminReviews reviews={reviews} onRefresh={loadAllData} />
            )}

            {activeTab === 'messages' && (
              <AdminMessages messages={messages} onRefresh={loadAllData} />
            )}

            {activeTab === 'announcements' && (
              <AdminAnnouncements
                announcements={announcements}
                onRefresh={loadAllData}
              />
            )}

            {activeTab === 'maintenance' && (
              <AdminMaintenance
                settings={maintenanceSettings}
                onSave={async (updated) => {
                  await updateMaintenanceSettings(updated)
                  setMaintenanceSettings(updated)
                }}
                onPreviewPublicSite={onReturnHome}
              />
            )}

            {activeTab === 'socials' && (
              <AdminSocials socials={socials} onRefresh={loadAllData} />
            )}

            {activeTab === 'health' && (
              <AdminSystemHealth onRefreshSite={loadAllData} />
            )}

            {activeTab === 'roles' && <AdminRolesManager />}

            {activeTab === 'backup' && <AdminBackup onRefresh={loadAllData} />}

            {activeTab === 'settings' && <AdminSettings />}
          </TabErrorBoundary>
        </main>
      </div>
    </div>
  )
}
