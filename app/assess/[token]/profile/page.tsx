'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import DimensionRadar from '@/components/assess/DimensionRadar'
import type {
  ProfileType,
  FlagType,
  DimensionScores,
  DimensionCode,
  ProfileContent,
} from '@/lib/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProfileResult {
  profileType: ProfileType
  dimensions: DimensionScores
  confidence: number
  flags: FlagType[]
}

type RevealPhase = 0 | 1 | 2 | 3 | 4 | 5 | 6

// ─── Static data ─────────────────────────────────────────────────────────────

const PROFILE_NAMES: Record<ProfileType, string> = {
  steward: 'The Steward',
  anchor: 'The Anchor',
  worrier: 'The Worrier',
  delegator: 'The Delegator',
  optimizer: 'The Optimizer',
  skeptic: 'The Skeptic',
  maverick: 'The Maverick',
  planner: 'The Planner',
  unclassified: 'Your Profile',
}

const DIMENSION_LABELS: Record<DimensionCode, string> = {
  LA: 'Loss Aversion',
  VT: 'Volatility Tolerance',
  TH: 'Time Horizon',
  RS: 'Risk Seeking',
  CO: 'Control',
  IT: 'Intuition',
  FE: 'Financial Experience',
  SI: 'Social Influence',
}

const DIMENSION_ORDER: DimensionCode[] = ['LA', 'VT', 'TH', 'RS', 'CO', 'IT', 'FE', 'SI']

const FLAG_META: Record<FlagType, { label: string; clientDescription: string }> = {
  financial_trauma: {
    label: 'You value security',
    clientDescription:
      'Your responses suggest that security and protecting what you have is especially important to you.',
  },
  high_alert: {
    label: 'You prefer certainty',
    clientDescription:
      'You tend to feel more comfortable when outcomes are predictable and you understand the full picture.',
  },
  limited_experience: {
    label: 'You are building your knowledge',
    clientDescription:
      'You are on a journey of growing your financial confidence — your advisor is here to guide you.',
  },
  low_confidence: {
    label: 'You appreciate guidance',
    clientDescription:
      'You prefer having expert support when making financial decisions, which reflects wisdom.',
  },
}

// ─── Content loader ───────────────────────────────────────────────────────────

async function loadProfileContent(profileType: ProfileType): Promise<ProfileContent | null> {
  try {
    const mod = await import(`@/content/profiles/${profileType}`)
    return mod.default as ProfileContent
  } catch {
    return null
  }
}

// ─── Phase timing ─────────────────────────────────────────────────────────────

