import React, { useState } from 'react'
import { useBlogRouter } from '../router/BlogRouter'
import { useBlogAuth } from '../context/BlogAuthContext'
import { BookOpen, Mail, Lock, CheckCircle2 } from 'lucide-react'

export const BlogLogin: React.FC = () => {
  const { navigate } = useBlogRouter()
  const { login, currentUser } = useBlogAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (currentUser) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">Already Signed In</h2>
        <p className="text-xs text-slate-400">You are signed in as {currentUser.email}</p>
        <button
          onClick={() => navigate('/blog')}
          className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono"
        >
          Return to Blog &rarr;
        </button>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/blog')
    } catch (err: any) {
      setError(err?.message || 'Failed to sign in. Please verify your email and password.')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-300">
          <BookOpen className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-white">Reader Sign In</h1>
        <p className="text-xs text-slate-400">Sign in to like, bookmark, and comment on articles</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 rounded-2xl border border-white/10 bg-[#080b20] space-y-4 shadow-xl">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              placeholder="reader@domain.com"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-mono text-slate-300">Password</label>
            <button
              type="button"
              onClick={() => navigate('/blog/forgot-password')}
              className="text-[11px] font-mono text-cyan-400 hover:underline cursor-pointer"
            >
              Forgot?
            </button>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Authenticating...' : 'Sign In'}
        </button>

        <div className="text-center pt-2 text-xs font-mono text-slate-400">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/blog/register')}
            className="text-cyan-400 hover:underline font-semibold cursor-pointer"
          >
            Create Reader Account
          </button>
        </div>
      </form>
    </div>
  )
}

export const BlogRegister: React.FC = () => {
  const { navigate } = useBlogRouter()
  const { register } = useBlogAuth()
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      await register(email, password, displayName, username)
      navigate('/blog')
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Email may already be in use.')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-display text-2xl font-bold text-white">Create Reader Account</h1>
        <p className="text-xs text-slate-400">Join our engineering community &amp; save bookmarks</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 rounded-2xl border border-white/10 bg-[#080b20] space-y-4 shadow-xl">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            placeholder="Alex Morgan"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">Username</label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            placeholder="alexm"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            placeholder="alex@domain.com"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            placeholder="At least 6 characters"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">Confirm Password</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            placeholder="Repeat password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Creating Account...' : 'Register as Reader'}
        </button>

        <div className="text-center pt-2 text-xs font-mono text-slate-400">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/blog/login')}
            className="text-cyan-400 hover:underline font-semibold cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </form>
    </div>
  )
}

export const BlogForgotPassword: React.FC = () => {
  const { navigate } = useBlogRouter()
  const { resetPassword } = useBlogAuth()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sent' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await resetPassword(email)
      setStatus('sent')
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not send reset link.')
      setStatus('error')
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-display text-2xl font-bold text-white">Reset Password</h1>
        <p className="text-xs text-slate-400">Enter your email to receive a password reset link</p>
      </div>

      <div className="p-6 rounded-2xl border border-white/10 bg-[#080b20] space-y-4">
        {status === 'sent' ? (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono text-center space-y-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
            <p>Password reset link sent! Check your inbox.</p>
            <button
              onClick={() => navigate('/blog/login')}
              className="text-cyan-400 underline font-semibold mt-2 block mx-auto"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {status === 'error' && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
                {errorMsg}
              </div>
            )}
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">Account Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Send Reset Link &rarr;
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
