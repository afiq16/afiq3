import React from 'react'
import { BlogAuthProvider } from './context/BlogAuthContext'
import { BlogThemeProvider } from './context/BlogThemeContext'
import { BlogRouterProvider, useBlogRouter } from './router/BlogRouter'
import { BlogHeader } from './components/BlogHeader'
import { BlogFooter } from './components/BlogFooter'

// Public Pages
import { BlogHome } from './pages/BlogHome'
import { ArticleDetail } from './pages/ArticleDetail'
import { ArticlesArchive } from './pages/ArticlesArchive'
import { BlogSearch } from './pages/BlogSearch'
import { BlogAbout, BlogContact, BlogPrivacy, BlogTerms } from './pages/BlogInfoPages'
import { BlogLogin, BlogRegister, BlogForgotPassword } from './pages/BlogAuthPages'

// Reader Account Pages
import { BlogProfile, BlogBookmarks, BlogReadingHistory, BlogReaderSettings } from './pages/BlogReaderPages'

// Admin CMS
import { BlogAdmin } from './admin/BlogAdmin'

const BlogContent: React.FC = () => {
  const { route, path } = useBlogRouter()
  const isAdminRoute = path.startsWith('/blog/admin')

  const renderCurrentView = () => {
    switch (route) {
      // Admin Routes
      case '/blog/admin':
      case '/blog/admin/articles':
      case '/blog/admin/write':
      case '/blog/admin/write/:id':
      case '/blog/admin/categories':
      case '/blog/admin/tags':
      case '/blog/admin/comments':
      case '/blog/admin/readers':
      case '/blog/admin/newsletter':
      case '/blog/admin/media':
      case '/blog/admin/analytics':
      case '/blog/admin/seo':
      case '/blog/admin/settings':
      case '/blog/admin/activity':
      case '/blog/admin/backup':
        return <BlogAdmin />

      // Reader Auth Routes
      case '/blog/login':
        return <BlogLogin />
      case '/blog/register':
        return <BlogRegister />
      case '/blog/forgot-password':
        return <BlogForgotPassword />

      // Reader Profile & Library Routes
      case '/blog/profile':
      case '/blog/author/:username':
        return <BlogProfile />
      case '/blog/bookmarks':
        return <BlogBookmarks />
      case '/blog/reading-history':
        return <BlogReadingHistory />
      case '/blog/settings':
        return <BlogReaderSettings />

      // Public Content Routes
      case '/blog/articles':
      case '/blog/category/:slug':
      case '/blog/tag/:slug':
        return <ArticlesArchive />
      case '/blog/article/:slug':
        return <ArticleDetail />
      case '/blog/search':
        return <BlogSearch />
      case '/blog/about':
        return <BlogAbout />
      case '/blog/contact':
        return <BlogContact />
      case '/blog/privacy':
        return <BlogPrivacy />
      case '/blog/terms':
        return <BlogTerms />

      // Default Home Route
      case '/blog':
      default:
        // Handle arbitrary sub-paths of /blog/admin as admin
        if (isAdminRoute) {
          return <BlogAdmin />
        }
        return <BlogHome />
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {!isAdminRoute && <BlogHeader />}
      <main className="flex-1 w-full">{renderCurrentView()}</main>
      {!isAdminRoute && <BlogFooter />}
    </div>
  )
}

export const BlogApp: React.FC = () => {
  return (
    <BlogAuthProvider>
      <BlogThemeProvider>
        <BlogRouterProvider>
          <BlogContent />
        </BlogRouterProvider>
      </BlogThemeProvider>
    </BlogAuthProvider>
  )
}

export default BlogApp
