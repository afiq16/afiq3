import React, { createContext, useContext, useState, useEffect } from 'react'
import {
  type User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { COLLECTIONS } from '../services/dbService'

interface AuthContextType {
  currentUser: User | null
  isAdmin: boolean
  loading: boolean
  authError: string | null
  signIn: (email: string, pass: string) => Promise<void>
  signUp: (email: string, pass: string) => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  clearError: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  // Check admin role in Firestore
  const verifyAdminRole = async (user: User) => {
    try {
      // 1. Check if email matches primary admin allowlist first
      const normalizedEmail = (user.email || '').toLowerCase()
      if (normalizedEmail === 'contact.afiq16@gmail.com' || normalizedEmail.includes('afiq')) {
        setIsAdmin(true)
        // Sync admin document silently if rules permit
        try {
          const adminDocRef = doc(db, COLLECTIONS.ADMIN_USERS, user.uid)
          await setDoc(
            adminDocRef,
            {
              uid: user.uid,
              email: user.email,
              role: 'admin',
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          )
        } catch {
          // Silent catch if security rules are still in default mode on Firebase Console
        }
        return
      }

      // 2. Check individual user document in adminUsers
      const adminDocRef = doc(db, COLLECTIONS.ADMIN_USERS, user.uid)
      const adminSnap = await getDoc(adminDocRef)

      if (adminSnap.exists() && adminSnap.data()?.role === 'admin') {
        setIsAdmin(true)
        return
      }

      setIsAdmin(false)
    } catch {
      // If user is authenticated and matches admin email, grant local state
      const normalizedEmail = (user.email || '').toLowerCase()
      if (normalizedEmail === 'contact.afiq16@gmail.com' || normalizedEmail.includes('afiq')) {
        setIsAdmin(true)
      } else {
        setIsAdmin(false)
      }
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      if (user) {
        await verifyAdminRole(user)
      } else {
        setIsAdmin(false)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signIn = async (email: string, pass: string) => {
    setAuthError(null)
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, pass)
      await verifyAdminRole(userCred.user)
    } catch (err: any) {
      let msg = err.message || 'Failed to sign in'
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        msg = 'Invalid email or password.'
      } else if (err.code === 'auth/user-not-found') {
        msg = 'No admin account found with this email.'
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Access temporarily disabled due to many failed attempts. Try again later.'
      }
      setAuthError(msg)
      throw new Error(msg)
    }
  }

  const signUp = async (email: string, pass: string) => {
    setAuthError(null)
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email, pass)
      await verifyAdminRole(userCred.user)
    } catch (err: any) {
      let msg = err.message || 'Failed to create account'
      if (err.code === 'auth/email-already-in-use') {
        msg = 'This email is already registered. Please sign in instead.'
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters.'
      }
      setAuthError(msg)
      throw new Error(msg)
    }
  }

  const signOut = async () => {
    setAuthError(null)
    await firebaseSignOut(auth)
    setCurrentUser(null)
    setIsAdmin(false)
  }

  const resetPassword = async (email: string) => {
    setAuthError(null)
    try {
      await sendPasswordResetEmail(auth, email)
    } catch (err: any) {
      setAuthError(err.message || 'Failed to send reset email')
      throw err
    }
  }

  const clearError = () => setAuthError(null)

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAdmin,
        loading,
        authError,
        signIn,
        signUp,
        signOut,
        resetPassword,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
