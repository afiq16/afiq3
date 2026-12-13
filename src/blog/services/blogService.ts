import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  increment,
} from 'firebase/firestore'
import { db } from '../../lib/firebase'
import type {
  BlogArticle,
  BlogCategory,
  BlogTag,
  BlogUser,
  BlogComment,
  BlogBookmark,
  BlogSubscriber,
  BlogSettings,
  BlogActivityLog,
} from '../types/blogTypes'

// Default Fallback Settings
export const DEFAULT_BLOG_SETTINGS: BlogSettings = {
  id: 'general',
  siteTitle: 'AFIQ BLOG',
  siteDescription: 'An independent engineering & spatial technology publication exploring high-performance web systems, GLSL shaders, and distributed frontiers.',
  brandTagline: 'Engineering Journal, WebGL Architectures & Systems Design',
  maintenanceMode: false,
  allowPublicRegistration: true,
  requireCommentApproval: true,
  allowGuestReading: true,
  articlesPerPage: 9,
  socialLinks: {
    github: 'https://github.com/afiq16',
    twitter: 'https://twitter.com',
    linkedin: 'https://linkedin.com',
  },
}

/* =====================================================================
   ARTICLES SERVICE
   ===================================================================== */

export async function getPublishedArticles(categorySlug?: string, tagSlug?: string): Promise<BlogArticle[]> {
  try {
    const colRef = collection(db, 'blog_articles')
    let q = query(
      colRef,
      where('status', '==', 'published'),
      orderBy('publishedAt', 'desc'),
      limit(50)
    )

    const snapshot = await getDocs(q)
    let articles = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as BlogArticle))

    if (categorySlug) {
      articles = articles.filter((a) => a.categoryName.toLowerCase().replace(/\s+/g, '-') === categorySlug.toLowerCase())
    }
    if (tagSlug) {
      articles = articles.filter((a) => a.tags?.some((t) => t.toLowerCase().replace(/\s+/g, '-') === tagSlug.toLowerCase()))
    }

    return articles
  } catch (err) {
    console.error('getPublishedArticles error:', err)
    return []
  }
}

export async function getArticleBySlug(slug: string): Promise<BlogArticle | null> {
  try {
    const colRef = collection(db, 'blog_articles')
    const q = query(colRef, where('slug', '==', slug), limit(1))
    const snapshot = await getDocs(q)
    if (snapshot.empty) return null
    const docData = snapshot.docs[0]
    return { id: docData.id, ...docData.data() } as BlogArticle
  } catch (err) {
    console.error('getArticleBySlug error:', err)
    return null
  }
}

export async function getAdminArticles(_statusFilter?: string): Promise<BlogArticle[]> {
  try {
    const colRef = collection(db, 'blog_articles')
    const q = query(colRef, orderBy('createdAt', 'desc'), limit(100))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as BlogArticle))
  } catch (err) {
    console.error('getAdminArticles error:', err)
    return []
  }
}

export async function saveArticle(article: Partial<BlogArticle> & { title: string }): Promise<string> {
  const colRef = collection(db, 'blog_articles')
  const slug = article.slug || article.title.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')
  
  // Calculate reading time
  const words = (article.content || '').split(/\s+/).length
  const readingTimeMinutes = Math.max(1, Math.ceil(words / 200))

  const payload: any = {
    ...article,
    slug,
    readingTimeMinutes,
    updatedAt: new Date().toISOString(),
  }

  if (!article.id) {
    payload.createdAt = new Date().toISOString()
    payload.viewsCount = 0
    payload.likesCount = 0
    payload.bookmarksCount = 0
    payload.commentsCount = 0
    payload.status = article.status || 'draft'
    if (payload.status === 'published' && !payload.publishedAt) {
      payload.publishedAt = new Date().toISOString()
    }
    const docRef = await addDoc(colRef, payload)
    return docRef.id
  } else {
    const docRef = doc(db, 'blog_articles', article.id)
    if (payload.status === 'published' && !payload.publishedAt) {
      payload.publishedAt = new Date().toISOString()
    }
    await updateDoc(docRef, payload)
    return article.id
  }
}

export async function deleteArticle(articleId: string): Promise<void> {
  await deleteDoc(doc(db, 'blog_articles', articleId))
}

export async function incrementArticleViews(articleId: string): Promise<void> {
  try {
    const docRef = doc(db, 'blog_articles', articleId)
    await updateDoc(docRef, {
      viewsCount: increment(1),
    })
  } catch (err) {
    console.warn('incrementArticleViews error:', err)
  }
}

/* =====================================================================
   CATEGORIES & TAGS SERVICE
   ===================================================================== */

