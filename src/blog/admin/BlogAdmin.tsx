import React, { useState, useEffect } from 'react'
import { useBlogAuth } from '../context/BlogAuthContext'
import {
  getArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  getCategories,
  createCategory,
  deleteCategory,
  getTags,
  createTag,
  deleteTag,
  getCommentsForModeration,
  moderateComment,
  deleteComment,
  getSubscribers,
  getBlogSettings,
  updateBlogSettings,
  getActivityLogs,
  getRegisteredReaders,
} from '../services/blogService'
import type {
  BlogArticle,
  ArticleStatus,
  BlogCategory,
  BlogTag,
  BlogComment,
  BlogSubscriber,
  BlogSettings,
  BlogActivityLog,
  BlogUser,
} from '../types/blogTypes'
import {
  LayoutDashboard,
  FileText,
  PenTool,
  FolderTree,
  Tag,
  MessageSquare,
  Users,
  Mail,
  BarChart3,
  Settings,
  History,
  Database,
  Plus,
  Trash2,
  Edit,
  Eye,
  CheckCircle2,
  AlertCircle,
  Save,
  Download,
  ExternalLink,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'

export const BlogAdmin: React.FC = () => {
  const { user, isAdmin, readerProfile } = useBlogAuth()
  const [activeTab, setActiveTab] = useState<
    | 'dashboard'
    | 'articles'
    | 'write'
    | 'categories'
    | 'tags'
    | 'comments'
    | 'readers'
    | 'newsletter'
    | 'analytics'
    | 'settings'
    | 'activity'
    | 'backup'
  >('dashboard')

  // Shared Data States
  const [articles, setArticles] = useState<BlogArticle[]>([])
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [tags, setTags] = useState<BlogTag[]>([])
  const [comments, setComments] = useState<BlogComment[]>([])
  const [subscribers, setSubscribers] = useState<BlogSubscriber[]>([])
  const [readers, setReaders] = useState<BlogUser[]>([])
  const [settings, setSettings] = useState<BlogSettings | null>(null)
  const [logs, setLogs] = useState<BlogActivityLog[]>([])
  const [_loading, setLoading] = useState(true)
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Article Editor State
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null)
  const [editorTitle, setEditorTitle] = useState('')
  const [editorSlug, setEditorSlug] = useState('')
  const [editorExcerpt, setEditorExcerpt] = useState('')
  const [editorCoverImage, setEditorCoverImage] = useState('')
  const [editorContent, setEditorContent] = useState('')
  const [editorCategory, setEditorCategory] = useState('')
  const [editorTags, setEditorTags] = useState<string[]>([])
  const [editorTagInput, setEditorTagInput] = useState('')
  const [editorStatus, setEditorStatus] = useState<ArticleStatus>('draft')
  const [editorFeatured, setEditorFeatured] = useState(false)
  const [isSavingArticle, setIsSavingArticle] = useState(false)

  // Category / Tag Form States
  const [newCatName, setNewCatName] = useState('')
  const [newCatDescription, setNewCatDescription] = useState('')
  const [newCatColor, setNewCatColor] = useState('#00f0ff')
  const [newTagName, setNewTagName] = useState('')

  // Settings Form State
  const [settingsBlogTitle, setSettingsBlogTitle] = useState('')
  const [settingsBlogTagline, setSettingsBlogTagline] = useState('')
  const [settingsEnableComments, setSettingsEnableComments] = useState(true)
  const [settingsAutoApproveComments, setSettingsAutoApproveComments] = useState(false)
  const [settingsMaintenanceMode, setSettingsMaintenanceMode] = useState(false)

  // Load Initial Admin Data
  const loadData = async () => {
    setLoading(true)
    try {
      const [art, cats, tgs, cmts, subs, rdrs, stgs, lg] = await Promise.all([
        getArticles('all'),
        getCategories(),
        getTags(),
        getCommentsForModeration(),
        getSubscribers(),
        getRegisteredReaders(),
        getBlogSettings(),
        getActivityLogs(50),
      ])
      setArticles(art)
      setCategories(cats)
      setTags(tgs)
      setComments(cmts)
      setSubscribers(subs)
      setReaders(rdrs)
      setSettings(stgs)
      setLogs(lg)

      if (stgs) {
        setSettingsBlogTitle(stgs.blogTitle || 'AFIQ Blog')
        setSettingsBlogTagline(stgs.blogTagline || 'Engineering, Creative Systems & Spatial Web')
        setSettingsEnableComments(stgs.enableComments !== false)
        setSettingsAutoApproveComments(!!stgs.autoApproveComments)
        setSettingsMaintenanceMode(!!stgs.maintenanceMode)
      }
    } catch (err: any) {
      console.error('Error loading admin CMS data:', err)
      setStatusMsg({ type: 'error', text: 'Failed to load blog admin data.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAdmin) {
      loadData()
    }
  }, [isAdmin])

  // Handle URL Hash Navigation for Admin subtabs
  useEffect(() => {
    const hash = window.location.hash.toLowerCase()
    if (hash.includes('admin/write')) {
      setActiveTab('write')
    } else if (hash.includes('admin/articles')) {
      setActiveTab('articles')
    } else if (hash.includes('admin/categories')) {
      setActiveTab('categories')
    } else if (hash.includes('admin/comments')) {
      setActiveTab('comments')
    } else if (hash.includes('admin/readers')) {
      setActiveTab('readers')
    } else if (hash.includes('admin/newsletter')) {
      setActiveTab('newsletter')
    } else if (hash.includes('admin/analytics')) {
      setActiveTab('analytics')
    } else if (hash.includes('admin/settings')) {
      setActiveTab('settings')
    }
  }, [])

  // Auto-generate slug from title
  const handleTitleChange = (val: string) => {
    setEditorTitle(val)
    if (!editingArticleId) {
      setEditorSlug(
        val
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-')
          .slice(0, 80)
      )
    }
  }

  // Load article into editor
  const handleEditArticle = (art: BlogArticle) => {
    setEditingArticleId(art.id)
    setEditorTitle(art.title)
    setEditorSlug(art.slug)
    setEditorExcerpt(art.excerpt || '')
    setEditorCoverImage(art.coverImage || '')
    setEditorContent(art.content || '')
    setEditorCategory(art.category || art.categoryId || (categories[0]?.slug || 'tech'))
    setEditorTags(art.tags || [])
    setEditorStatus(art.status)
    setEditorFeatured(!!(art.featured || art.isFeatured))
    setActiveTab('write')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Reset editor for new article
  const handleNewArticle = () => {
    setEditingArticleId(null)
    setEditorTitle('')
    setEditorSlug('')
    setEditorExcerpt('')
    setEditorCoverImage('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80')
    setEditorContent(`# Introduction\n\nWrite your article markdown here...\n\n\`\`\`typescript\nconsole.log("Hello, AFIQ Blog!");\n\`\`\``)
    setEditorCategory(categories[0]?.slug || 'tech')
    setEditorTags(['Engineering', 'Web'])
    setEditorStatus('draft')
    setEditorFeatured(false)
    setActiveTab('write')
  }

  // Save / Publish Article
  const handleSaveArticle = async (status: 'draft' | 'published') => {
    if (!editorTitle.trim() || !editorSlug.trim() || !editorContent.trim()) {
      setStatusMsg({ type: 'error', text: 'Please fill in Title, Slug, and Article Content.' })
      return
    }

    setIsSavingArticle(true)
    setStatusMsg(null)

    // Calculate reading time
    const wordCount = editorContent.split(/\s+/).length
    const readingTime = Math.max(1, Math.ceil(wordCount / 200))

    try {
      if (editingArticleId) {
        await updateArticle(
          editingArticleId,
          {
            title: editorTitle.trim(),
            slug: editorSlug.trim().toLowerCase(),
            excerpt: editorExcerpt.trim(),
            coverImage: editorCoverImage.trim(),
            content: editorContent,
            category: editorCategory || 'general',
            tags: editorTags,
            status: status,
            readingTime,
            featured: editorFeatured,
            updatedAt: new Date().toISOString(),
          },
          user?.uid || 'admin'
        )
        setStatusMsg({ type: 'success', text: `Article "${editorTitle}" updated successfully!` })
      } else {
        await createArticle({
          title: editorTitle.trim(),
          slug: editorSlug.trim().toLowerCase(),
          excerpt: editorExcerpt.trim(),
          coverImage: editorCoverImage.trim(),
          content: editorContent,
          authorId: user?.uid || 'admin',
          authorName: readerProfile?.displayName || 'AFIQ',
          authorUsername: readerProfile?.username || 'afiq',
          authorAvatar: readerProfile?.avatarUrl || '',
          category: editorCategory || 'general',
          tags: editorTags,
          status: status,
          readingTime,
          featured: editorFeatured,
          views: 0,
          likesCount: 0,
          commentsCount: 0,
          sharesCount: 0,
          bookmarksCount: 0,
          publishedAt: status === 'published' ? new Date().toISOString() : undefined,
        })
        setStatusMsg({ type: 'success', text: `Article "${editorTitle}" published successfully!` })
      }

      await loadData()
      setActiveTab('articles')
    } catch (err: any) {
      console.error('Failed to save article:', err)
      setStatusMsg({ type: 'error', text: err.message || 'Failed to save article.' })
    } finally {
      setIsSavingArticle(false)
    }
  }

  // Delete Article
  const handleDeleteArticle = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) return
    try {
      await deleteArticle(id)
      setArticles((prev) => prev.filter((a) => a.id !== id))
      setStatusMsg({ type: 'success', text: 'Article deleted successfully.' })
    } catch (err: any) {
      console.error('Failed to delete article:', err)
      setStatusMsg({ type: 'error', text: 'Failed to delete article.' })
    }
  }

  // Add Tag to Article Editor
  const handleAddEditorTag = () => {
    if (!editorTagInput.trim()) return
    const cleaned = editorTagInput.trim().replace(/^#/, '')
    if (!editorTags.includes(cleaned)) {
      setEditorTags([...editorTags, cleaned])
    }
    setEditorTagInput('')
  }

  // Add Category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCatName.trim()) return
    try {
      const slug = newCatName.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
      await createCategory({
        name: newCatName.trim(),
        slug,
        description: newCatDescription.trim(),
        color: newCatColor,
        articleCount: 0,
        createdAt: new Date().toISOString(),
      })
      setNewCatName('')
      setNewCatDescription('')
      await loadData()
      setStatusMsg({ type: 'success', text: 'Category created successfully!' })
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: 'Failed to create category.' })
    }
  }

  // Delete Category
  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Delete this category?')) return
    try {
      await deleteCategory(id)
      setCategories((prev) => prev.filter((c) => c.id !== id))
      setStatusMsg({ type: 'success', text: 'Category deleted.' })
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Failed to delete category.' })
    }
  }

  // Add Tag
  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTagName.trim()) return
    try {
      const slug = newTagName.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
      await createTag({
        name: newTagName.trim(),
        slug,
        articleCount: 0,
        createdAt: new Date().toISOString(),
      })
      setNewTagName('')
      await loadData()
      setStatusMsg({ type: 'success', text: 'Tag created!' })
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Failed to create tag.' })
    }
  }

  // Moderate Comment
  const handleModerateComment = async (id: string, status: 'approved' | 'rejected' | 'spam') => {
    try {
      await moderateComment(id, status)
      setComments((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      )
      setStatusMsg({ type: 'success', text: `Comment marked as ${status}.` })
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Failed to moderate comment.' })
    }
  }

  // Delete Comment
  const handleDeleteComment = async (id: string) => {
    if (!window.confirm('Delete this comment permanently?')) return
    try {
      await deleteComment(id)
      setComments((prev) => prev.filter((c) => c.id !== id))
      setStatusMsg({ type: 'success', text: 'Comment deleted.' })
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Failed to delete comment.' })
    }
  }

  // Save Blog Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateBlogSettings({
        blogTitle: settingsBlogTitle.trim(),
        blogTagline: settingsBlogTagline.trim(),
        enableComments: settingsEnableComments,
        autoApproveComments: settingsAutoApproveComments,
        maintenanceMode: settingsMaintenanceMode,
      })
      setStatusMsg({ type: 'success', text: 'Blog settings updated successfully!' })
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Failed to update settings.' })
    }
  }

  // Export JSON Backup
  const handleExportBackup = () => {
    const backupData = {
      exportedAt: new Date().toISOString(),
      articles,
      categories,
      tags,
      settings,
      subscribersCount: subscribers.length,
      readersCount: readers.length,
    }
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `afiq-blog-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Export Newsletter CSV
  const handleExportSubscribers = () => {
    const csvContent = 'data:text/csv;charset=utf-8,Email,SubscribedAt,Status\n' +
      subscribers.map((s) => `"${s.email}","${s.subscribedAt || ''}","${s.status || 'active'}"`).join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `afiq-blog-subscribers-${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Guard: Unauthorized View
  if (!user || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center">
        <div className="p-8 rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-white dark:bg-slate-900 shadow-sm">
          <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto mb-4" />
          <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white mb-2">
            Administrator Access Required
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">
            The AFIQ Blog Admin CMS is restricted to authorized publication editors. If you are the owner, sign in with your master admin credentials.
          </p>
          <a
            href="#blog/login"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors"
          >
            Sign in as Admin
          </a>
        </div>
      </div>
    )
  }

  // Total views aggregation
  const totalViews = articles.reduce((acc, curr) => acc + (curr.views || curr.viewsCount || 0), 0)
  const publishedArticles = articles.filter((a) => a.status === 'published')
  const draftArticles = articles.filter((a) => a.status === 'draft')
  const pendingComments = comments.filter((c) => c.status === 'pending')

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* CMS Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 shrink-0 flex flex-col justify-between">
        <div>
          {/* Brand Heading */}
          <div className="px-3 py-2 mb-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-serif font-bold text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <span>AFIQ CMS</span>
              </span>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block">
                Editorial Control
              </span>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              Admin
            </span>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1 text-xs font-medium">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => setActiveTab('articles')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'articles'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4" />
                <span>Articles</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/10 dark:bg-white/10">
                {articles.length}
              </span>
            </button>

            <button
              onClick={handleNewArticle}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'write'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
              }`}
            >
              <PenTool className="w-4 h-4" />
              <span>Write Article</span>
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'categories'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FolderTree className="w-4 h-4" />
              <span>Categories</span>
            </button>

            <button
              onClick={() => setActiveTab('tags')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'tags'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Tag className="w-4 h-4" />
              <span>Tags</span>
            </button>

            <button
              onClick={() => setActiveTab('comments')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'comments'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4" />
                <span>Comments</span>
              </div>
              {pendingComments.length > 0 && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500 text-white font-bold">
                  {pendingComments.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('readers')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'readers'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Readers</span>
            </button>

            <button
              onClick={() => setActiveTab('newsletter')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'newsletter'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4" />
                <span>Subscribers</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/10 dark:bg-white/10">
                {subscribers.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Analytics</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Blog Settings</span>
            </button>

            <button
              onClick={() => setActiveTab('activity')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'activity'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Activity Log</span>
            </button>

            <button
              onClick={() => setActiveTab('backup')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'backup'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Backup &amp; Export</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer Link */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-6 space-y-2">
          <a
            href="#blog"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <span>View Public Blog</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="#"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            <span>Return to Portfolio</span>
            &rarr;
          </a>
        </div>
      </aside>

      {/* Main CMS Content Area */}
      <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
        {/* Status Notification */}
        {statusMsg && (
          <div
            className={`p-4 rounded-xl text-xs sm:text-sm font-medium mb-6 flex items-center justify-between ${
              statusMsg.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{statusMsg.text}</span>
            </div>
            <button
              onClick={() => setStatusMsg(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              &times;
            </button>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 1: DASHBOARD OVERVIEW */}
        {/* ========================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
                Editorial Dashboard
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Welcome back, {readerProfile?.displayName || 'AFIQ'}. Real-time statistics across the publishing platform.
              </p>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-mono text-slate-500 uppercase">Published Articles</span>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                  {publishedArticles.length}
                </div>
                <span className="text-[11px] text-slate-400 font-mono mt-1 block">
                  {draftArticles.length} drafts in progress
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-mono text-slate-500 uppercase">Total Views</span>
                <div className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {totalViews.toLocaleString()}
                </div>
                <span className="text-[11px] text-slate-400 font-mono mt-1 block">
                  Organic readership traffic
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-mono text-slate-500 uppercase">Newsletter Subscribers</span>
                <div className="text-2xl sm:text-3xl font-bold text-cyan-600 dark:text-cyan-400 mt-1">
                  {subscribers.length}
                </div>
                <span className="text-[11px] text-slate-400 font-mono mt-1 block">
                  Active readers subscribed
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-mono text-slate-500 uppercase">Pending Comments</span>
                <div className="text-2xl sm:text-3xl font-bold text-amber-500 mt-1">
                  {pendingComments.length}
                </div>
                <span className="text-[11px] text-slate-400 font-mono mt-1 block">
                  Awaiting review
                </span>
              </div>
            </div>

            {/* Quick Actions & Recent Articles */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Articles (2 cols) */}
              <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Articles</h2>
                  <button
                    onClick={() => setActiveTab('articles')}
                    className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    View All &rarr;
                  </button>
                </div>

                {articles.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">No articles created yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {articles.slice(0, 5).map((art) => (
                      <div key={art.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {art.title}
                          </h4>
                          <span className="text-xs text-slate-500 font-mono">
                            {art.category || art.categoryName || art.categoryId} • {art.views || art.viewsCount || 0} views • {art.status}
                          </span>
                        </div>
                        <button
                          onClick={() => handleEditArticle(art)}
                          className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors shrink-0"
                        >
                          Edit
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Actions Panel */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2">Publishing Actions</h2>
                <button
                  onClick={handleNewArticle}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Write New Article</span>
                </button>
                <button
                  onClick={() => setActiveTab('comments')}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-amber-500" />
                  <span>Moderate Comments ({pendingComments.length})</span>
                </button>
                <button
                  onClick={handleExportBackup}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-cyan-500" />
                  <span>Download Backup JSON</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 2: ARTICLES MANAGEMENT */}
        {/* ========================================== */}
        {activeTab === 'articles' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Articles</h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  Manage drafts, published journals, and featured stories.
                </p>
              </div>
              <button
                onClick={handleNewArticle}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs sm:text-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Article</span>
              </button>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-mono text-[11px] uppercase">
                    <tr>
                      <th className="py-3 px-4">Title</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Views</th>
                      <th className="py-3 px-4">Published</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {articles.map((art) => (
                      <tr key={art.id} className="hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white max-w-xs truncate">
                          {art.title}
                          {(art.featured || art.isFeatured) && (
                            <span className="ml-2 px-1.5 py-0.5 text-[10px] font-mono rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
                              Featured
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                          {art.category || art.categoryName || art.categoryId}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-bold ${
                              art.status === 'published'
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border border-emerald-500/20'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                            }`}
                          >
                            {art.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs">{art.views || art.viewsCount || 0}</td>
                        <td className="py-3 px-4 text-xs text-slate-500 font-mono">
                          {art.publishedAt ? new Date(art.publishedAt).toLocaleDateString() : 'Draft'}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleEditArticle(art)}
                            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <a
                            href={`#blog/article/${art.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-cyan-600 inline-block"
                            title="View Public"
                          >
                            <Eye className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => handleDeleteArticle(art.id, art.title)}
                            className="p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 3: WRITE / EDIT ARTICLE */}
        {/* ========================================== */}
        {activeTab === 'write' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
                  {editingArticleId ? 'Edit Article' : 'Write New Article'}
                </h1>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Markdown-powered article composer with live syntax & preview
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSaveArticle('draft')}
                  disabled={isSavingArticle}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer disabled:opacity-50"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveArticle('published')}
                  disabled={isSavingArticle}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingArticleId ? 'Update Article' : 'Publish Article'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content (2 cols) */}
              <div className="lg:col-span-2 space-y-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Article Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Architecting Real-time 3D Graphics with WebGL"
                      value={editorTitle}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-base font-serif font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      URL Slug
                    </label>
                    <input
                      type="text"
                      value={editorSlug}
                      onChange={(e) => setEditorSlug(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Short Excerpt / Subtitle
                    </label>
                    <textarea
                      rows={2}
                      placeholder="A compelling 1-2 sentence overview shown on index cards..."
                      value={editorExcerpt}
                      onChange={(e) => setEditorExcerpt(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Markdown Body Content
                    </label>
                    <textarea
                      rows={16}
                      value={editorContent}
                      onChange={(e) => setEditorContent(e.target.value)}
                      className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Sidebar Metadata (1 col) */}
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
                  <h3 className="text-xs font-bold font-mono uppercase text-slate-500">Article Metadata</h3>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Cover Image URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={editorCoverImage}
                      onChange={(e) => setEditorCoverImage(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    {editorCoverImage && (
                      <div className="mt-2 h-28 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                        <img
                          src={editorCoverImage}
                          alt="Cover Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            ;(e.target as any).src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800'
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Primary Category
                    </label>
                    <select
                      value={editorCategory}
                      onChange={(e) => setEditorCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Tags
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="e.g. WebGL"
                        value={editorTagInput}
                        onChange={(e) => setEditorTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddEditorTag())}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={handleAddEditorTag}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-medium cursor-pointer"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {editorTags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1"
                        >
                          #{t}
                          <button
                            type="button"
                            onClick={() => setEditorTags(editorTags.filter((x) => x !== t))}
                            className="text-slate-400 hover:text-rose-500"
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Publication Status
                      </label>
                      <select
                        value={editorStatus}
                        onChange={(e) => setEditorStatus(e.target.value as ArticleStatus)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editorFeatured}
                        onChange={(e) => setEditorFeatured(e.target.checked)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Feature this story on Homepage hero
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 4: CATEGORIES & TAGS */}
        {/* ========================================== */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Categories</h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Manage publication taxonomies and topic hierarchies.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Add Category</h3>
                <form onSubmit={handleAddCategory} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1">Category Name</label>
                    <input
                      type="text"
                      required
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Distributed Systems"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={newCatDescription}
                      onChange={(e) => setNewCatDescription(e.target.value)}
                      placeholder="Short summary of this topic..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1">Accent Color</label>
                    <input
                      type="color"
                      value={newCatColor}
                      onChange={(e) => setNewCatColor(e.target.value)}
                      className="w-12 h-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors"
                  >
                    Add Category
                  </button>
                </form>
              </div>

              <div className="md:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Existing Categories</h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {categories.map((c) => (
                    <div key={c.id} className="py-3 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: c.color || '#00f0ff' }}
                          />
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{c.name}</h4>
                          <span className="text-[11px] font-mono text-slate-400">/{c.slug}</span>
                        </div>
                        {c.description && <p className="text-xs text-slate-500 mt-0.5">{c.description}</p>}
                      </div>
                      <button
                        onClick={() => handleDeleteCategory(c.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 5: TAGS */}
        {/* ========================================== */}
        {activeTab === 'tags' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Tags</h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Technical keywords and cross-article indices.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Add Tag</h3>
                <form onSubmit={handleAddTag} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1">Tag Name</label>
                    <input
                      type="text"
                      required
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      placeholder="e.g. WebRTC"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors"
                  >
                    Add Tag
                  </button>
                </form>
              </div>

              <div className="md:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">All Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <span
                      key={t.id}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300 flex items-center gap-2"
                    >
                      <span>#{t.name}</span>
                      <button
                        onClick={() => deleteTag(t.id).then(() => setTags(tags.filter((x) => x.id !== t.id)))}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 6: COMMENTS MODERATION */}
        {/* ========================================== */}
        {activeTab === 'comments' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Comments Moderation</h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Review visitor and reader feedback, protect against spam.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              {comments.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No comments awaiting moderation.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {comments.map((c) => (
                    <div key={c.id} className="py-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-sm text-slate-900 dark:text-white">
                            {c.authorName}
                          </span>
                          <span className="text-xs text-slate-500 ml-2 font-mono">
                            {c.createdAt ? new Date(c.createdAt).toLocaleString() : ''}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold ${
                            c.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-600'
                              : c.status === 'rejected'
                              ? 'bg-rose-50 text-rose-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg">
                        {c.content}
                      </p>
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          onClick={() => handleModerateComment(c.id, 'approved')}
                          className="px-3 py-1 rounded bg-emerald-50 text-emerald-600 hover:bg-emerald-100 text-xs font-medium cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleModerateComment(c.id, 'rejected')}
                          className="px-3 py-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-medium cursor-pointer"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleDeleteComment(c.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 7: READERS DIRECTORY */}
        {/* ========================================== */}
        {activeTab === 'readers' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Registered Readers</h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Community members signed up with reader accounts.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-mono text-[11px] uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Reader</th>
                      <th className="py-2.5 px-3">Email</th>
                      <th className="py-2.5 px-3">Role</th>
                      <th className="py-2.5 px-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {readers.map((r) => (
                      <tr key={r.uid}>
                        <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px]">
                            {r.displayName?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <span>{r.displayName || 'Reader'}</span>
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                          {r.email}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs uppercase">{r.role || 'reader'}</td>
                        <td className="py-3 px-3 text-xs text-slate-500">
                          {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 8: NEWSLETTER SUBSCRIBERS */}
        {/* ========================================== */}
        {activeTab === 'newsletter' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Subscribers</h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  Audience members receiving email notifications on new publications.
                </p>
              </div>
              <button
                onClick={handleExportSubscribers}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-medium cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-500" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-mono text-[11px] uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Subscriber Email</th>
                      <th className="py-2.5 px-3">Date Subscribed</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
                    {subscribers.map((s) => (
                      <tr key={s.id}>
                        <td className="py-3 px-3 text-slate-900 dark:text-white">{s.email}</td>
                        <td className="py-3 px-3 text-slate-500">
                          {s.subscribedAt ? new Date(s.subscribedAt).toLocaleDateString() : 'Active'}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
                            {s.status || 'active'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 9: ANALYTICS */}
        {/* ========================================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Publication Analytics</h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Real engagement, readership retention, and article metrics.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                <span className="text-xs font-mono text-slate-500">Cumulative Reads</span>
                <div className="text-3xl font-bold text-emerald-600 mt-2">{totalViews}</div>
                <span className="text-xs text-slate-400 mt-1 block">across {publishedArticles.length} published stories</span>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                <span className="text-xs font-mono text-slate-500">Active Subscribers</span>
                <div className="text-3xl font-bold text-cyan-600 mt-2">{subscribers.length}</div>
                <span className="text-xs text-slate-400 mt-1 block">direct email distribution list</span>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                <span className="text-xs font-mono text-slate-500">Reader Accounts</span>
                <div className="text-3xl font-bold text-violet-600 mt-2">{readers.length}</div>
                <span className="text-xs text-slate-400 mt-1 block">registered platform accounts</span>
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 10: SETTINGS */}
        {/* ========================================== */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Blog CMS Settings</h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Configure publishing platform identity and global policies.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Publication Title
                </label>
                <input
                  type="text"
                  value={settingsBlogTitle}
                  onChange={(e) => setSettingsBlogTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Publication Tagline / Subtitle
                </label>
                <input
                  type="text"
                  value={settingsBlogTagline}
                  onChange={(e) => setSettingsBlogTagline(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsEnableComments}
                    onChange={(e) => setSettingsEnableComments(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-slate-700 dark:text-slate-300">
                    Enable discussion &amp; comments on articles
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsAutoApproveComments}
                    onChange={(e) => setSettingsAutoApproveComments(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-slate-700 dark:text-slate-300">
                    Auto-approve comments (no manual review queue)
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-amber-600 dark:text-amber-400">
                  <input
                    type="checkbox"
                    checked={settingsMaintenanceMode}
                    onChange={(e) => setSettingsMaintenanceMode(e.target.checked)}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span className="font-semibold">
                    Maintenance Mode (Temporarily hide public blog)
                  </span>
                </label>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs sm:text-sm cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 11: ACTIVITY LOGS */}
        {/* ========================================== */}
        {activeTab === 'activity' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Audit &amp; Activity Log</h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Cryptographic timeline of changes made inside the Blog CMS.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
                {logs.map((l) => (
                  <div key={l.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                        [{l.action}]
                      </span>
                      <span className="text-slate-900 dark:text-white ml-2">{l.targetType}</span>
                      <span className="text-slate-500 ml-1">({l.targetId})</span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {l.timestamp ? new Date(l.timestamp).toLocaleString() : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 12: BACKUP & RESTORE */}
        {/* ========================================== */}
        {activeTab === 'backup' && (
          <div className="space-y-6 max-w-xl">
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Backup &amp; Export</h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Export and archive all publication data in open standard JSON.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Export a full JSON snapshot of all articles, drafts, categories, tags, and settings. Store this in your secure offline vault.
              </p>
              <button
                onClick={handleExportBackup}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download Full Blog Snapshot (.json)</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