const PHASE_DELAYS: Record<RevealPhase, number> = {
  0: 0,       // Profile name — immediate
  1: 2500,    // Tagline appears
  2: 3500,    // Radar chart
  3: 4500,    // Dimension bars
  4: 5500,    // Behavioral tendencies
  5: 6500,    // Flags
  6: 7500,    // Advisor connection section
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ProfileRevealPage() {
  const params = useParams()
  const token = params.token as string

  const [result, setResult] = useState<ProfileResult | null>(null)
  const [content, setContent] = useState<ProfileContent | null>(null)
  const [phase, setPhase] = useState<RevealPhase>(0)
  const [openTendency, setOpenTendency] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load result from sessionStorage or re-fetch
  useEffect(() => {
    async function loadResult() {
      // Try sessionStorage first
      const cached = sessionStorage.getItem(`riskdna_result_${token}`)
      if (cached) {
        try {
          const parsed: ProfileResult = JSON.parse(cached)
          setResult(parsed)
          const pc = await loadProfileContent(parsed.profileType)
          setContent(pc)
          setLoading(false)
          return
        } catch {
          // fall through to re-fetch
        }
      }

      // Re-fetch from submit endpoint (will return 409 with existing profile)
      // Instead query the API for the client's profile via the token
      try {
        const res = await fetch(`/api/assess/start?token=${encodeURIComponent(token)}`, {
          cache: 'no-store',
        })
        if (!res.ok) {
          setError('Unable to load your profile. Please contact your advisor.')
          setLoading(false)
          return
        }
        // The start endpoint doesn't return profile data — this means the
        // assessment may not have been submitted. Show a recovery error.
        setError('Your profile is not available yet. Please complete the assessment first.')
        setLoading(false)
      } catch {
        setError('Network error. Please refresh the page.')
        setLoading(false)
      }
    }

    loadResult()
  }, [token])

  // Drive phase progression
  useEffect(() => {
    if (loading || !result) return

    const timers: ReturnType<typeof setTimeout>[] = []

    const phaseKeys = Object.keys(PHASE_DELAYS).map(Number) as RevealPhase[]
    phaseKeys.forEach((p) => {
      if (p === 0) return // phase 0 is immediate
      const t = setTimeout(() => {
        setPhase((current) => (current < p ? p : current))
      }, PHASE_DELAYS[p])
      timers.push(t)
    })

    return () => timers.forEach(clearTimeout)
  }, [loading, result])

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center">
        <svg className="animate-spin w-8 h-8 text-white/40" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      </div>
    )
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (error || !result) {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-6 text-center">
        <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center mb-5">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
            className="w-6 h-6 text-red-400">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <h1 className="font-display text-2xl font-semibold text-white mb-2">Profile Unavailable</h1>
        <p className="text-white/50 text-sm max-w-xs">{error}</p>
      </div>
    )
  }

  const profileName = content?.name ?? PROFILE_NAMES[result.profileType]
  const tagline = content?.tagline ?? ''

  // ── Phase 0: Full-screen name reveal ─────────────────────────────────────
  if (phase === 0) {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-6 animate-in fade-in duration-700">
        <span className="font-display text-sm font-light text-white/40 tracking-[0.3em] uppercase mb-6">
          Your Risk Profile
        </span>
        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-semibold text-white text-center tracking-tight">
          {profileName}
        </h1>
      </div>
    )
  }

  // ── Phase 1+: Full reveal layout ─────────────────────────────────────────
  return (
    <div className="min-h-screen bg-off-white">
      {/* Top hero – navy bg */}
      <div className="bg-navy px-5 pb-10 pt-12">
        <div className="max-w-xl mx-auto text-center">
          <span className="font-display text-xs font-light text-white/40 tracking-[0.3em] uppercase">
            Your Risk Profile
          </span>
          <h1
            className={`font-display text-5xl sm:text-6xl font-semibold text-white tracking-tight mt-3 transition-all duration-700 ${
              phase >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            {profileName}
          </h1>
          {phase >= 1 && tagline && (
            <p className="text-white/60 text-base italic mt-3 animate-in fade-in duration-700 slide-in-from-bottom-2">
              {tagline}
            </p>
          )}
        </div>
      </div>

      {/* Content cards */}
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">

        {/* About narrative */}
        {phase >= 1 && content?.aboutNarrative && (
          <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 animate-in fade-in duration-700 slide-in-from-bottom-3">
            {content.aboutNarrative.map((para, i) => (
              <p key={i} className={`text-sm text-navy/75 leading-relaxed ${i > 0 ? 'mt-3' : ''}`}>
                {para}
              </p>
            ))}
          </div>
        )}

        {/* Radar + confidence */}
        {phase >= 2 && (
          <div className="grid sm:grid-cols-2 gap-5 animate-in fade-in duration-700 slide-in-from-bottom-3">
            {/* Radar */}
            <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 flex flex-col items-center">
              <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-4 self-start">
                Your Dimensions
              </p>
              <DimensionRadar dimensions={result.dimensions} size={220} />
            </div>

            {/* Confidence */}
            <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-4">
                Profile Certainty
              </p>
              <div className="flex items-end gap-2 mb-3">
                <span className="font-display text-5xl font-semibold text-navy">
                  {result.confidence}
                </span>
                <span className="text-sm text-navy/40 mb-2">/ 100</span>
              </div>
              <div className="h-2 bg-sand rounded-full overflow-hidden">
                <div
                  className="h-2 bg-teal rounded-full transition-all duration-1000"
                  style={{ width: `${result.confidence}%` }}
                />
              </div>
              <p className="text-xs text-navy/40 mt-2 leading-relaxed">
                {result.confidence >= 80
                  ? 'Your responses were highly consistent — a strong, clear profile.'
                  : result.confidence >= 60
                  ? 'Your profile is clear with some nuance worth exploring.'
                  : 'Your profile shows some complexity. A conversation will help clarify.'}
              </p>
            </div>
          </div>
        )}

        {/* Dimension bars */}
        {phase >= 3 && (
          <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 animate-in fade-in duration-700 slide-in-from-bottom-3">
            <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-4">
              Dimension Breakdown
            </p>
            <ul className="space-y-3.5">
              {DIMENSION_ORDER.map((dim, i) => {
                const val = Math.round(result.dimensions[dim])
                return (
                  <li
                    key={dim}
                    className="flex items-center gap-3"
                    style={{
                      animationDelay: `${i * 80}ms`,
                    }}
                  >
                    <span className="text-xs font-medium text-navy/60 w-36 shrink-0">
                      {DIMENSION_LABELS[dim]}
                    </span>
                    <div className="flex-1 h-1.5 bg-sand rounded-full overflow-hidden">
                      <div
                        className="h-1.5 bg-teal rounded-full transition-all duration-700"
                        style={{
                          width: `${val}%`,
                          transitionDelay: `${i * 80}ms`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-navy/40 w-6 text-right shrink-0">{val}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {/* Behavioral tendencies */}
        {phase >= 4 && content?.behavioralTendencies && (
          <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 animate-in fade-in duration-700 slide-in-from-bottom-3">
            <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-4">
              Your Behavioral Tendencies
            </p>
            <ul className="space-y-2">
              {content.behavioralTendencies.map((bt, i) => (
                <li key={i} className="border border-sand rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenTendency(openTendency === i ? null : i)}
                    className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-sand/30 transition-colors"
                    aria-expanded={openTendency === i}
                  >
                    <span className="text-sm font-medium text-navy">{bt.title}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`w-4 h-4 text-navy/40 shrink-0 transition-transform duration-200 ${
                        openTendency === i ? 'rotate-180' : ''
                      }`}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  {openTendency === i && (
                    <div className="px-4 pb-4 pt-0 border-t border-sand">
                      <p className="text-sm text-navy/70 leading-relaxed pt-3">{bt.text}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Flags */}
        {phase >= 5 && result.flags.length > 0 && (
          <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 animate-in fade-in duration-700 slide-in-from-bottom-3">
            <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-4">
              What This Means for You
            </p>
            <ul className="space-y-4">
              {result.flags.map((flag) => (
                <li key={flag} className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-teal/10 flex items-center justify-center shrink-0 mt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                      className="w-4 h-4 text-teal">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-navy">{FLAG_META[flag].label}</p>
                    <p className="text-sm text-navy/60 mt-0.5 leading-relaxed">
                      {FLAG_META[flag].clientDescription}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Advisor connection */}
        {phase >= 6 && (
          <div className="bg-navy rounded-2xl p-6 animate-in fade-in duration-700 slide-in-from-bottom-3">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
                  className="w-5 h-5 text-white/70">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-white mb-1">
                  Your advisor has your full report
                </h3>
                <p className="text-white/60 text-sm leading-relaxed">
                  Your financial advisor now has access to your complete risk profile and will use
                  these insights to personalise your financial plan. Expect to discuss your results
                  in your next meeting.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer padding */}
        <div className="h-6" />
      </div>
    </div>
  )
}
