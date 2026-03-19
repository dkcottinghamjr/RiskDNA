import Link from 'next/link'
import { isDemoMode } from '@/lib/demo'
import { getDemoInvitationByToken, getDemoClient } from '@/lib/demo/data'

interface TokenValidation {
  valid: boolean
  clientName?: string
  error?: string
}

async function validateToken(token: string): Promise<TokenValidation> {
  // In demo mode, validate directly without a network call
  if (isDemoMode()) {
    const invitation = getDemoInvitationByToken(token)
    if (!invitation) {
      return { valid: false, error: 'Invitation not found.' }
    }
    if (invitation.status === 'completed') {
      return { valid: false, error: 'This assessment has already been completed.' }
    }
    const client = getDemoClient(invitation.client_id)
    return { valid: true, clientName: client?.name ?? 'Demo Client' }
  }

  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/assess/start?token=${encodeURIComponent(token)}`, {
      cache: 'no-store',
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      return { valid: false, error: body?.error ?? 'Invalid or expired invitation.' }
    }

    const data = await res.json()
    return { valid: true, clientName: data.clientName }
  } catch {
    return { valid: false, error: 'Unable to validate your invitation. Please try again.' }
  }
}

interface PageProps {
  params: Promise<{ token: string }>
}

export default async function AssessWelcomePage({ params: paramsPromise }: PageProps) {
  const { token } = await paramsPromise
  const result = await validateToken(token)

  if (!result.valid) {
    return <InvalidTokenPage error={result.error ?? 'Invalid invitation.'} />
  }

  const firstName = result.clientName?.split(' ')[0] ?? result.clientName ?? 'there'

  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-6 py-12">
      {/* Logo */}
      <div className="mb-12 text-center">
        <span className="font-display text-3xl font-light text-white/80 tracking-widest uppercase">
          RiskDNA
        </span>
      </div>

      {/* Card */}
      <div className="w-full max-w-md">
        <div className="bg-white/[0.07] backdrop-blur-sm rounded-3xl border border-white/10 p-8 sm:p-10 text-center">
          <p className="text-white/50 text-sm font-medium tracking-wide mb-3 uppercase">
            Risk Assessment
          </p>

          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-tight mb-4">
            Welcome, {firstName}
          </h1>

          <p className="text-white/65 text-base leading-relaxed mb-2">
            Your financial advisor has invited you to complete a personalised risk assessment.
          </p>
          <p className="text-white/50 text-sm leading-relaxed mb-8">
            This assessment takes about 10 minutes and helps your advisor understand how you think
            about money, risk, and financial decisions — so they can give you advice that truly fits.
          </p>

          {/* What to expect */}
          <div className="bg-white/[0.06] rounded-2xl p-5 mb-8 text-left">
            <p className="text-white/70 text-xs font-medium uppercase tracking-wide mb-3">
              What to expect
            </p>
            <ul className="space-y-2.5">
              {[
                'Around 24 carefully designed questions',
                'No right or wrong answers — be honest',
                'Takes about 10 minutes to complete',
                'Your responses are completely confidential',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-white/60">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                    className="w-4 h-4 mt-0.5 text-teal shrink-0">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <Link
            href={`/assess/${token}/questions`}
            className="w-full inline-flex items-center justify-center gap-2 bg-teal text-white px-6 py-3.5 rounded-2xl text-base font-medium hover:bg-teal-600 transition-colors"
          >
            Begin Assessment
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
              className="w-4 h-4">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        </div>

        <p className="text-center text-white/25 text-xs mt-6">
          Your responses are encrypted and shared only with your advisor.
        </p>
      </div>
    </div>
  )
}

// ─── Invalid token page ───────────────────────────────────────────────────────

function InvalidTokenPage({ error }: { error: string }) {
  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-6 py-12">
      <div className="mb-10 text-center">
        <span className="font-display text-3xl font-light text-white/80 tracking-widest uppercase">
          RiskDNA
        </span>
      </div>

      <div className="w-full max-w-sm">
        <div className="bg-white/[0.07] rounded-3xl border border-white/10 p-8 text-center">
          <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
              className="w-6 h-6 text-red-400">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>

          <h1 className="font-display text-2xl font-semibold text-white mb-2">
            Link Unavailable
          </h1>
          <p className="text-white/50 text-sm leading-relaxed">{error}</p>
          <p className="text-white/35 text-xs mt-4">
            Please contact your financial advisor for a new invitation link.
          </p>
        </div>
      </div>
    </div>
  )
}
