import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

interface BlogRouterContextType {
  path: string
  route: string
  params: Record<string, string>
  navigate: (to: string) => void
}

const BlogRouterContext = createContext<BlogRouterContextType | undefined>(undefined)

function parseBlogLocation(): { path: string; route: string; params: Record<string, string> } {
  // Check pathname first
  let path = window.location.pathname

  // If path doesn't start with /blog, check hash e.g. #blog/article/my-slug
  if (!path.startsWith('/blog')) {
    const hash = window.location.hash
    if (hash.startsWith('#blog')) {
      path = '/' + hash.substring(1) // '#blog/...' -> '/blog/...'
    } else {
      path = '/blog'
    }
  }

  // Strip trailing slashes
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1)
  }

  // Route matching & params extraction
  const params: Record<string, string> = {}
  let route = path

  // Patterns
  const articleMatch = path.match(/^\/blog\/article\/([^/]+)$/)
  if (articleMatch) {
    route = '/blog/article/:slug'
    params.slug = decodeURIComponent(articleMatch[1])
  }

  const categoryMatch = path.match(/^\/blog\/category\/([^/]+)$/)
  if (categoryMatch) {
    route = '/blog/category/:slug'
    params.slug = decodeURIComponent(categoryMatch[1])
  }

  const tagMatch = path.match(/^\/blog\/tag\/([^/]+)$/)
  if (tagMatch) {
    route = '/blog/tag/:slug'
    params.slug = decodeURIComponent(tagMatch[1])
  }

  const authorMatch = path.match(/^\/blog\/author\/([^/]+)$/)
  if (authorMatch) {
    route = '/blog/author/:username'
    params.username = decodeURIComponent(authorMatch[1])
  }

  const adminEditMatch = path.match(/^\/blog\/admin\/write\/([^/]+)$/)
  if (adminEditMatch) {
    route = '/blog/admin/write/:id'
    params.id = decodeURIComponent(adminEditMatch[1])
  }

  return { path, route, params }
}

export const BlogRouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loc, setLoc] = useState(parseBlogLocation)

  const handleLocationChange = useCallback(() => {
    setLoc(parseBlogLocation())
  }, [])

  useEffect(() => {
    window.addEventListener('popstate', handleLocationChange)
    window.addEventListener('hashchange', handleLocationChange)
    return () => {
      window.removeEventListener('popstate', handleLocationChange)
      window.removeEventListener('hashchange', handleLocationChange)
    }
  }, [handleLocationChange])

  const navigate = useCallback((to: string) => {
    // If navigation target is back to main portfolio
    if (to === '/' || to === '#hero') {
      if (window.location.hash.startsWith('#blog')) {
        window.location.hash = ''
      }
      try {
        window.history.pushState({}, '', '/')
      } catch (_) {}
      window.dispatchEvent(new PopStateEvent('popstate'))
      return
    }

    // Ensure route starts with /blog
    let target = to.startsWith('/blog') ? to : `/blog${to.startsWith('/') ? to : '/' + to}`

    // Update browser URL cleanly
    try {
      window.history.pushState({}, '', target)
    } catch (_) {
      // Fallback for strict static hosts
      window.location.hash = target.replace(/^\//, '#')
    }

    setLoc(parseBlogLocation())
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <BlogRouterContext.Provider value={{ ...loc, navigate }}>
      {children}
    </BlogRouterContext.Provider>
  )
}

export const useBlogRouter = () => {
  const context = useContext(BlogRouterContext)
  if (!context) {
    throw new Error('useBlogRouter must be used within BlogRouterProvider')
  }
  return context
}