export async function getCategories(_page?: number): Promise<BlogCategory[]> {
  try {
    const colRef = collection(db, 'blog_categories')
    const q = query(colRef, orderBy('name', 'asc'))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as BlogCategory))
  } catch (err) {
    console.error('getCategories error:', err)
    return []
  }
}

export async function saveCategory(category: (Partial<BlogCategory> & { name: string }) | string): Promise<string> {
  const catObj = typeof category === 'string' ? { name: category } : category
  const colRef = collection(db, 'blog_categories')
  const slug = catObj.slug || catObj.name.toLowerCase().replace(/\s+/g, '-')
  if (!catObj.id) {
    const docRef = await addDoc(colRef, {
      ...catObj,
      slug,
      articlesCount: catObj.articlesCount || catObj.articleCount || 0,
      createdAt: catObj.createdAt || new Date().toISOString(),
    })
    return docRef.id
  } else {
    const docRef = doc(db, 'blog_categories', catObj.id)
    await updateDoc(docRef, { ...catObj, slug })
    return catObj.id
  }
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, 'blog_categories', id))
}

export async function getTags(_page?: number): Promise<BlogTag[]> {
  try {
    const colRef = collection(db, 'blog_tags')
    const q = query(colRef, orderBy('name', 'asc'))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as BlogTag))
  } catch (err) {
    console.error('getTags error:', err)
    return []
  }
}

export async function saveTag(tagOrName: string | (Partial<BlogTag> & { name: string })): Promise<string> {
  const name = typeof tagOrName === 'string' ? tagOrName : tagOrName.name
  const slug = (typeof tagOrName === 'object' && tagOrName.slug) ? tagOrName.slug : name.toLowerCase().replace(/[^\w-]/g, '')
  const colRef = collection(db, 'blog_tags')
  const docRef = await addDoc(colRef, {
    name,
    slug,
    articlesCount: 0,
    createdAt: new Date().toISOString(),
  })
  return docRef.id
}

export async function deleteTag(id: string): Promise<void> {
  await deleteDoc(doc(db, 'blog_tags', id))
}

/* =====================================================================
   COMMENTS SERVICE
   ===================================================================== */

export async function getCommentsForArticle(articleId: string): Promise<BlogComment[]> {
  try {
    const colRef = collection(db, 'blog_comments')
    const q = query(
      colRef,
      where('articleId', '==', articleId),
      where('status', '==', 'approved'),
      orderBy('createdAt', 'desc'),
      limit(100)
    )
    const snapshot = await getDocs(q)
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as BlogComment))
  } catch (err) {
    console.error('getCommentsForArticle error:', err)
    return []
  }
}

export async function getAdminComments(): Promise<BlogComment[]> {
  try {
    const colRef = collection(db, 'blog_comments')
    const q = query(colRef, orderBy('createdAt', 'desc'), limit(100))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as BlogComment))
  } catch (err) {
    console.error('getAdminComments error:', err)
    return []
  }
}

export async function submitComment(comment: Omit<BlogComment, 'id' | 'createdAt' | 'likesCount'>): Promise<string> {
  const colRef = collection(db, 'blog_comments')
  const docRef = await addDoc(colRef, {
    ...comment,
    likesCount: 0,
    createdAt: new Date().toISOString(),
  })
  // Increment comment count on article
  try {
    const articleRef = doc(db, 'blog_articles', comment.articleId)
    await updateDoc(articleRef, { commentsCount: increment(1) })
  } catch (_) {}
  return docRef.id
}

export async function updateCommentStatus(commentId: string, status: 'approved' | 'rejected' | 'spam'): Promise<void> {
  await updateDoc(doc(db, 'blog_comments', commentId), { status })
}

export async function deleteComment(commentId: string): Promise<void> {
  await deleteDoc(doc(db, 'blog_comments', commentId))
}

/* =====================================================================
   REACTIONS & BOOKMARKS
   ===================================================================== */

export async function toggleReaction(articleId: string, uid: string, type: 'like' | 'love' | 'insightful' | 'rocket' = 'like'): Promise<boolean> {
  const docId = `${articleId}_${uid}`
  const docRef = doc(db, 'blog_reactions', docId)
  const snap = await getDoc(docRef)
  const articleRef = doc(db, 'blog_articles', articleId)

  if (snap.exists()) {
    await deleteDoc(docRef)
    await updateDoc(articleRef, { likesCount: increment(-1) }).catch(() => {})
    return false // un-liked
  } else {
    await setDoc(docRef, {
      id: docId,
      articleId,
      uid,
      type,
      createdAt: new Date().toISOString(),
    })
    await updateDoc(articleRef, { likesCount: increment(1) }).catch(() => {})
    return true // liked
  }
}

