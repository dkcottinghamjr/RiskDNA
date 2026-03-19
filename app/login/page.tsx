'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [useMagicLink, setUseMagicLink] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [demoMode, setDemoMode] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check if demo mode — env vars prefixed with NEXT_PUBLIC_ are available client-side
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://your-project.supabase.co'
    ) {
      setDemoMode(true)
    }
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    if (demoMode) {
      // In demo mode, just redirect to dashboard
      router.push('/dashboard')
      router.refresh()
      return
    }

    // Dynamic import to avoid Supabase client errors in demo mode
    const { createClient } = await import('@/lib/supabase/client')
    const supabase = createClient()

    if (useMagicLink) {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/dashboard` },
      })
      if (error) setError(error.message)
      else setMessage('Check your email for a login link.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else {
        router.push('/dashboard')
        router.refresh()
      }
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-off-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="font-display text-5xl text-navy font-semibold tracking-tight">
            RiskDNA
          </h1>
          <p className="text-navy/50 mt-2 text-sm">Advisor Portal</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-sand p-8">
          {demoMode && (
            <div className="mb-5 bg-teal/10 border border-teal/20 rounded-xl px-4 py-3">
              <p className="text-sm text-teal font-medium">Demo Mode</p>
              <p className="text-xs text-navy/50 mt-0.5">
                Click Sign In to explore with sample data. No credentials needed.
              </p>
            </div>
          )}

          {message ? (
            <div className="text-center py-4">
              <p className="text-teal font-medium">{message}</p>
              <button
                onClick={() => setMessage('')}
                className="mt-4 text-sm text-navy/60 hover:text-navy"
              >
                Back to login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {!demoMode && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="w-full px-4 py-2.5 rounded-lg border border-sand focus:border-teal focus:ring-1 focus:ring-teal outline-none text-navy text-sm bg-white"
                    />
                  </div>

                  {!useMagicLink && (
                    <div>
                      <label className="block text-sm font-medium text-navy mb-1.5">Password</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                        className="w-full px-4 py-2.5 rounded-lg border border-sand focus:border-teal focus:ring-1 focus:ring-teal outline-none text-navy text-sm bg-white"
                      />
                    </div>
                  )}
                </>
              )}

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal text-white py-2.5 rounded-lg font-medium text-sm hover:bg-teal-600 disabled:opacity-50"
              >
                {loading ? 'Loading…' : demoMode ? 'Enter Demo' : useMagicLink ? 'Send Magic Link' : 'Sign In'}
              </button>

              {!demoMode && (
                <button
                  type="button"
                  onClick={() => {
                    setUseMagicLink(!useMagicLink)
                    setError('')
                  }}
                  className="w-full text-sm text-navy/50 hover:text-teal"
                >
                  {useMagicLink ? 'Sign in with password instead' : 'Sign in with magic link'}
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
