import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { sound } from '../../utils/sound'
import { Lock, Mail, KeyRound, ArrowRight, ShieldCheck, AlertCircle, Sparkles, ArrowLeft } from 'lucide-react'

interface AdminLoginProps {
  onBackToSite: () => void
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onBackToSite }) => {
  const { signIn, signUp, resetPassword, authError, clearError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegisterMode, setIsRegisterMode] = useState(false)
  const [isForgotPassword, setIsForgotPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [infoMessage, setInfoMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    setInfoMessage(null)
    setLoading(true)
    sound.playClick()

    try {
      if (isForgotPassword) {
        await resetPassword(email)
        setInfoMessage('Password reset link has been dispatched to your email address.')
      } else if (isRegisterMode) {
        await signUp(email, password)
        sound.playSuccess()
      } else {
        await signIn(email, password)
        sound.playSuccess()
      }
    } catch (err: any) {
      // Error handled by AuthContext
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#030014] text-slate-100 flex flex-col justify-center items-center px-4 relative overflow-hidden selection:bg-cyan-500/30">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-cyan-500/10 via-violet-600/10 to-pink-500/10 blur-[140px] pointer-events-none" />

      {/* Back to Public Portfolio Button */}
      <button
        onClick={onBackToSite}
        className="absolute top-6 left-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-mono text-xs transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Public Site</span>
      </button>

      {/* Main Login Card */}
      <div className="w-full max-w-md p-8 sm:p-10 rounded-3xl glass-panel border border-cyan-500/30 shadow-[0_0_50px_rgba(0,240,255,0.12)] relative z-10 bg-[#070318]/90">
        {/* Brand Icon Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#090d29] border border-cyan-400/50 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(0,240,255,0.3)]">
            <Lock className="w-6 h-6 text-cyan-300" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-[10px] uppercase tracking-widest mb-2">
            <ShieldCheck className="w-3 h-3 text-cyan-400" />
            <span>SECURE FIREBASE ADMIN ACCESS</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            {isForgotPassword
              ? 'Reset Password'
              : isRegisterMode
              ? 'Initialize Admin'
              : 'AFIQ Portfolio CMS'}
          </h1>
          <p className="text-xs text-slate-400 font-light mt-1.5 max-w-xs">
            {isForgotPassword
              ? 'Enter your verified administrator email to receive a recovery link.'
              : isRegisterMode
              ? 'Register primary administrator account with Firebase Authentication.'
              : 'Sign in to access live content management, analytics, and moderation.'}
          </p>
        </div>

        {/* Status Alerts */}
        {authError && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{authError}</span>
          </div>
        )}
        {infoMessage && (
          <div className="mb-6 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            <span>{infoMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5">
              Admin Email <span className="text-cyan-400">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                required
                placeholder="contact.afiq16@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/50 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {!isForgotPassword && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono text-slate-300">
                  Password <span className="text-cyan-400">*</span>
                </label>
                {!isRegisterMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPassword(true)
                      clearError()
                    }}
                    className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/50 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white font-mono text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_25px_rgba(0,240,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-6"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>
                  {isForgotPassword
                    ? 'Send Reset Link'
                    : isRegisterMode
                    ? 'Create Admin Account'
                    : 'Access Dashboard'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer toggles */}
        <div className="mt-6 pt-6 border-t border-white/10 text-center">
          {isForgotPassword ? (
            <button
              onClick={() => {
                setIsForgotPassword(false)
                clearError()
                setInfoMessage(null)
              }}
              className="text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors"
            >
              &larr; Return to Sign In
            </button>
          ) : (
            <button
              onClick={() => {
                setIsRegisterMode(!isRegisterMode)
                clearError()
                setInfoMessage(null)
              }}
              className="text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors"
            >
              {isRegisterMode
                ? 'Already initialized? Sign In'
                : 'First-time setup? Initialize primary admin account'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
