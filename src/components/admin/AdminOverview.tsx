import React, { useState, useEffect } from 'react'
import type { DashboardMetrics } from '../../services/dbService'
import type { AdminTab } from './AdminSidebar'
import type { AnalyticsOverview, MaintenanceSettings, SiteVersionSettings } from '../../types'
import { getAnalytics, getMaintenanceSettings, subscribeSiteVersion, DEFAULT_SITE_VERSION } from '../../services/dbService'
import { sound } from '../../utils/sound'
import {
  FolderGit2,
  Cpu,
  Palette,
  Star,
  Mail,
  PlusCircle,
  Database,
  Cloud,
  Layers,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Users,
  Monitor,
  Smartphone,
  Tablet,
  ShieldAlert,
  Rocket,
} from 'lucide-react'

interface AdminOverviewProps {
  metrics: DashboardMetrics
  setActiveTab: (tab: AdminTab) => void
  onRefresh: () => void
  onSeedData?: () => Promise<void>
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  metrics,
  setActiveTab,
  onRefresh,
  onSeedData,
}) => {
  const [seeding, setSeeding] = useState(false)
  const [seedSuccess, setSeedSuccess] = useState(false)
  const [analytics, setAnalytics] = useState<AnalyticsOverview>({
    totalVisits: 0,
    desktopVisits: 0,
    mobileVisits: 0,
    tabletVisits: 0,
  })
  const [maintenance, setMaintenance] = useState<MaintenanceSettings | null>(null)
  const [siteVersion, setSiteVersion] = useState<SiteVersionSettings>(DEFAULT_SITE_VERSION)

  useEffect(() => {
    const unsub = subscribeSiteVersion((ver) => {
      setSiteVersion(ver)
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    async function loadStats() {
      try {
        const [aData, mData] = await Promise.all([
          getAnalytics(),
          getMaintenanceSettings(),
        ])
        if (aData) setAnalytics(aData)
        if (mData) setMaintenance(mData)
      } catch (e) {
        console.warn('Overview stats load note:', e)
      }
    }
    loadStats()
  }, [])

  const handleSeed = async () => {
    if (!onSeedData) return
    const confirmed = window.confirm(
      'This will populate Firestore with AFIQ’s skills, services, learning roadmap, and initial settings. Projects collection will remain clean for your real entries. Continue?'
    )
    if (!confirmed) return

    setSeeding(true)
    try {
      await onSeedData()
      setSeedSuccess(true)
      sound.playSuccess()
      setTimeout(() => setSeedSuccess(false), 3000)
    } catch (err) {
      console.error('Seeding error:', err)
      alert('Error initializing data. Please check Firestore security rules.')
    } finally {
      setSeeding(false)
    }
  }

  const statCards = [
    {
      title: 'Website System Version',
      value: siteVersion.version,
      subtitle: `${siteVersion.releaseName} • ${siteVersion.channel}`,
      icon: <Rocket className="w-5 h-5" />,
      color: 'from-cyan-500/25 to-violet-500/15',
      borderColor: 'border-cyan-500/40 shadow-[0_0_20px_rgba(0,240,255,0.15)]',
      textColor: 'text-cyan-300 font-bold',
      action: () => setActiveTab('announcements'),
      actionLabel: 'Manage Version & Releases',
    },
    {
      title: 'Published Projects',
      value: metrics.publishedProjects,
      subtitle: `${metrics.draftProjects} draft(s) stored`,
      icon: <FolderGit2 className="w-5 h-5" />,
      color: 'from-cyan-500/20 to-blue-500/10',
      borderColor: 'border-cyan-500/30',
      textColor: 'text-cyan-400',
      action: () => setActiveTab('projects'),
      actionLabel: 'Manage Projects',
    },
    {
      title: 'Skills & Tech',
      value: metrics.totalSkills,
      subtitle: 'Technical capabilities',
      icon: <Cpu className="w-5 h-5" />,
      color: 'from-violet-500/20 to-purple-500/10',
      borderColor: 'border-violet-500/30',
      textColor: 'text-violet-400',
      action: () => setActiveTab('skills'),
      actionLabel: 'Manage Skills',
    },
    {
      title: 'Services (What I Create)',
      value: metrics.totalServices,
      subtitle: 'Core offerings',
      icon: <Layers className="w-5 h-5" />,
      color: 'from-blue-500/20 to-indigo-500/10',
      borderColor: 'border-blue-500/30',
      textColor: 'text-blue-400',
      action: () => setActiveTab('services'),
      actionLabel: 'Manage Services',
    },
    {
      title: 'Creative Works & Posters',
      value: metrics.totalGalleryItems,
      subtitle: 'Artworks in gallery',
      icon: <Palette className="w-5 h-5" />,
      color: 'from-pink-500/20 to-rose-500/10',
      borderColor: 'border-pink-500/30',
      textColor: 'text-pink-400',
      action: () => setActiveTab('creative'),
      actionLabel: 'Manage Artworks',
    },
    {
      title: 'Visitor Reviews',
      value: metrics.approvedReviews,
      subtitle: `${metrics.pendingReviews} waiting for approval`,
      icon: <Star className="w-5 h-5" />,
      color: 'from-amber-500/20 to-yellow-500/10',
      borderColor:
        metrics.pendingReviews > 0
          ? 'border-amber-500/60 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
          : 'border-amber-500/30',
      textColor: 'text-amber-400',
      action: () => setActiveTab('reviews'),
      actionLabel: metrics.pendingReviews > 0 ? 'Moderate Pending' : 'View Reviews',
    },
    {
      title: 'Contact Transmissions',
      value: metrics.unreadMessages,
      subtitle: 'Unread inquiries in inbox',
      icon: <Mail className="w-5 h-5" />,
      color: 'from-emerald-500/20 to-teal-500/10',
      borderColor:
        metrics.unreadMessages > 0
          ? 'border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
          : 'border-emerald-500/30',
      textColor: 'text-emerald-400',
      action: () => setActiveTab('messages'),
      actionLabel: 'Open Inbox',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Welcome & Command Banner */}
      <div className="relative p-7 sm:p-8 rounded-3xl bg-gradient-to-r from-cyan-950/40 via-purple-950/30 to-[#060913] border border-white/10 backdrop-blur-xl overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-gradient-to-tr from-cyan-500/10 to-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>AFIQ PORTFOLIO CMS — FIRESTORE LIVE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Administrator Control Panel
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Every section on your portfolio dynamically reads from Cloud Firestore. If any section has 0 published items, it automatically hides itself gracefully on the live public site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                sound.playClick()
                setActiveTab('projects')
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-mono font-bold text-black bg-gradient-to-r from-cyan-400 to-cyan-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Project</span>
            </button>

            <button
              onClick={() => {
                sound.playClick()
                setActiveTab('creative')
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-mono font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Palette className="w-4 h-4 text-pink-400" />
              <span>Add Poster</span>
            </button>

            <button
              onClick={() => {
                sound.playClick()
                onRefresh()
              }}
              className="p-2.5 rounded-xl text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 active:scale-95 transition-all cursor-pointer"
              title="Refresh Firestore Metrics"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Key Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            className={`p-6 rounded-2xl bg-gradient-to-b ${card.color} bg-[#080d1a]/80 border ${card.borderColor} backdrop-blur-xl flex flex-col justify-between transition-all hover:scale-[1.01] hover:shadow-xl`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  {card.title}
                </span>
                <div className={`p-2 rounded-xl bg-white/5 ${card.textColor}`}>
                  {card.icon}
                </div>
              </div>

              <div className="text-3xl font-black text-white tracking-tight mb-1">
                {card.value}
              </div>
              <p className="text-xs text-slate-400 font-mono">{card.subtitle}</p>
            </div>

            <button
              onClick={() => {
                sound.playClick()
                card.action()
              }}
              className={`mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono ${card.textColor} hover:underline cursor-pointer`}
            >
              <span>{card.actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Real Visitor Telemetry & Analytics Card */}
      <div className="p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Real Visitor Telemetry & Traffic
              </h3>
              <p className="text-xs text-slate-400">
                Audited session counts recorded anonymously in Cloud Firestore.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-xl bg-black/40 border border-white/10 flex items-center gap-2 text-xs font-mono">
              <span className="text-slate-400">Total Visits:</span>
              <span className="font-bold text-cyan-400 text-sm">
                {analytics.totalVisits}
              </span>
            </div>

            {maintenance && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick()
                  setActiveTab('maintenance')
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono transition-all border ${
                  maintenance.enabled
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{maintenance.enabled ? 'Maintenance LIVE' : 'Site Online'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-cyan-400" />
                Desktop
              </span>
              <span className="font-bold text-white">{analytics.desktopVisits}</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-cyan-400 h-1.5 rounded-full transition-all duration-500"
                style={{
                  width: `${
                    analytics.totalVisits > 0
                      ? Math.round((analytics.desktopVisits / analytics.totalVisits) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-violet-400" />
                Mobile
              </span>
              <span className="font-bold text-white">{analytics.mobileVisits}</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-violet-400 h-1.5 rounded-full transition-all duration-500"
                style={{
                  width: `${
                    analytics.totalVisits > 0
                      ? Math.round((analytics.mobileVisits / analytics.totalVisits) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <Tablet className="w-3.5 h-3.5 text-pink-400" />
                Tablet
              </span>
              <span className="font-bold text-white">{analytics.tabletVisits}</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-pink-400 h-1.5 rounded-full transition-all duration-500"
                style={{
                  width: `${
                    analytics.totalVisits > 0
                      ? Math.round((analytics.tabletVisits / analytics.totalVisits) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Cloud & Data Architecture Status */}
      <div className="p-6 rounded-2xl bg-[#080d1a]/70 border border-white/10 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">External Free Image Architecture</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                0$ Storage Cost
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Image files are optimized client-side (WebP) and delivered via external CDN or direct URLs, keeping Firestore lightweight and 100% free under Google Cloud free tier.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {onSeedData && metrics.totalSkills === 0 && (
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-mono text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-violet-500/20 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{seeding ? 'Initializing...' : 'Seed Initial Data'}</span>
            </button>
          )}

          {seedSuccess && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Data Initialized!</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>Firestore: Ready</span>
          </div>
        </div>
      </div>
    </div>
  )
}
