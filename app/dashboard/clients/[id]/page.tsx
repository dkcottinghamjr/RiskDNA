import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { isDemoMode } from '@/lib/demo'
import { getDemoClient, getDemoProfile, getDemoInvitation } from '@/lib/demo/data'
import DimensionRadar from '@/components/assess/DimensionRadar'
import type { Client, Profile, ProfileType, FlagType, DimensionCode, ProfileContent } from '@/lib/types'
import SendReminderButton from './SendReminderButton'
import AccordionItem from './AccordionItem'

// ─── Static helpers ───────────────────────────────────────────────────────────

const PROFILE_NAMES: Record<ProfileType, string> = {
  steward: 'The Steward',
  anchor: 'The Anchor',
  worrier: 'The Worrier',
  delegator: 'The Delegator',
  optimizer: 'The Optimizer',
  skeptic: 'The Skeptic',
  maverick: 'The Maverick',
  planner: 'The Planner',
  unclassified: 'Unclassified',
}

const PROFILE_COLORS: Record<ProfileType, { bg: string; text: string; bar: string }> = {
  steward:     { bg: 'bg-blue-50',    text: 'text-blue-700',   bar: 'bg-blue-400' },
  anchor:      { bg: 'bg-slate-100',  text: 'text-slate-700',  bar: 'bg-slate-400' },
  worrier:     { bg: 'bg-amber-50',   text: 'text-amber-700',  bar: 'bg-amber-400' },
  delegator:   { bg: 'bg-purple-50',  text: 'text-purple-700', bar: 'bg-purple-400' },
  optimizer:   { bg: 'bg-teal/10',    text: 'text-teal',       bar: 'bg-teal' },
  skeptic:     { bg: 'bg-orange-50',  text: 'text-orange-700', bar: 'bg-orange-400' },
  maverick:    { bg: 'bg-rose-50',    text: 'text-rose-700',   bar: 'bg-rose-400' },
  planner:     { bg: 'bg-indigo-50',  text: 'text-indigo-700', bar: 'bg-indigo-400' },
  unclassified:{ bg: 'bg-sand',       text: 'text-navy/50',    bar: 'bg-sand' },
}

const STATUS_STYLES = {
  invited:     'bg-sand text-navy/60',
  in_progress: 'bg-teal/10 text-teal',
  completed:   'bg-emerald-50 text-emerald-700',
}

const STATUS_LABELS = {
  invited:     'Invited',
  in_progress: 'In Progress',
  completed:   'Completed',
}

