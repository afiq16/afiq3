import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { usePortfolioData } from './hooks/usePortfolioData'
import { AdminApp } from './components/admin/AdminApp'
import { VIPMeetApp } from './components/meet/VIPMeetApp'
import { CustomCursor } from './components/CustomCursor'
import { BackgroundMesh } from './components/BackgroundMesh'
import { MaintenanceScreen } from './components/MaintenanceScreen'
import { AnnouncementModal } from './components/AnnouncementModal'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { WhatICreate } from './components/WhatICreate'
import { Skills } from './components/Skills'
import { FeaturedProject } from './components/FeaturedProject'
import { Projects } from './components/Projects'
import { CreativeGallery } from './components/CreativeGallery'
import { Journey } from './components/Journey'
import { WhatsNew } from './components/WhatsNew'
import { VisitorReviews } from './components/VisitorReviews'
import { Contact } from './components/Contact'
import { CinematicOutro } from './components/CinematicOutro'
import { Footer } from './components/Footer'
import { TerminalModal } from './components/Terminal'
import { AfiqAIChat } from './components/AfiqAIChat'
import { BackToTop } from './components/BackToTop'
import { MobileBottomNav } from './components/MobileBottomNav'
import { VisitorPreferencesModal } from './components/VisitorPreferencesModal'
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal'
import { StandaloneHubPage, type StandaloneHubType } from './components/StandaloneHubPage'
import { ProjectCaseStudyModal } from './components/ProjectCaseStudyModal'
import { DigitalResumeModal } from './components/DigitalResumeModal'
import { DigitalCardModal } from './components/DigitalCardModal'
import { BlogApp } from './blog/BlogApp'
import {
  subscribeMaintenanceSettings,
  updateMaintenanceSettings,
  getAnnouncements,
  recordVisit,
  subscribeSectionVisibility,
  subscribeSiteVersion,
  getSEOSettings,
  DEFAULT_MAINTENANCE,
  DEFAULT_SECTION_VISIBILITY,
} from './services/dbService'
import type {
  MaintenanceSettings,
  Announcement,
  SectionVisibilitySettings,
  SiteVersionSettings,
  Project,
} from './types'