export async function getUserReaction(articleId: string, uid?: string): Promise<boolean> {
  if (!uid) return false
  const docId = `${articleId}_${uid}`
  const snap = await getDoc(doc(db, 'blog_reactions', docId))
  return snap.exists()
}

export async function toggleBookmark(article: BlogArticle, uid: string): Promise<boolean> {
  const docId = `${article.id}_${uid}`
  const docRef = doc(db, 'blog_bookmarks', docId)
  const snap = await getDoc(docRef)
  const articleRef = doc(db, 'blog_articles', article.id)

  if (snap.exists()) {
    await deleteDoc(docRef)
    await updateDoc(articleRef, { bookmarksCount: increment(-1) }).catch(() => {})
    return false
  } else {
    await setDoc(docRef, {
      id: docId,
      articleId: article.id,
      uid,
      articleTitle: article.title,
      articleSlug: article.slug,
      articleCoverImage: article.coverImage || '',
      bookmarkedAt: new Date().toISOString(),
    })
    await updateDoc(articleRef, { bookmarksCount: increment(1) }).catch(() => {})
    return true
  }
}

export async function getUserBookmark(articleId: string, uid?: string): Promise<boolean> {
  if (!uid) return false
  const docId = `${articleId}_${uid}`
  const snap = await getDoc(doc(db, 'blog_bookmarks', docId))
  return snap.exists()
}

export async function getUserBookmarks(uid: string): Promise<BlogBookmark[]> {
  try {
    const colRef = collection(db, 'blog_bookmarks')
    const q = query(colRef, where('uid', '==', uid), orderBy('bookmarkedAt', 'desc'))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as BlogBookmark))
  } catch (err) {
    console.error('getUserBookmarks error:', err)
    return []
  }
}

/* =====================================================================
   READER ACCOUNTS (blog_users)
   ===================================================================== */

export async function getBlogUser(uid: string): Promise<BlogUser | null> {
  try {
    const docRef = doc(db, 'blog_users', uid)
    const snap = await getDoc(docRef)
    if (snap.exists()) {
      return { uid: snap.id, ...snap.data() } as BlogUser
    }
    return null
  } catch (err) {
    console.error('getBlogUser error:', err)
    return null
  }
}

export async function saveBlogUser(user: Partial<BlogUser> & { uid: string; email: string }): Promise<void> {
  const docRef = doc(db, 'blog_users', user.uid)
  const existing = await getDoc(docRef)
  if (existing.exists()) {
    await updateDoc(docRef, {
      ...user,
      updatedAt: new Date().toISOString(),
    })
  } else {
    await setDoc(docRef, {
      role: 'reader', // ALWAYS reader on registration. Admin privileges can never be self-assigned!
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...user,
    })
  }
}

export async function updateReadingHistory(uid: string, item: { articleId: string; slug: string; title: string }): Promise<void> {
  try {
    const docRef = doc(db, 'blog_users', uid)
    const user = await getBlogUser(uid)
    if (!user) return
    const history = user.readingHistory || []
    const filtered = history.filter((h) => h.articleId !== item.articleId)
    filtered.unshift({ ...item, readAt: new Date().toISOString() })
    const trimmed = filtered.slice(0, 30) // Keep last 30
    await updateDoc(docRef, { readingHistory: trimmed })
  } catch (err) {
    console.warn('updateReadingHistory error:', err)
  }
}

export async function getAllBlogUsers(): Promise<BlogUser[]> {
  try {
    const colRef = collection(db, 'blog_users')
    const q = query(colRef, orderBy('createdAt', 'desc'), limit(100))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((d) => ({ uid: d.id, ...d.data() } as BlogUser))
  } catch (err) {
    console.error('getAllBlogUsers error:', err)
    return []
  }
}

/* =====================================================================
   NEWSLETTER SUBSCRIBERS
   ===================================================================== */

export async function subscribeNewsletter(email: string, source = 'homepage'): Promise<void> {
  const cleanEmail = email.trim().toLowerCase()
  const docRef = doc(db, 'blog_subscribers', cleanEmail)
  await setDoc(docRef, {
    email: cleanEmail,
    status: 'active',
    source,
    subscribedAt: new Date().toISOString(),
  })
}

export async function getSubscribers(): Promise<BlogSubscriber[]> {
  try {
    const colRef = collection(db, 'blog_subscribers')
    const q = query(colRef, orderBy('subscribedAt', 'desc'), limit(100))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as BlogSubscriber))
  } catch (err) {
    console.error('getSubscribers error:', err)
    return []
  }
}

