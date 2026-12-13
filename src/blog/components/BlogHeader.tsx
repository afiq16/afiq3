import React, { useState } from 'react'
import { useBlogRouter } from '../router/BlogRouter'
import { useBlogAuth } from '../context/BlogAuthContext'
import { useBlogTheme } from '../context/BlogThemeContext'
import {
  BookOpen,
  Search,
  Moon,
  Sun,
  User,
  Bookmark,
  Clock,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
  ArrowLeft,
} from 'lucide-react'

export const BlogHeader: React.FC = () => {
  const { path, navigate } = useBlogRouter()
  const { currentUser, blogUser, isAdmin, logout } = useBlogAuth()
  const { theme, toggleTheme, distractionFree } = useBlogTheme()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (distractionFree) {
    return null
  }

  const isDark = theme === 'dark'

  return (
    <header
      className={`sticky top-0 z-40 transition-colors border-b ${
        isDark
          ? 'bg-[#090b14]/90 backdrop-blur-xl border-white/10 text-white'
          : 'bg-white/95 backdrop-blur-xl border-slate-200 text-slate-900 shadow-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between">
        {/* Left: Back to Portfolio & Brand Logo */}
        <div className="flex items-center gap-3 sm:gap-6">
          <button
            onClick={() => navigate('/')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
              isDark
                ? 'text-slate-400 hover:text-cyan-300 hover:bg-white/5 border border-white/10'
                : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100 border border-slate-200'
            }`}
            title="Return to 3D Portfolio"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Portfolio</span>
          </button>

          <button
            onClick={() => navigate('/blog')}
            className="flex items-center gap-2.5 cursor-pointer text-left group"
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                isDark
                  ? 'bg-gradient-to-tr from-cyan-500/20 to-violet-500/20 border border-cyan-400/40 text-cyan-300 group-hover:border-cyan-300 group-hover:shadow-[0_0_15px_rgba(0,240,255,0.3)]'
                  : 'bg-slate-900 text-white shadow-md'
              }`}
            >
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-base sm:text-lg tracking-tight">
                  AFIQ
                </span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold tracking-widest uppercase ${
                    isDark ? 'bg-cyan-500/15 text-cyan-300' : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  BLOG
                </span>
              </div>
              <span className={`text-[10px] font-mono tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Engineering &amp; Systems
              </span>
            </div>
          </button>
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 sm:gap-2">
          {[
            { name: 'Latest', path: '/blog' },
            { name: 'Articles', path: '/blog/articles' },
            { name: 'Search', path: '/blog/search' },
            { name: 'About', path: '/blog/about' },
          ].map((item) => {
            const isActive = path === item.path
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono tracking-wider transition-all cursor-pointer ${
                  isActive
                    ? isDark
                      ? 'bg-white/10 text-cyan-300 font-semibold'
                      : 'bg-slate-900 text-white font-semibold'
                    : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-white/5'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.name}
              </button>
            )
          })}
        </nav>

        {/* Right: Theme Toggle, Search, Admin Link, Reader Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Search Button */}
          <button
            onClick={() => navigate('/blog/search')}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isDark
                ? 'border-white/10 text-slate-300 hover:text-white hover:bg-white/5'
                : 'border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Search Articles"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Theme Toggle (Light/Dark) */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isDark
                ? 'border-white/10 text-amber-300 hover:bg-white/5'
                : 'border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
            title={isDark ? 'Switch to Light Reading Mode' : 'Switch to Dark Reading Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Admin CMS Quick Action (if verified admin) */}
          {isAdmin && (
            <button
              onClick={() => navigate('/blog/admin')}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-mono text-xs font-semibold shadow-md hover:shadow-indigo-500/25 transition-all cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin CMS</span>
            </button>
          )}

          {/* Reader Account Menu or Sign In */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className={`flex items-center gap-2 p-1 sm:pr-2.5 rounded-xl border transition-all cursor-pointer ${
                  isDark
                    ? 'border-white/10 hover:border-cyan-400/40 bg-white/5'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                }`}
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center text-white font-bold text-xs uppercase">
                  {blogUser?.displayName?.charAt(0) || currentUser.email?.charAt(0) || 'U'}
                </div>
                <span className="hidden sm:inline text-xs font-mono font-medium max-w-[100px] truncate">
                  {blogUser?.displayName || currentUser.displayName || 'Reader'}
                </span>
              </button>

              {/* User Dropdown */}
              {userMenuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl border p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${
                    isDark
                      ? 'bg-[#0b0e1e] border-white/10 text-slate-200'
                      : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="px-3 py-2 border-b border-white/10 mb-1">
                    <p className="text-xs font-semibold truncate">
                      {blogUser?.displayName || currentUser.displayName}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 truncate">
                      {currentUser.email}
                    </p>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={() => {
                        setUserMenuOpen(false)
                        navigate('/blog/admin')
                      }}
                      className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono text-violet-400 hover:bg-violet-500/10 cursor-pointer"
                    >
                      <Shield className="w-4 h-4" />
                      <span>Admin Dashboard</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setUserMenuOpen(false)
                      navigate('/blog/profile')
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono hover:bg-white/5 cursor-pointer"
                  >
                    <User className="w-4 h-4" />
                    <span>My Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false)
                      navigate('/blog/bookmarks')
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono hover:bg-white/5 cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>Bookmarks</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false)
                      navigate('/blog/reading-history')
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono hover:bg-white/5 cursor-pointer"
                  >
                    <Clock className="w-4 h-4" />
                    <span>Reading History</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false)
                      navigate('/blog/settings')
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono hover:bg-white/5 cursor-pointer"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Account Settings</span>
                  </button>

                  <div className="my-1 border-t border-white/10" />

                  <button
                    onClick={async () => {
                      setUserMenuOpen(false)
                      await logout()
                      navigate('/blog')
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => navigate('/blog/login')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer ${
                isDark
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              Sign In
            </button>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-white/10 text-slate-300 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden px-4 pt-2 pb-6 border-t ${
            isDark ? 'bg-[#090b14] border-white/10' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex flex-col gap-1.5">
            {[
              { name: 'Latest Articles', path: '/blog' },
              { name: 'All Articles Archive', path: '/blog/articles' },
              { name: 'Search & Topics', path: '/blog/search' },
              { name: 'About Publication', path: '/blog/about' },
              { name: 'Contact Editorial', path: '/blog/contact' },
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => {
                  setMobileMenuOpen(false)
                  navigate(item.path)
                }}
                className="text-left px-3 py-2 rounded-lg text-sm font-mono hover:bg-white/5 cursor-pointer"
              >
                {item.name}
              </button>
            ))}
            {isAdmin && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false)
                  navigate('/blog/admin')
                }}
                className="text-left px-3 py-2 rounded-lg text-sm font-mono text-violet-400 font-semibold hover:bg-violet-500/10 cursor-pointer flex items-center gap-2"
              >
                <Shield className="w-4 h-4" />
                <span>Admin CMS Dashboard</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