function MainPortfolio() {
  const { isAdmin } = useAuth()
  const [isTerminalOpen, setIsTerminalOpen] = useState(false)
  const [maintenance, setMaintenance] = useState<MaintenanceSettings>(DEFAULT_MAINTENANCE)
  const [previewBypass, setPreviewBypass] = useState(false)
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [siteVersion, setSiteVersion] = useState<SiteVersionSettings>()
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false)
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false)
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false)
  const [selectedCaseStudyProject, setSelectedCaseStudyProject] = useState<Project | null>(null)
  const [isResumeOpen, setIsResumeOpen] = useState(false)
  const [isDigitalCardOpen, setIsDigitalCardOpen] = useState(false)
  const [adminPreviewMode, setAdminPreviewMode] = useState(() => {
    return (
      window.location.search.includes('preview=true') ||
      window.location.hash === '#preview'
    )
  })
  const [showScheduledDrafts, setShowScheduledDrafts] = useState(false)
  const [visibility, setVisibility] = useState<SectionVisibilitySettings>(DEFAULT_SECTION_VISIBILITY)
  const [isAdminMode, setIsAdminMode] = useState(() => {
    return (
      window.location.pathname === '/admin' ||
      window.location.hash === '#admin' ||
      window.location.search.includes('admin=true')
    )
  })
  const [isMeetMode, setIsMeetMode] = useState(() => {
    return (
      window.location.pathname === '/meet' ||
      window.location.hash.startsWith('#meet') ||
      window.location.search.includes('room=') ||
      window.location.search.includes('meet=true')
    )
  })
  const [activeHub, setActiveHub] = useState<StandaloneHubType | null>(() => {
    const hash = window.location.hash
    const path = window.location.pathname
    if (hash === '#digital-lab' || path === '/digital-lab') return 'digital-lab'
    if (hash === '#knowledge-hub' || hash === '#knowledge' || path === '/knowledge-hub' || path === '/knowledge') return 'knowledge-hub'
    if (hash === '#guestbook' || path === '/guestbook') return 'guestbook'
    return null
  })

  // Fetch all live Firestore collections (optionally includes scheduled releases in admin preview)
  const {
    profile,
    projects,
    featuredProject,
    skills,
    services,
    creativeWorks,
    journeyMilestones,
    reviews,
    socialLinks,
    stats,
    refresh,
  } = usePortfolioData({ includeScheduled: adminPreviewMode && showScheduledDrafts })

  // Listen for popstate / hashchange / keyboard shortcuts
  useEffect(() => {
    const handleLocationChange = () => {
      const isRouteAdmin =
        window.location.pathname === '/admin' ||
        window.location.hash === '#admin' ||
        window.location.search.includes('admin=true')
      setIsAdminMode(isRouteAdmin)

      const isRouteMeet =
        window.location.pathname === '/meet' ||
        window.location.hash.startsWith('#meet') ||
        window.location.search.includes('room=') ||
        window.location.search.includes('meet=true')
      setIsMeetMode(isRouteMeet)

      const hash = window.location.hash
      const path = window.location.pathname
      if (hash === '#digital-lab' || path === '/digital-lab') {
        setActiveHub('digital-lab')
      } else if (hash === '#knowledge-hub' || hash === '#knowledge' || path === '/knowledge-hub' || path === '/knowledge') {
        setActiveHub('knowledge-hub')
      } else if (hash === '#guestbook' || path === '/guestbook') {
        setActiveHub('guestbook')
      } else {
        setActiveHub(null)
      }

      const isRoutePreview =
        window.location.search.includes('preview=true') ||
        window.location.hash === '#preview'
      setAdminPreviewMode(isRoutePreview)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Terminal: Ctrl + ` or Cmd + `
      if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault()
        setIsTerminalOpen((prev) => !prev)
      }
      // Toggle Admin: Ctrl + Shift + A
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault()
        setIsAdminMode((prev) => !prev)
      }
    }

    window.addEventListener('popstate', handleLocationChange)
    window.addEventListener('hashchange', handleLocationChange)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('popstate', handleLocationChange)
      window.removeEventListener('hashchange', handleLocationChange)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  // 1. Real-time Firestore Maintenance Synchronization
  useEffect(() => {
    const unsub = subscribeMaintenanceSettings((settings) => {
      setMaintenance(settings)
    })
    return () => unsub()
  }, [])

  // 2. Fetch published announcements
  useEffect(() => {
    getAnnouncements(true)
      .then((list) => setAnnouncements(list))
      .catch((err) => console.warn('Announcements fetch note:', err))
  }, [])

  // 3. Real-time Firestore Section Visibility & Site Version Synchronization
  useEffect(() => {
    const unsubVis = subscribeSectionVisibility((vis) => {
      setVisibility(vis)
    })
    const unsubVer = subscribeSiteVersion((ver) => {
      setSiteVersion(ver)
    })
    return () => {
      unsubVis()
      unsubVer()
    }
  }, [])

  // 4. Dynamic SEO Metadata Configuration
  useEffect(() => {
    getSEOSettings()
      .then((seo) => {
        if (seo.title) {
          document.title = seo.title
        }
        if (seo.description) {
          let metaDesc = document.querySelector('meta[name="description"]')
          if (!metaDesc) {
            metaDesc = document.createElement('meta')
            metaDesc.setAttribute('name', 'description')
            document.head.appendChild(metaDesc)
          }
          metaDesc.setAttribute('content', seo.description)
        }
        if (seo.keywords && seo.keywords.length > 0) {
          let metaKeywords = document.querySelector('meta[name="keywords"]')
          if (!metaKeywords) {
            metaKeywords = document.createElement('meta')
            metaKeywords.setAttribute('name', 'keywords')
            document.head.appendChild(metaKeywords)
          }
          metaKeywords.setAttribute('content', seo.keywords.join(', '))
        }
        if (seo.ogImage) {
          let metaOg = document.querySelector('meta[property="og:image"]')
          if (!metaOg) {
            metaOg = document.createElement('meta')
            metaOg.setAttribute('property', 'og:image')
            document.head.appendChild(metaOg)
          }
          metaOg.setAttribute('content', seo.ogImage)
        }
      })
      .catch((err) => console.warn('SEO settings note:', err))
  }, [])

  // 5. Initial check for reduced motion preference
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const reducedMotion = localStorage.getItem('afiq_reduced_motion') === 'true'
      if (reducedMotion) {
        document.documentElement.classList.add('reduce-motion')
      }
    }
  }, [])

  // 6. Anonymous Telemetry Visit Recording (once per browser session)
  useEffect(() => {
    if (typeof window !== 'undefined' && !sessionStorage.getItem('afiq_session_tracked')) {
      sessionStorage.setItem('afiq_session_tracked', '1')
      const width = window.innerWidth
      const deviceType = width < 640 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop'
      recordVisit(deviceType).catch(() => {})
    }
  }, [])

  const handleOpenAdmin = () => {
    setIsAdminMode(true)
    window.location.hash = 'admin'
  }

  const handleReturnHome = () => {
    setIsAdminMode(false)
    if (window.location.hash === '#admin') {
      history.pushState(null, '', window.location.pathname)
    }
    if (window.location.pathname === '/admin') {
      history.pushState(null, '', '/')
    }
    refresh()
  }

  const handleReturnHomeFromMeet = () => {
    setIsMeetMode(false)
    if (window.location.hash.startsWith('#meet')) {
      history.pushState(null, '', window.location.pathname)
    }
    if (window.location.pathname === '/meet') {
      history.pushState(null, '', '/')
    }
    refresh()
  }

  const handleReturnHomeFromHub = () => {
    setActiveHub(null)
    if (
      window.location.hash === '#digital-lab' ||
      window.location.hash === '#knowledge-hub' ||
      window.location.hash === '#knowledge' ||
      window.location.hash === '#guestbook'
    ) {
      history.pushState(null, '', window.location.pathname)
    }
    if (window.location.pathname !== '/') {
      history.pushState(null, '', '/')
    }
    setTimeout(() => {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
    refresh()
  }

  const handleSwitchHub = (hub: StandaloneHubType) => {
    setActiveHub(hub)
    window.location.hash = `#${hub}`
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Calculate dynamic list of visible sections (honors admin switch & auto-hides empty collections)
  const visibleSections: string[] = []
  if (visibility.hero !== false) visibleSections.push('hero')
  if (visibility.about !== false) visibleSections.push('about')
  if (visibility.services !== false && services && services.length > 0) visibleSections.push('services')
  if (visibility.skills !== false && skills && skills.length > 0) visibleSections.push('skills')
  if (visibility.featured !== false && featuredProject) visibleSections.push('featured')
  if (visibility.projects !== false && projects && projects.length > 0) visibleSections.push('projects')
  if (visibility.creative !== false && creativeWorks && creativeWorks.length > 0) visibleSections.push('creative')
  if (visibility.journey !== false && journeyMilestones && journeyMilestones.length > 0) visibleSections.push('journey')
  if (visibility.whatsNew !== false) visibleSections.push('whats-new')
  if (visibility.reviews !== false) visibleSections.push('reviews')
  if (visibility.contact !== false) visibleSections.push('contact')

  // If in Admin Mode, render the full Private Admin Dashboard
  if (isAdminMode) {
    return (
      <AdminApp
        onReturnHome={handleReturnHome}
        onOpenPreview={() => {
          setIsAdminMode(false)
          setAdminPreviewMode(true)
          window.location.hash = '#preview'
        }}
      />
    )
  }

  // If in VIP Meeting Mode, render the private WebRTC video suite
  if (isMeetMode) {
    return <VIPMeetApp onReturnHome={handleReturnHomeFromMeet} />
  }

  // If in Standalone Hub Page (Digital Lab, Knowledge Hub, or Guestbook), render the dedicated view
  if (activeHub) {
    return (
      <StandaloneHubPage
        hub={activeHub}
        onReturnHome={handleReturnHomeFromHub}
        onSwitchHub={handleSwitchHub}
      />
    )
  }

  // Global Maintenance Mode check:
  // If maintenance is enabled and visitor is not an admin with active preview bypass
  if (maintenance.enabled && (!isAdmin || !previewBypass)) {
    return (
      <MaintenanceScreen
        settings={maintenance}
        socialLinks={socialLinks}
        isAdmin={isAdmin}
        onOpenAdmin={handleOpenAdmin}
        onTogglePreview={() => setPreviewBypass(true)}
        onDisableMaintenance={async () => {
          await updateMaintenanceSettings({ enabled: false })
          setMaintenance((prev) => ({ ...prev, enabled: false }))
        }}
      />
    )
  }

  return (
    <div className="relative min-h-screen bg-[#030014] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200 w-full max-w-full overflow-x-hidden">
      {/* Admin Maintenance Preview Bar */}
      {maintenance.enabled && isAdmin && previewBypass && (
        <aside
          aria-label="Admin Preview Notification"
          className="sticky top-0 z-50 bg-gradient-to-r from-amber-600 via-red-600 to-amber-700 text-white px-4 py-2 text-xs font-mono flex items-center justify-between shadow-xl"
        >
          <div className="flex items-center gap-2 font-bold">
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            <span>ADMIN PREVIEW MODE — MAINTENANCE IS ACTIVE FOR VISITORS</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreviewBypass(false)}
              className="px-2.5 py-1 rounded bg-black/40 hover:bg-black/60 text-white font-semibold transition"
            >
              Exit Preview
            </button>
            <button
              onClick={handleOpenAdmin}
              className="px-2.5 py-1 rounded bg-white text-black font-bold hover:bg-slate-200 transition"
            >
              Admin Dashboard
            </button>
          </div>
        </aside>
      )}

      {/* Admin Live Preview Mode Simulator Bar */}
      {adminPreviewMode && (
        <aside
          aria-label="Admin Preview Mode"
          className="sticky top-0 z-50 bg-gradient-to-r from-amber-600 via-purple-900 to-cyan-900 text-white px-4 py-2 text-xs font-mono flex flex-wrap items-center justify-between gap-2 shadow-2xl border-b border-amber-400/40 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <span className="text-amber-300">ADMIN PREVIEW SIMULATOR:</span>
            <span className="text-white/90 hidden sm:inline">
              Browsing live site through visitor perspective
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <label className="flex items-center gap-1.5 bg-black/40 hover:bg-black/60 px-2.5 py-1 rounded-lg border border-amber-400/30 cursor-pointer select-none transition">
              <input
                type="checkbox"
                checked={showScheduledDrafts}
                onChange={(e) => setShowScheduledDrafts(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-amber-400 focus:ring-0 cursor-pointer"
              />
              <span className="text-[11px] text-amber-200 font-semibold">
                Simulate Scheduled Releases: {showScheduledDrafts ? 'ON' : 'OFF'}
              </span>
            </label>
            <button
              onClick={() => {
                setAdminPreviewMode(false)
                if (window.location.search.includes('preview=true')) {
                  history.pushState(null, '', window.location.pathname)
                }
                if (window.location.hash === '#preview') {
                  history.pushState(null, '', window.location.pathname)
                }
              }}
              className="px-2.5 py-1 rounded-lg bg-black/50 hover:bg-black/70 text-slate-200 font-semibold transition cursor-pointer"
            >
              Exit Preview
            </button>
            <button
              onClick={handleOpenAdmin}
              className="px-3 py-1 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 text-black font-bold hover:shadow-[0_0_12px_rgba(0,240,255,0.4)] transition cursor-pointer"
            >
              Return to Admin
            </button>
          </div>
        </aside>
      )}

      {/* Custom Cursor */}
      <CustomCursor />

      {/* Ambient Cosmic Background */}
      <BackgroundMesh />

      {/* Interactive Terminal Modal */}
      <TerminalModal
        isOpen={isTerminalOpen}
        onClose={() => setIsTerminalOpen(false)}
      />

      {/* Updates & Announcements Modal */}
      <AnnouncementModal
        announcements={announcements}
        isOpen={isAnnouncementModalOpen}
        onClose={() => setIsAnnouncementModalOpen(false)}
      />

      {/* Floating Glass Navbar */}
      <Navbar
        visibleSections={visibleSections}
        onOpenAnnouncements={() => setIsAnnouncementModalOpen(true)}
        announcementsCount={announcements.length}
      />

      {/* Main Content Sections */}
      <main className="relative z-10 flex flex-col w-full max-w-full overflow-x-hidden">
        {/* 1. Hero Section - 3D Intro */}
        {visibility.hero !== false && (
          <Hero
            profile={profile}
            onOpenResume={() => setIsResumeOpen(true)}
            onOpenDigitalCard={() => setIsDigitalCardOpen(true)}
          />
        )}

        {/* 2. About Me */}
        {visibility.about !== false && (
          <About
            profile={profile}
            stats={stats}
            onOpenTerminal={() => setIsTerminalOpen(true)}
            onOpenResume={() => setIsResumeOpen(true)}
            onOpenDigitalCard={() => setIsDigitalCardOpen(true)}
          />
        )}

        {/* 3. What I Create - 3 Premium Service Cards (Auto-hides if empty or disabled) */}
        {visibility.services !== false && services && services.length > 0 && (
          <WhatICreate services={services} />
        )}

        {/* 4. Skills & Technologies (Auto-hides if empty or disabled) */}
        {visibility.skills !== false && skills && skills.length > 0 && (
          <Skills skills={skills} />
        )}

        {/* 5. Featured Project - Flagship Innovation Showcase (Auto-hides if empty or disabled) */}
        {visibility.featured !== false && featuredProject && (
          <FeaturedProject project={featuredProject} />
        )}

        {/* 6. My Projects - 3D Showcase Gallery & Filter (Auto-hides if empty or disabled) */}
        {visibility.projects !== false && projects && projects.length > 0 && (
          <Projects
            projects={projects}
            onOpenCaseStudy={(p) => setSelectedCaseStudyProject(p)}
          />
        )}

        {/* 7. Creative Works & Poster Gallery with Lightbox (Auto-hides if empty or disabled) */}
        {visibility.creative !== false && creativeWorks && creativeWorks.length > 0 && (
          <CreativeGallery artworks={creativeWorks} />
        )}

        {/* 8. Learning Journey Timeline (Auto-hides if empty or disabled) */}
        {visibility.journey !== false && journeyMilestones && journeyMilestones.length > 0 && (
          <Journey milestones={journeyMilestones} />
        )}

        {/* 8.5 What's New & System Releases (Live Firestore Synced) */}
        {visibility.whatsNew !== false && (
          <WhatsNew
            announcements={announcements}
            siteVersion={siteVersion}
            onOpenModal={() => setIsAnnouncementModalOpen(true)}
          />
        )}

        {/* 9. Visitor Reviews & Ratings */}
        {visibility.reviews !== false && (
          <VisitorReviews
            reviews={reviews}
            onReviewSubmitted={refresh}
            onOpenResume={() => setIsResumeOpen(true)}
            onOpenDigitalCard={() => setIsDigitalCardOpen(true)}
          />
        )}

        {/* 10. Contact & Social Coordinates */}
        {visibility.contact !== false && (
          <Contact
            profile={profile}
            socialLinks={socialLinks}
            onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
          />
        )}

        {/* 11. Cinematic Outro */}
        <CinematicOutro profile={profile} />
      </main>

      {/* Floating Back to Top Indicator with Circular Progress Ring */}
      <BackToTop />

      {/* Floating Mobile Bottom Navigation Dock */}
      <MobileBottomNav />

      {/* Visitor Preferences Modal (Cursor, Motion, Audio) */}
      <VisitorPreferencesModal
        isOpen={isPreferencesModalOpen}
        onClose={() => setIsPreferencesModalOpen(false)}
      />

      {/* Privacy & Data Policy Modal */}
      <PrivacyPolicyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />

      {/* Project Case Study Deep-Dive Modal */}
      <ProjectCaseStudyModal
        project={selectedCaseStudyProject}
        isOpen={!!selectedCaseStudyProject}
        onClose={() => setSelectedCaseStudyProject(null)}
      />

      {/* Dynamic Digital Resume Modal (Interactive CV & PDF Print) */}
      <DigitalResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        profile={profile}
        skills={skills}
        projects={projects}
      />

      {/* AFIQ Holographic Digital ID Card Modal */}
      <DigitalCardModal
        isOpen={isDigitalCardOpen}
        onClose={() => setIsDigitalCardOpen(false)}
        profile={profile}
      />

      {/* Interactive Live Chat & Assistant */}
      <AfiqAIChat />

      {/* Footer */}
      <Footer
        profile={profile}
        socialLinks={socialLinks}
        visibleSections={visibleSections}
        onOpenPreferences={() => setIsPreferencesModalOpen(true)}
        onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
        onOpenResume={() => setIsResumeOpen(true)}
        onOpenDigitalCard={() => setIsDigitalCardOpen(true)}
      />
    </div>
  )
}

export function App() {
  const [isBlog, setIsBlog] = useState(() => {
    return (
      window.location.pathname.startsWith('/blog') ||
      window.location.hash.startsWith('#blog')
    )
  })

  useEffect(() => {
    const checkRoute = () => {
      setIsBlog(
        window.location.pathname.startsWith('/blog') ||
        window.location.hash.startsWith('#blog')
      )
    }
    window.addEventListener('popstate', checkRoute)
    window.addEventListener('hashchange', checkRoute)
    return () => {
      window.removeEventListener('popstate', checkRoute)
      window.removeEventListener('hashchange', checkRoute)
    }
  }, [])

  if (isBlog) {
    return <BlogApp />
  }

  return (
    <AuthProvider>
      <MainPortfolio />
    </AuthProvider>
  )
}

export default App