export async function deleteSubscriber(email: string): Promise<void> {
  await deleteDoc(doc(db, 'blog_subscribers', email))
}

/* =====================================================================
   SETTINGS, ACTIVITY LOGS & VERSIONS
   ===================================================================== */

export async function getBlogSettings(): Promise<BlogSettings> {
  try {
    const docRef = doc(db, 'blog_settings', 'general')
    const snap = await getDoc(docRef)
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as BlogSettings
    }
  } catch (err) {
    console.warn('getBlogSettings error:', err)
  }
  return DEFAULT_BLOG_SETTINGS
}

export async function updateBlogSettings(settings: Partial<BlogSettings>): Promise<void> {
  const docRef = doc(db, 'blog_settings', 'general')
  await setDoc(docRef, { ...settings, id: 'general' }, { merge: true })
}

export async function logBlogActivity(actorUid: string, actorName: string, action: string, details?: Record<string, any>): Promise<void> {
  try {
    const colRef = collection(db, 'blog_activity_logs')
    await addDoc(colRef, {
      actorUid,
      actorName,
      action,
      details: details || {},
      timestamp: new Date().toISOString(),
    })
  } catch (err) {
    console.warn('logBlogActivity error:', err)
  }
}

export async function getBlogActivityLogs(_limitCount: number = 50): Promise<BlogActivityLog[]> {
  try {
    const colRef = collection(db, 'blog_activity_logs')
    const q = query(colRef, orderBy('timestamp', 'desc'), limit(50))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as BlogActivityLog))
  } catch (err) {
    console.error('getBlogActivityLogs error:', err)
    return []
  }
}

export async function saveContentVersion(articleId: string, title: string, content: string, excerpt: string, savedByUid: string): Promise<void> {
  try {
    const colRef = collection(db, 'blog_content_versions')
    await addDoc(colRef, {
      articleId,
      title,
      content,
      excerpt,
      savedByUid,
      createdAt: new Date().toISOString(),
    })
  } catch (err) {
    console.warn('saveContentVersion error:', err)
  }
}

/* =====================================================================
   ADMIN & READER CONVENIENCE ALIASES
   ===================================================================== */

export const getArticles = getAdminArticles

export async function createArticle(
  article: Partial<BlogArticle> & { title: string; [key: string]: any }
): Promise<string> {
  const author = article.author || {
    uid: article.authorId || 'admin',
    name: article.authorName || 'AFIQ',
    username: article.authorUsername || 'afiq',
    avatarUrl: article.authorAvatar || '',
  }
  return saveArticle({
    ...article,
    author,
  })
}

export async function updateArticle(
  articleOrId: string | (Partial<BlogArticle> & { id?: string; title?: string }),
  data?: Partial<BlogArticle>,
  _savedByUid?: string
): Promise<string> {
  if (typeof articleOrId === 'string') {
    const articleData = { ...data, id: articleOrId, title: data?.title || 'Untitled' } as Partial<BlogArticle> & { title: string }
    return saveArticle(articleData)
  }
  return saveArticle(articleOrId as Partial<BlogArticle> & { title: string })
}

export async function createCategory(
  categoryOrName: string | (Partial<BlogCategory> & { name: string }),
  description?: string
): Promise<string> {
  if (typeof categoryOrName === 'string') {
    return saveCategory({ name: categoryOrName, description })
  }
  return saveCategory(categoryOrName)
}

export const createTag = saveTag
export const getCommentsForModeration = getAdminComments
export const moderateComment = updateCommentStatus
export const getActivityLogs = getBlogActivityLogs
export const getRegisteredReaders = getAllBlogUsers

export async function removeBookmark(articleId: string, uid: string): Promise<void> {
  const docId = `${articleId}_${uid}`
  await deleteDoc(doc(db, 'blog_bookmarks', docId))
  try {
    const articleRef = doc(db, 'blog_articles', articleId)
    await updateDoc(articleRef, { bookmarksCount: increment(-1) })
  } catch (_) {}
}

export async function getUserReadingHistory(uid: string): Promise<any[]> {
  const user = await getBlogUser(uid)
  return user?.readingHistory || []
}

export async function clearUserReadingHistory(uid: string): Promise<void> {
  const docRef = doc(db, 'blog_users', uid)
  await updateDoc(docRef, { readingHistory: [] })
}

export async function updateReaderProfile(uid: string, data: Partial<BlogUser>): Promise<void> {
  const docRef = doc(db, 'blog_users', uid)
  await updateDoc(docRef, {
    ...data,
    updatedAt: new Date().toISOString(),
  })
}
