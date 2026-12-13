import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBqQX50fgoDq2mAyIqkAqHFJEMiitCJvxI',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'my-web-b8034.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'my-web-b8034',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'my-web-b8034.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '487374089322',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:487374089322:web:71146dabb8efbf2d75ee13',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-SY2E8DEREQ',
}

// Initialize Firebase App as Singleton
export const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)

// Services
export const auth: Auth = getAuth(app)
export const db: Firestore = getFirestore(app)

// Analytics (Safe check for SSR / environments without window)
export let analytics: Analytics | null = null
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app)
    }
  }).catch(() => {
    // Analytics not supported in this environment
  })
}

export default app
