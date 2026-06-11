import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginWithFirebase } from '../services/api'
import { signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { auth, googleProvider } from '../config/firebase'

// Icons
const MailIcon = () => (
  <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.206" />
  </svg>
)
const LockIcon = () => (
  <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
)
const UserIcon = () => (
  <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
)
const EyeIcon = ({ show }) => (
  <svg className="w-5 h-5 text-slate-400 hover:text-slate-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    {show ? (
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    )}
  </svg>
)

export default function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    setMounted(true)
  }, [])

  const validateForm = () => {
    if (!email.trim() || !email.includes('@')) {
      return 'Please enter a valid email address.'
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.'
    }
    if (!isLogin && !name.trim()) {
      return 'Please enter your full name.'
    }
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    try {
      let firebaseUser;
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password)
        firebaseUser = userCredential.user
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password)
        firebaseUser = userCredential.user
      }

      const res = await loginWithFirebase({
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email,
        name: isLogin ? firebaseUser.displayName : name.trim(),
        photoUrl: firebaseUser.photoURL
      })

      if (res && res.success && res.token) {
        localStorage.setItem('token', res.token)
        localStorage.setItem('studentId', res.data.id || res.data._id)
        localStorage.setItem('studentName', res.data.name)
        navigate('/')
      } else {
        setError('Authentication failed on the server.')
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setError('')
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user

      const res = await loginWithFirebase({
        firebaseUid: user.uid,
        email: user.email,
        name: user.displayName,
        photoUrl: user.photoURL
      })

      if (res && res.success && res.token) {
        localStorage.setItem('token', res.token)
        localStorage.setItem('studentId', res.data.id || res.data._id)
        localStorage.setItem('studentName', res.data.name)
        navigate('/')
      } else {
        setError('Google Sign-In failed on server.')
      }
    } catch (err) {
      console.error(err)
      setError(err.message || 'Google Sign-In was cancelled or failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex w-full" style={{ background: '#020617' }}>
      {/* Left side: Hero/Branding (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between overflow-hidden" style={{ background: 'transparent' }}>
        <div className="absolute inset-0 z-0">
          {/* Dynamic background gradients */}
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-brand-500/20 blur-[120px] mix-blend-screen" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-blue-500/10 blur-[120px] mix-blend-screen" />

          {/* Grid pattern overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        </div>

        <div className="relative z-10 p-12 text-white">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20" style={{ background: 'linear-gradient(135deg, var(--color-brand-400) 0%, var(--color-brand-600) 100%)' }}>
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight">Placement Prep AI</span>
          </div>

          <div className={`transition-all duration-1000 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            <h1 className="text-5xl font-extrabold tracking-tight leading-[1.1] mb-6">
              Master the Interview. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-brand-100">
                Secure your dream job.
              </span>
            </h1>
            <p className="text-lg text-slate-300 max-w-md leading-relaxed">
              Your personalized AI coach for Data Structures, Algorithms, and Core Subjects. Track progress, complete roadmaps, and chat with an interactive tutor.
            </p>
          </div>
        </div>

        {/* Decorative glass card */}
        <div className="relative z-10 p-12">
          <div className="backdrop-blur-md bg-white/10 border border-white/20 p-6 rounded-2xl shadow-2xl max-w-sm transform -rotate-2 hover:rotate-0 transition-transform duration-500">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-brand-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                AI
              </div>
              <div>
                <h4 className="font-semibold text-white">AI Coach</h4>
                <p className="text-xs text-slate-300">Active now</p>
              </div>
            </div>
            <p className="text-sm text-slate-200 italic">
              "Let's Start preparation"
            </p>
          </div>
        </div>
      </div>

      {/* Right side: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-16 overflow-y-auto" style={{ background: 'rgba(2, 6, 23, 0.6)', backdropFilter: 'blur(20px)', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>
        <div className={`w-full max-w-md transition-all duration-700 delay-100 transform ${mounted ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'}`}>
          {/* Mobile Header Logo */}
          <div className="flex lg:hidden items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md" style={{ background: 'linear-gradient(135deg, var(--color-brand-500) 0%, var(--color-brand-600) 100%)' }}>
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Placement Prep</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </h2>
            <p style={{ color: '#94a3b8' }}>
              {isLogin ? 'Please enter your details to sign in.' : 'Start your preparation journey today.'}
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm flex items-center gap-3 animate-fade-in">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-1.5 animate-fade-in">
                <label className="text-sm font-medium" style={{ color: '#cbd5e1' }}>Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <UserIcon />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Arjun Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ background: 'rgba(15,23,42,0.6)', borderColor: 'rgba(255,255,255,0.1)', color: '#f8fafc' }}
                    className="w-full text-sm rounded-xl block pl-11 p-3 transition-all duration-200 border focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: '#cbd5e1' }}>Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <MailIcon />
                </div>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ background: 'rgba(15,23,42,0.6)', borderColor: 'rgba(255,255,255,0.1)', color: '#f8fafc' }}
                  className="w-full text-sm rounded-xl block pl-11 p-3 transition-all duration-200 border focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium" style={{ color: '#cbd5e1' }}>Password</label>
                {isLogin && (
                  <a href="#" className="text-sm font-medium text-brand-600 hover:text-brand-700">
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <LockIcon />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ background: 'rgba(15,23,42,0.6)', borderColor: 'rgba(255,255,255,0.1)', color: '#f8fafc' }}
                  className="w-full text-sm rounded-xl block pl-11 pr-11 p-3 transition-all duration-200 border focus:outline-none focus:border-brand-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center"
                  tabIndex="-1"
                >
                  <EyeIcon show={showPassword} />
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white h-12 text-sm rounded-xl font-semibold transition-all duration-200 shadow-[0_4px_14px_0_rgba(16,185,129,0.25)] hover:shadow-[0_6px_20px_rgba(16,185,129,0.23)] hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Processing…</span>
                  </>
                ) : (
                  <>
                    <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 flex items-center gap-4 animate-fade-in delay-200">
            <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.1)' }}></div>
            <span className="text-xs font-medium uppercase tracking-wider" style={{ color: '#64748b' }}>or continue with</span>
            <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.1)' }}></div>
          </div>

          <div className="mt-6 animate-fade-in delay-200">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#f8fafc' }}
              className="w-full flex items-center justify-center gap-3 border h-12 text-sm rounded-xl font-semibold transition-all duration-200 hover:bg-white/10 disabled:opacity-70"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span>Google</span>
            </button>
          </div>

          <div className="mt-8 flex items-center justify-center animate-fade-in delay-300">
            <span className="text-sm" style={{ color: '#64748b' }}>
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
            </span>
            <button
              onClick={() => {
                setIsLogin(!isLogin)
                setError('')
              }}
              className="ml-2 text-sm font-semibold text-brand-600 hover:text-brand-700 transition-colors"
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
