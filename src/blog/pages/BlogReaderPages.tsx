import React, { useState, useEffect } from 'react'
import { useBlogAuth } from '../context/BlogAuthContext'
import { useBlogTheme } from '../context/BlogThemeContext'
import {
  getUserBookmarks,
  removeBookmark,
  getUserReadingHistory,
  clearUserReadingHistory,
  updateReaderProfile,
} from '../services/blogService'
import type { BlogBookmark, BlogReadingHistoryItem } from '../types/blogTypes'
import {
  User,
  Bookmark,
  History,
  Settings,
  Trash2,
  Clock,
  Calendar,
  Save,
  CheckCircle2,
  AlertCircle,
  Eye,
  Shield,
  Moon,
  Sun,
  Globe,
  BookOpen,
} from 'lucide-react'

const TwitterIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

const GithubIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
)

// ==========================================
// 1. READER PROFILE PAGE (/blog/profile)
// ==========================================
export const BlogProfile: React.FC = () => {
  const { user, readerProfile, updateProfileData, refreshReaderProfile } = useBlogAuth()
  const [displayName, setDisplayName] = useState(readerProfile?.displayName || user?.displayName || '')
  const [username, setUsername] = useState(readerProfile?.username || '')
  const [bio, setBio] = useState(readerProfile?.bio || '')
  const [avatarUrl, setAvatarUrl] = useState(readerProfile?.avatarUrl || user?.photoURL || '')
  const [website, setWebsite] = useState(readerProfile?.website || '')
  const [twitter, setTwitter] = useState(readerProfile?.twitter || '')
  const [github, setGithub] = useState(readerProfile?.github || '')
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (readerProfile) {
      setDisplayName(readerProfile.displayName || '')
      setUsername(readerProfile.username || '')
      setBio(readerProfile.bio || '')
      setAvatarUrl(readerProfile.avatarUrl || user?.photoURL || '')
      setWebsite(readerProfile.website || '')
      setTwitter(readerProfile.twitter || '')
      setGithub(readerProfile.github || '')
    }
  }, [readerProfile, user])

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center">
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <User className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Reader Sign In Required</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            Please sign in to your reader account to view and manage your profile.
          </p>
          <a
            href="#blog/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors"
          >
            Go to Reader Login
          </a>
        </div>
      </div>
    )
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setMessage(null)

    try {
      await updateReaderProfile(user.uid, {
        displayName: displayName.trim(),
        username: username.trim().toLowerCase(),
        bio: bio.trim(),
        avatarUrl: avatarUrl.trim(),
        website: website.trim(),
        twitter: twitter.trim(),
        github: github.trim(),
      })
      await updateProfileData(displayName.trim(), avatarUrl.trim())
      await refreshReaderProfile()
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
    } catch (err: any) {
      console.error('Failed to update reader profile:', err)
      setMessage({ type: 'error', text: err.message || 'Failed to update profile.' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">Reader Profile</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Manage your public persona, reading identity, and social links.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Avatar Preview */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col items-center text-center h-fit">
          <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-emerald-500/30 flex items-center justify-center mb-4 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              displayName.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'R'
            )}
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{displayName || 'Reader'}</h2>
          <span className="text-xs text-slate-500 font-mono">@{username || 'reader'}</span>
          <span className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <Shield className="w-3 h-3" />
            {readerProfile?.role === 'admin' ? 'Editorial Admin' : 'Verified Reader'}
          </span>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-4 italic">
            "{bio || 'Active reader in technology, design & spatial web systems.'}"
          </p>
        </div>

        {/* Right Column: Edit Form */}
        <div className="md:col-span-2 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          {message && (
            <div
              className={`p-3 rounded-lg text-xs font-medium mb-5 flex items-center gap-2 ${
                message.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              }`}
            >
              {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Avatar Image URL</label>
              <input
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Bio / About You</label>
              <textarea
                rows={3}
                placeholder="Tell other readers about your interests, work, or background..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-slate-400" /> Website
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <TwitterIcon className="w-3.5 h-3.5 text-sky-400" /> X / Twitter
                </label>
                <input
                  type="text"
                  placeholder="@username"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <GithubIcon className="w-3.5 h-3.5 text-slate-400" /> GitHub
                </label>
                <input
                  type="text"
                  placeholder="username"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving Changes...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// 2. READER BOOKMARKS PAGE (/blog/bookmarks)
// ==========================================
export const BlogBookmarks: React.FC = () => {
  const { user } = useBlogAuth()
  const [bookmarks, setBookmarks] = useState<BlogBookmark[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      getUserBookmarks(user.uid)
        .then((b) => {
          setBookmarks(b)
          setLoading(false)
        })
        .catch((err) => {
          console.error(err)
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [user])

  const handleRemove = async (articleId: string) => {
    if (!user) return
    try {
      await removeBookmark(user.uid, articleId)
      setBookmarks((prev) => prev.filter((b) => b.articleId !== articleId))
    } catch (err) {
      console.error('Failed to remove bookmark:', err)
    }
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <Bookmark className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Bookmarks Need Sign-In</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            Sign in to bookmark articles and read them at your convenience across any device.
          </p>
          <a
            href="#blog/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors"
          >
            Reader Sign In
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Bookmark className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>Saved Bookmarks</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Articles and engineering journals you saved for in-depth reading.
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {bookmarks.length} saved
        </span>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Loading your bookmarks...</div>
      ) : bookmarks.length === 0 ? (
        <div className="p-10 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
          <Bookmark className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">No bookmarks yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
            Click the bookmark icon on any article to save it here for future reading.
          </p>
          <a
            href="#blog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Explore Latest Articles &rarr;
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((bm) => (
            <div
              key={bm.id}
              className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500/30 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <a
                  href={`#blog/article/${bm.articleSlug}`}
                  className="text-base sm:text-lg font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors line-clamp-1"
                >
                  {bm.articleTitle}
                </a>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 font-mono">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Saved {bm.createdAt || bm.bookmarkedAt ? new Date(bm.createdAt || bm.bookmarkedAt).toLocaleDateString() : 'Recently'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <a
                  href={`#blog/article/${bm.articleSlug}`}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 text-xs font-medium transition-colors inline-flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> Read
                </a>
                <button
                  type="button"
                  onClick={() => handleRemove(bm.articleId)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  title="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ==========================================
// 3. READING HISTORY PAGE (/blog/reading-history)
// ==========================================
export const BlogReadingHistory: React.FC = () => {
  const { user } = useBlogAuth()
  const [history, setHistory] = useState<BlogReadingHistoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      getUserReadingHistory(user.uid)
        .then((h: BlogReadingHistoryItem[]) => {
          setHistory(h)
          setLoading(false)
        })
        .catch((err: unknown) => {
          console.error(err)
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [user])

  const handleClear = async () => {
    if (!user || !window.confirm('Clear all your reading history?')) return
    try {
      await clearUserReadingHistory(user.uid)
      setHistory([])
    } catch (err) {
      console.error('Failed to clear reading history:', err)
    }
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <History className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Reading History</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            Sign in to track what articles you've explored and resume reading where you left off.
          </p>
          <a
            href="#blog/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors"
          >
            Reader Sign In
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <History className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>Reading History</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Timeline of articles you've read on AFIQ Blog.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-medium transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Loading your reading history...</div>
      ) : history.length === 0 ? (
        <div className="p-10 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">No history yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
            Articles you read will automatically be recorded here for easy re-visiting.
          </p>
          <a
            href="#blog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Start Reading &rarr;
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <a
                  href={`#blog/article/${item.articleSlug}`}
                  className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors line-clamp-1"
                >
                  {item.articleTitle}
                </a>
                <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3" />
                  Read on {new Date(item.readAt).toLocaleString()}
                </span>
              </div>

              <a
                href={`#blog/article/${item.articleSlug}`}
                className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors shrink-0"
              >
                Re-read
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ==========================================
// 4. READER SETTINGS PAGE (/blog/settings)
// ==========================================
export const BlogReaderSettings: React.FC = () => {
  const { user, readerProfile, logout } = useBlogAuth()
  const { theme, toggleTheme, fontSize, setFontSize } = useBlogTheme()

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <Settings className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Reader Settings</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            Please sign in to access your personal reader preferences and account controls.
          </p>
          <a
            href="#blog/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors"
          >
            Reader Sign In
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6">
      <div className="mb-8 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          <span>Reader Preferences</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          Customize your reading experience, typography scale, and account settings.
        </p>
      </div>

      <div className="space-y-6">
        {/* Appearance Settings */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Reading Appearance</h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200">Color Theme</h3>
                <p className="text-xs text-slate-500">Switch between light editorial and dark obsidian modes.</p>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                {theme === 'dark' ? <Moon className="w-4 h-4 text-cyan-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                <span className="capitalize">{theme} Mode</span>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200">Article Typography Scale</h3>
                <p className="text-xs text-slate-500">Adjust the font size for optimal reading comfort.</p>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                {(['normal', 'large', 'xlarge'] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFontSize(size)}
                    className={`px-3 py-1 rounded text-xs font-mono uppercase transition-colors cursor-pointer ${
                      fontSize === size
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {size === 'normal' ? 'Normal' : size === 'large' ? 'Large' : 'XL'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Account Information</h2>
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">Signed-in Email</span>
              <span className="font-mono text-slate-900 dark:text-white font-medium">{user.email}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">Firebase User ID</span>
              <span className="font-mono text-slate-500 text-[11px] truncate max-w-[200px]">{user.uid}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">Role Status</span>
              <span className="capitalize font-mono px-2 py-0.5 rounded text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {readerProfile?.role || 'reader'}
              </span>
            </div>
          </div>
        </div>

        {/* Sign Out & Actions */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Sign Out of Reader Account</h3>
            <p className="text-xs text-slate-500">Ends your current session on this device.</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-medium transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}
