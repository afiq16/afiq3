import React from 'react'
import { sound } from '../../utils/sound'
import {
  LayoutDashboard,
  User,
  FolderGit2,
  Cpu,
  Layers,
  Palette,
  Milestone,
  Star,
  Mail,
  Share2,
  Settings,
  LogOut,
  ExternalLink,
  Shield,
  Sparkles,
  X,
  ShieldAlert,
  Rocket,
  Database,
  Radio,
  Activity,
  Users,
  Eye,
} from 'lucide-react'

export type AdminTab =
  | 'overview'
  | 'livechat'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'services'
  | 'creative'
  | 'journey'
  | 'reviews'
  | 'messages'
  | 'announcements'
  | 'maintenance'
  | 'socials'
  | 'health'
  | 'roles'
  | 'backup'
  | 'settings'

interface AdminSidebarProps {
  activeTab: AdminTab
  setActiveTab: (tab: AdminTab) => void
  adminEmail: string
  unreadMessagesCount: number
  pendingReviewsCount: number
  unreadLiveChatCount?: number
  onLogout: () => void
  onViewLiveSite: () => void
  onOpenPreview?: () => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  adminEmail,
  unreadMessagesCount,
  pendingReviewsCount,
  unreadLiveChatCount = 0,
  onLogout,
  onViewLiveSite,
  onOpenPreview,
  isOpen,
  setIsOpen,
}) => {
  const navItems: {
    id: AdminTab
    label: string
    icon: React.ReactNode
    badge?: number
    badgeColor?: string
  }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'livechat',
      label: 'Live Chat & Meetings',
      icon: <Radio className="w-4 h-4 text-cyan-400" />,
      badge: unreadLiveChatCount > 0 ? unreadLiveChatCount : undefined,
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    },
    { id: 'profile', label: 'Profile & Bio', icon: <User className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects Showcase', icon: <FolderGit2 className="w-4 h-4" /> },
    { id: 'skills', label: 'Skills & Tech', icon: <Cpu className="w-4 h-4" /> },
    { id: 'services', label: 'What I Create', icon: <Layers className="w-4 h-4" /> },
    { id: 'creative', label: 'Creative & Posters', icon: <Palette className="w-4 h-4" /> },
    { id: 'journey', label: 'Journey Timeline', icon: <Milestone className="w-4 h-4" /> },
    {
      id: 'reviews',
      label: 'Visitor Reviews',
      icon: <Star className="w-4 h-4" />,
      badge: pendingReviewsCount > 0 ? pendingReviewsCount : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    },
    {
      id: 'messages',
      label: 'Inquiries Inbox',
      icon: <Mail className="w-4 h-4" />,
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    },
    { id: 'announcements', label: "What's New & Version", icon: <Rocket className="w-4 h-4 text-cyan-400" /> },
    { id: 'health', label: 'Health & Rollback', icon: <Activity className="w-4 h-4 text-emerald-400" /> },
    { id: 'roles', label: 'Staff & RBAC Roles', icon: <Users className="w-4 h-4 text-violet-400" /> },
    { id: 'maintenance', label: 'Maintenance Mode', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'socials', label: 'Social Coordinates', icon: <Share2 className="w-4 h-4" /> },
    { id: 'backup', label: 'Backup & Restore', icon: <Database className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings & CDN', icon: <Settings className="w-4 h-4" /> },
  ]

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#060913]/95 border-r border-white/10 backdrop-blur-2xl flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 via-violet-500 to-pink-500 p-[1px] shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-[#030014] rounded-[11px] flex items-center justify-center font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400">
                A
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-white text-base">AFIQ</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  CMS v2.0
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400">Control Center</p>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin Identity pill */}
        <div className="px-5 py-3.5 border-b border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-300">
              <Shield className="w-4 h-4" />
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-semibold text-white truncate">{adminEmail}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                  Admin Verified
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-1 scrollbar-thin scrollbar-thumb-white/10">
          {navItems.map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  sound.playClick()
                  setActiveTab(item.id)
                  setIsOpen(false)
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/15 to-violet-500/15 text-cyan-300 border border-cyan-500/30 shadow-lg shadow-cyan-500/10 font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`transition-colors ${
                      isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono border font-bold ${
                      item.badgeColor || 'bg-white/10 text-white border-white/20'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Footer shortcuts */}
        <div className="p-3.5 border-t border-white/10 space-y-2 bg-[#04060d]">
          {/* Admin Preview Mode Shortcut */}
          <button
            onClick={() => {
              sound.playClick()
              if (onOpenPreview) {
                onOpenPreview()
              } else {
                onViewLiveSite()
              }
            }}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-mono text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-colors cursor-pointer shadow-sm"
            title="Preview changes as visitor with drafts toggle"
          >
            <div className="flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-amber-400" />
              <span>Preview As Visitor</span>
            </div>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold">
              SIMULATOR
            </span>
          </button>

          <button
            onClick={() => {
              sound.playClick()
              onViewLiveSite()
            }}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-mono text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Live Portfolio</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </button>

          <button
            onClick={() => {
              sound.playClick()
              onLogout()
            }}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
