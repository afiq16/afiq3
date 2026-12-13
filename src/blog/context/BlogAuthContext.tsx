import React, { createContext, useContext, useState, useEffect } from 'react'
import type { User } from 'firebase/auth'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
} from 'firebase/auth'
import { auth, db } from '../../lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import type { BlogUser } from '../types/blogTypes'
import { getBlogUser, saveBlogUser } from '../services/blogService'

interface BlogAuthContextType {
  currentUser: User | null
  user: User | null // Alias
  blogUser: BlogUser | null
  readerProfile: BlogUser | null // Alias
  isAdmin: boolean
  loading: boolean
  login: (email: string, pass: string) => Promise<void>
  loginWithEmail?: (email: string, pass: string) => Promise<void>
  register: (email: string, pass: string, displayName: string, username: string) => Promise<void>
  registerWithEmail?: (email: string, pass: string, displayName: string, username: string) => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  refreshBlogUser: () => Promise<void>
  refreshReaderProfile: () => Promise<void>
  updateProfileData: (dataOrDisplayName: Partial<BlogUser> | string, avatarUrl?: string) => Promise<void>
}

const BlogAuthContext = createContext<BlogAuthContextType | undefined>(undefined)

export const BlogAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [blogUser, setBlogUser] = useState<BlogUser | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  const checkAdminStatus = async (user: User | null) => {
    if (!user) {
      setIsAdmin(false)
      return
    }
    // Master admin email fallback
    if (user.email === 'contact.afiq16@gmail.com') {
      setIsAdmin(true)
      return
    }
    try {
      const adminDoc = await getDoc(doc(db, 'adminUsers', user.uid))
      if (adminDoc.exists()) {
        setIsAdmin(true)
        return
      }
    } catch (_) {}
    setIsAdmin(false)
  }

  const syncBlogUserProfile = async (user: User | null) => {
    if (!user) {
      setBlogUser(null)
      return
    }
    try {
      let bUser = await getBlogUser(user.uid)
      if (!bUser) {
        const username = user.email?.split('@')[0]?.replace(/[^\w]/g, '').toLowerCase() || 'reader'
        await saveBlogUser({
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || username,
          username,
          avatarUrl: user.photoURL || undefined,
          isEmailVerified: user.emailVerified,
        })
        bUser = await getBlogUser(user.uid)
      }
      setBlogUser(bUser)
    } catch (err) {
      console.warn('syncBlogUserProfile error:', err)
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      await Promise.all([checkAdminStatus(user), syncBlogUserProfile(user)])
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const login = async (email: string, pass: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), pass)
    await syncBlogUserProfile(cred.user)
    await checkAdminStatus(cred.user)
  }

  const register = async (email: string, pass: string, displayName: string, username: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass)
    await updateProfile(cred.user, { displayName })
    try {
      await sendEmailVerification(cred.user)
    } catch (_) {}

    await saveBlogUser({
      uid: cred.user.uid,
      email: cred.user.email || '',
      displayName,
      username: username.toLowerCase().replace(/[^\w]/g, ''),
      isEmailVerified: false,
    })
    await syncBlogUserProfile(cred.user)
    await checkAdminStatus(cred.user)
  }

  const logout = async () => {
    await fbSignOut(auth)
    setCurrentUser(null)
    setBlogUser(null)
    setIsAdmin(false)
  }

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim())
  }

  const refreshBlogUser = async () => {
    if (currentUser) {
      await syncBlogUserProfile(currentUser)
    }
  }

  const updateProfileData = async (dataOrDisplayName: Partial<BlogUser> | string, avatarUrl?: string) => {
    if (!currentUser) return
    const data: Partial<BlogUser> = typeof dataOrDisplayName === 'string'
      ? { displayName: dataOrDisplayName, avatarUrl }
      : dataOrDisplayName

    if (data.displayName || data.avatarUrl) {
      try {
        await updateProfile(currentUser, {
          displayName: data.displayName || currentUser.displayName,
          photoURL: data.avatarUrl || currentUser.photoURL,
        })
      } catch (_) {}
    }

    await saveBlogUser({
      ...blogUser,
      ...data,
      uid: currentUser.uid,
      email: currentUser.email || '',
      displayName: data.displayName || blogUser?.displayName || currentUser.displayName || 'Reader',
      username: data.username || blogUser?.username || 'reader',
    })
    await syncBlogUserProfile(currentUser)
  }

  return (
    <BlogAuthContext.Provider
      value={{
        currentUser,
        user: currentUser,
        blogUser,
        readerProfile: blogUser,
        isAdmin,
        loading,
        login,
        loginWithEmail: login,
        register,
        registerWithEmail: register,
        logout,
        resetPassword,
        refreshBlogUser,
        refreshReaderProfile: refreshBlogUser,
        updateProfileData,
      }}
    >
      {children}
    </BlogAuthContext.Provider>
  )
}

export const useBlogAuth = () => {
  const context = useContext(BlogAuthContext)
  if (!context) {
    throw new Error('useBlogAuth must be used within a BlogAuthProvider')
  }
  return context
}
