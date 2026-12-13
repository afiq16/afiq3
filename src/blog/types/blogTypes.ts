export type ArticleStatus = 'draft' | 'published' | 'scheduled' | 'archived'

export interface BlogSEO {
  metaTitle?: string
  metaDescription?: string
  keywords?: string[]
  canonicalUrl?: string
  ogImage?: string
}

export interface BlogAuthor {
  uid: string
  name: string
  username: string
  avatarUrl?: string
  bio?: string
}

export interface BlogArticle {
  id: string
  title: string
  slug: string
  excerpt: string
  coverImage?: string
  coverCaption?: string
  content: string // Markdown or rich HTML
  author: BlogAuthor
  authorId?: string
  categoryId: string
  categoryName: string
  category?: string // Backward-compatible alias
  tags: string[]
  status: ArticleStatus
  publishedAt?: string
  scheduledFor?: string
  updatedAt?: string
  createdAt: string
  readingTimeMinutes: number
  readingTime?: number // Backward-compatible alias
  viewsCount: number
  views?: number // Backward-compatible alias
  likesCount: number
  bookmarksCount: number
  commentsCount: number
  isFeatured: boolean
  featured?: boolean // Backward-compatible alias
  isPinned: boolean
  seo?: BlogSEO
}

export interface BlogCategory {
  id: string
  name: string
  slug: string
  description?: string
  color?: string
  icon?: string
  articlesCount: number
  articleCount?: number
  createdAt: string
}

export interface BlogTag {
  id: string
  name: string
  slug: string
  articlesCount: number
  articleCount?: number
  createdAt: string
}

export interface BlogUser {
  uid: string
  email: string
  displayName: string
  username: string
  avatarUrl?: string
  bio?: string
  role: 'reader' | 'author' | 'admin'
  isEmailVerified: boolean
  readingHistory?: Array<{
    articleId: string
    slug: string
    title: string
    readAt: string
  }>
  website?: string
  twitter?: string
  github?: string
  createdAt: string
  updatedAt: string
}

export interface BlogComment {
  id: string
  articleId: string
  articleSlug: string
  authorUid: string
  authorName: string
  authorUsername: string
  authorAvatarUrl?: string
  content: string
  status: 'approved' | 'pending' | 'rejected' | 'spam'
  parentId?: string
  likesCount: number
  createdAt: string
}

export interface BlogReaction {
  id: string // `${articleId}_${uid}`
  articleId: string
  uid: string
  type: 'like' | 'love' | 'insightful' | 'rocket'
  createdAt: string
}

export interface BlogBookmark {
  id: string // `${articleId}_${uid}`
  articleId: string
  uid: string
  articleTitle: string
  articleSlug: string
  articleCoverImage?: string
  bookmarkedAt: string
  createdAt?: string
}

export interface BlogReadingHistoryItem {
  id?: string
  articleId: string
  slug?: string
  articleSlug?: string
  title?: string
  articleTitle?: string
  readAt: string
}

export interface BlogFollow {
  id: string
  authorUid: string
  followerUid: string
  createdAt: string
}

export interface BlogSubscriber {
  id: string
  email: string
  status: 'active' | 'unsubscribed'
  source: string
  subscribedAt: string
}

export interface BlogNotification {
  id: string
  recipientUid: string
  title: string
  message: string
  link: string
  isRead: boolean
  createdAt: string
}

export interface BlogReport {
  id: string
  targetType: 'comment' | 'article'
  targetId: string
  reason: string
  reportedByUid: string
  status: 'pending' | 'resolved' | 'dismissed'
  createdAt: string
}

export interface BlogAnalyticsDay {
  id: string // e.g. '2026-12-13'
  pageViews: number
  articleReads: Record<string, number>
  uniqueVisitors: number
  referrers: Record<string, number>
}

export interface BlogSettings {
  id: string // 'general'
  siteTitle: string
  blogTitle?: string // Alias
  siteDescription: string
  brandTagline: string
  blogTagline?: string // Alias
  logoUrl?: string
  maintenanceMode: boolean
  allowPublicRegistration: boolean
  requireCommentApproval: boolean
  enableComments?: boolean
  autoApproveComments?: boolean
  allowGuestReading: boolean
  articlesPerPage: number
  socialLinks: {
    twitter?: string
    github?: string
    linkedin?: string
    youtube?: string
  }
  newsletterProvider?: string
  customCodeHeader?: string
  customCodeFooter?: string
}

export interface BlogActivityLog {
  id: string
  actorUid: string
  actorName: string
  action: string
  targetType?: string
  targetId?: string
  details?: Record<string, any>
  timestamp: string
}

export interface BlogContentVersion {
  id: string
  articleId: string
  title: string
  content: string
  excerpt: string
  savedByUid: string
  versionNumber: number
  createdAt: string
}