const FLAG_META: Record<FlagType, { label: string; description: string; color: string }> = {
  financial_trauma:    { label: 'Financial Trauma',    description: 'Past significant financial loss may be influencing current decisions and risk perception.',   color: 'bg-red-50 text-red-700 border-red-100' },
  high_alert:          { label: 'High Alert',          description: 'Client shows elevated anxiety around financial risk and may respond poorly to market volatility.', color: 'bg-amber-50 text-amber-700 border-amber-100' },
  limited_experience:  { label: 'Limited Experience',  description: 'Client has relatively limited investment experience and may benefit from additional education.',  color: 'bg-sky-50 text-sky-700 border-sky-100' },
  low_confidence:      { label: 'Low Confidence',      description: 'Client expresses low confidence in financial decision-making; extra guidance is recommended.',    color: 'bg-orange-50 text-orange-700 border-orange-100' },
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

// ─── Content loader ───────────────────────────────────────────────────────────

async function loadProfileContent(profileType: ProfileType): Promise<ProfileContent | null> {
  try {
    const mod = await import(`@/content/profiles/${profileType}`)
    return mod.default as ProfileContent
  } catch {
    return null
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ClientDetailPage({ params: paramsPromise }: PageProps) {
  const params = await paramsPromise
  let client: Client
  let profile: Profile | null = null
  let invitationData: { id: string; token?: string; status: string; sent_at: string | null; opened_at: string | null; completed_at: string | null; expires_at: string } | null = null

  if (isDemoMode()) {
    const demoClient = getDemoClient(params.id)
    if (!demoClient) notFound()
    client = demoClient

    const demoProfile = getDemoProfile(params.id)
    profile = demoProfile ?? null

    const demoInv = getDemoInvitation(params.id)
    invitationData = demoInv ? {
      id: demoInv.id,
      token: demoInv.token,
      status: demoInv.status,
      sent_at: demoInv.sent_at,
      opened_at: demoInv.opened_at,
      completed_at: demoInv.completed_at,
      expires_at: demoInv.expires_at,
    } : null
  } else {
    const { createClient } = await import('@/lib/supabase/server')
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: clientData, error: clientError } = await supabase
      .from('clients')
      .select('id, advisor_id, name, email, assessment_status, created_at, updated_at')
      .eq('id', params.id)
      .single()

    if (clientError || !clientData) notFound()
    client = clientData as Client

    const { data: profileData } = await supabase
      .from('profiles')
      .select('id, client_id, profile_type, dimensions, confidence, flags, version, created_at')
      .eq('client_id', params.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    profile = profileData as Profile | null

    const { data: invData } = await supabase
      .from('invitations')
      .select('id, status, sent_at, opened_at, completed_at, expires_at')
      .eq('client_id', params.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    invitationData = invData
  }

  const profileContent = profile ? await loadProfileContent(profile.profile_type) : null
  const pc = PROFILE_COLORS[profile?.profile_type ?? 'unclassified']

  return (
    <div className="max-w-4xl">
      {/* ── Back ──────────────────────────────────────────── */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-navy/50 hover:text-teal mb-6 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          className="w-3.5 h-3.5">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        All Clients
      </Link>

      {/* ── Client Header ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 mb-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-navy tracking-tight">
              {client.name}
            </h1>
            <p className="text-sm text-navy/50 mt-1">{client.email}</p>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[client.assessment_status]}`}>
                {STATUS_LABELS[client.assessment_status]}
              </span>
              {profile && (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${pc.bg} ${pc.text}`}>
                  {PROFILE_NAMES[profile.profile_type]}
                </span>
              )}
            </div>
          </div>

          {profile && (
            <Link
              href={`/dashboard/clients/${client.id}/export`}
              className="inline-flex items-center gap-2 bg-navy text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-navy/80 transition-colors shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
                className="w-4 h-4">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export PDF
            </Link>
          )}
        </div>
      </div>

      {/* ── No profile state ──────────────────────────────── */}
      {!profile && (
        <div className="bg-white rounded-2xl border border-sand shadow-sm p-8 text-center mb-5">
          <div className="w-12 h-12 bg-sand/60 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
              className="w-6 h-6 text-navy/40">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2 className="font-display text-xl font-semibold text-navy mb-1">Assessment pending</h2>
          <p className="text-sm text-navy/50 mb-5">
            {client.name} has not yet completed their risk assessment.
          </p>
          {isDemoMode() && invitationData?.token ? (
            <Link
              href={`/assess/${invitationData.token}`}
              className="inline-flex items-center gap-2 bg-teal text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-teal-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                className="w-4 h-4">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              Take Assessment (Demo)
            </Link>
          ) : (
            <SendReminderButton clientId={client.id} />
          )}
        </div>
      )}

      {/* ── Profile content ───────────────────────────────── */}
      {profile && profileContent && (
        <>
          {/* Profile hero */}
          <div className={`rounded-2xl p-6 mb-5 ${pc.bg}`}>
            <p className="text-xs font-medium uppercase tracking-widest text-navy/40 mb-1">
              Risk Profile
            </p>
            <h2 className={`font-display text-4xl font-semibold tracking-tight mb-2 ${pc.text}`}>
              {profileContent.name}
            </h2>
            <p className="text-sm text-navy/60 italic">{profileContent.tagline}</p>
          </div>

          {/* Confidence + flags */}
          <div className="grid sm:grid-cols-2 gap-5 mb-5">
            {/* Confidence */}
            <div className="bg-white rounded-2xl border border-sand shadow-sm p-5">
              <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-3">
                Assessment Confidence
              </p>
              <div className="flex items-end gap-3 mb-2">
                <span className="font-display text-4xl font-semibold text-navy">
                  {profile.confidence}
                </span>
                <span className="text-sm text-navy/40 mb-1">/ 100</span>
              </div>
              <div className="h-2 bg-sand rounded-full overflow-hidden">
                <div
                  className="h-2 bg-teal rounded-full transition-all"
                  style={{ width: `${profile.confidence}%` }}
                />
              </div>
              <p className="text-xs text-navy/40 mt-2">
                {profile.confidence >= 80
                  ? 'High confidence — strong signal across dimensions.'
                  : profile.confidence >= 60
                  ? 'Moderate confidence — consider a follow-up conversation.'
                  : 'Lower confidence — some dimensions need clarification.'}
              </p>
            </div>

            {/* Flags */}
            <div className="bg-white rounded-2xl border border-sand shadow-sm p-5">
              <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-3">
                Behavioral Flags
              </p>
              {profile.flags.length === 0 ? (
                <p className="text-sm text-navy/40 italic">No significant flags detected.</p>
              ) : (
                <ul className="space-y-2">
                  {profile.flags.map((flag) => (
                    <li key={flag}>
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${FLAG_META[flag].color}`}>
                        {FLAG_META[flag].label}
                      </span>
                      <p className="text-xs text-navy/50 mt-1">{FLAG_META[flag].description}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Radar + Dimensions side by side */}
          <div className="grid md:grid-cols-2 gap-5 mb-5">
            {/* Radar */}
            <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 flex flex-col items-center">
              <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-4 self-start">
                Dimension Overview
              </p>
              <DimensionRadar dimensions={profile.dimensions} size={260} />
            </div>

            {/* Dimension bars */}
            <div className="bg-white rounded-2xl border border-sand shadow-sm p-6">
              <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-4">
                Dimension Scores
              </p>
              <ul className="space-y-3">
                {DIMENSION_ORDER.map((dim) => {
                  const val = Math.round(profile!.dimensions[dim])
                  return (
                    <li key={dim} className="flex items-center gap-3">
                      <span className="text-xs font-medium text-navy/70 w-36 shrink-0">
                        {DIMENSION_LABELS[dim]}
                      </span>
                      <div className="flex-1 h-1.5 bg-sand rounded-full overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${pc.bar} transition-all`}
                          style={{ width: `${val}%` }}
                        />
                      </div>
                      <span className="text-xs text-navy/40 w-6 text-right shrink-0">{val}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          {/* About narrative */}
          <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 mb-5">
            <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-3">
              About This Profile
            </p>
            <div className="space-y-3">
              {profileContent.aboutNarrative.map((para, i) => (
                <p key={i} className="text-sm text-navy/80 leading-relaxed">{para}</p>
              ))}
            </div>
          </div>

          {/* Behavioral tendencies accordion */}
          <div className="bg-white rounded-2xl border border-sand shadow-sm p-6 mb-5">
            <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-4">
              Behavioral Tendencies
            </p>
            <ul className="space-y-2">
              {profileContent.behavioralTendencies.map((bt, i) => (
                <AccordionItem key={i} title={bt.title} text={bt.text} />
              ))}
            </ul>
          </div>

          {/* Advisor guidance */}
          <div className="bg-navy rounded-2xl p-6 mb-5">
            <p className="text-xs font-medium text-white/40 uppercase tracking-wide mb-3">
              Advisor Guidance
            </p>
            <p className="text-sm text-white/85 leading-relaxed">{profileContent.advisorPanel}</p>
          </div>
        </>
      )}

      {/* ── Invitation management ─────────────────────────── */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm p-6">
        <p className="text-xs font-medium text-navy/40 uppercase tracking-wide mb-4">
          Invitation Status
        </p>
        {invitationData ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  invitationData.status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                  invitationData.status === 'opened' ? 'bg-teal/10 text-teal' :
                  invitationData.status === 'expired' ? 'bg-red-50 text-red-700' :
                  'bg-sand text-navy/60'
                }`}>
                  {invitationData.status.charAt(0).toUpperCase() + invitationData.status.slice(1)}
                </span>
              </div>
              {invitationData.sent_at && (
                <p className="text-xs text-navy/40">
                  Sent {new Date(invitationData.sent_at).toLocaleDateString('en-AU', { dateStyle: 'medium' })}
                </p>
              )}
              {invitationData.completed_at && (
                <p className="text-xs text-navy/40">
                  Completed {new Date(invitationData.completed_at).toLocaleDateString('en-AU', { dateStyle: 'medium' })}
                </p>
              )}
            </div>
            {invitationData.status !== 'completed' && (
              <div className="flex items-center gap-2">
                {isDemoMode() && invitationData.token && (
                  <Link
                    href={`/assess/${invitationData.token}`}
                    className="inline-flex items-center gap-2 bg-teal text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-teal-600 transition-colors"
                  >
                    Take Assessment
                  </Link>
                )}
                <SendReminderButton clientId={client.id} variant="secondary" />
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-navy/50">No invitation sent yet.</p>
            <SendReminderButton clientId={client.id} />
          </div>
        )}
      </div>
    </div>
  )
}
