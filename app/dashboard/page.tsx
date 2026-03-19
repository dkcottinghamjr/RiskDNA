import Link from 'next/link'
import { redirect } from 'next/navigation'
import { isDemoMode } from '@/lib/demo'
import { getAllDemoClients, demoProfiles } from '@/lib/demo/data'
import type { AssessmentStatus, ProfileType, FlagType } from '@/lib/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ClientRow {
  id: string
  name: string
  email: string
  assessment_status: AssessmentStatus
  profiles: {
    profile_type: ProfileType
    flags: FlagType[]
    confidence: number
  } | null
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<AssessmentStatus, string> = {
  invited: 'bg-sand text-navy/60',
  in_progress: 'bg-teal/10 text-teal',
  completed: 'bg-emerald-50 text-emerald-700',
}

const STATUS_LABELS: Record<AssessmentStatus, string> = {
  invited: 'Invited',
  in_progress: 'In Progress',
  completed: 'Completed',
}

const PROFILE_COLORS: Record<ProfileType, string> = {
  steward: 'bg-blue-50 text-blue-700',
  anchor: 'bg-slate-100 text-slate-700',
  worrier: 'bg-amber-50 text-amber-700',
  delegator: 'bg-purple-50 text-purple-700',
  optimizer: 'bg-teal/10 text-teal',
  skeptic: 'bg-orange-50 text-orange-700',
  maverick: 'bg-rose-50 text-rose-700',
  planner: 'bg-indigo-50 text-indigo-700',
  unclassified: 'bg-sand text-navy/50',
}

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

const FLAG_LABELS: Record<FlagType, string> = {
  financial_trauma: 'Fin. Trauma',
  high_alert: 'High Alert',
  limited_experience: 'Ltd. Experience',
  low_confidence: 'Low Confidence',
}

// ─── Data loading ─────────────────────────────────────────────────────────────

async function loadClients(searchParams: { status?: string; profile?: string }): Promise<ClientRow[]> {
  if (isDemoMode()) {
    const allClients = getAllDemoClients()
    return allClients.map((c) => {
      const profile = demoProfiles.find((p) => p.client_id === c.id)
      return {
        id: c.id,
        name: c.name,
        email: c.email,
        assessment_status: c.assessment_status,
        profiles: profile
          ? { profile_type: profile.profile_type, flags: profile.flags, confidence: profile.confidence }
          : null,
      }
    })
  }

  // Live Supabase path
  const { createClient } = await import('@/lib/supabase/server')
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: advisor } = await supabase
    .from('advisors')
    .select('id')
    .eq('user_id', user.id)
    .single()

  const advisorId = advisor?.id

  let query = supabase
    .from('clients')
    .select(`
      id,
      name,
      email,
      assessment_status,
      profiles (
        profile_type,
        flags,
        confidence
      )
    `)
    .order('created_at', { ascending: false })

  if (advisorId) {
    query = query.eq('advisor_id', advisorId)
  }

  if (searchParams.status) {
    query = query.eq('assessment_status', searchParams.status)
  }

  const { data: rawClients } = await query

  return (rawClients ?? []).map((c: Record<string, unknown>) => {
    const profilesArr = c.profiles as Array<{
      profile_type: ProfileType
      flags: FlagType[]
      confidence: number
    }> | null
    return {
      id: c.id as string,
      name: c.name as string,
      email: c.email as string,
      assessment_status: c.assessment_status as AssessmentStatus,
      profiles: Array.isArray(profilesArr) && profilesArr.length > 0 ? profilesArr[0] : null,
    }
  })
}

// ─── Component ────────────────────────────────────────────────────────────────

interface PageProps {
  searchParams: Promise<{ status?: string; profile?: string }>
}

export default async function DashboardPage({ searchParams: searchParamsPromise }: PageProps) {
  const searchParams = await searchParamsPromise
  const clients = await loadClients(searchParams)

  // Filter by status (for demo mode, applied here; for Supabase, done in query)
  let filtered = isDemoMode() && searchParams.status
    ? clients.filter((c) => c.assessment_status === searchParams.status)
    : clients

  // Filter by profile type client-side
  filtered = searchParams.profile
    ? filtered.filter((c) => c.profiles?.profile_type === searchParams.profile)
    : filtered

  const statusOptions: AssessmentStatus[] = ['invited', 'in_progress', 'completed']
  const profileOptions: ProfileType[] = [
    'steward', 'anchor', 'worrier', 'delegator', 'optimizer', 'skeptic', 'maverick', 'planner',
  ]

  return (
    <div>
      {/* ── Page Header ──────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-semibold text-navy tracking-tight">
          Your Clients
        </h1>
        <Link
          href="/dashboard/clients/new"
          className="inline-flex items-center gap-2 bg-teal text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-teal-600 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
            className="w-4 h-4">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Client
        </Link>
      </div>

      {/* ── Filters ──────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Status filter */}
        <div className="flex items-center gap-1.5 bg-white border border-sand rounded-xl px-3 py-1.5">
          <span className="text-xs text-navy/50 font-medium">Status:</span>
          <a
            href="/dashboard"
            className={`text-xs px-2 py-0.5 rounded-lg font-medium transition-colors ${
              !searchParams.status ? 'bg-navy text-white' : 'text-navy/60 hover:text-navy'
            }`}
          >
            All
          </a>
          {statusOptions.map((s) => (
            <a
              key={s}
              href={`/dashboard?status=${s}${searchParams.profile ? `&profile=${searchParams.profile}` : ''}`}
              className={`text-xs px-2 py-0.5 rounded-lg font-medium transition-colors ${
                searchParams.status === s ? 'bg-navy text-white' : 'text-navy/60 hover:text-navy'
              }`}
            >
              {STATUS_LABELS[s]}
            </a>
          ))}
        </div>

        {/* Profile type filter */}
        <div className="flex items-center gap-1.5 bg-white border border-sand rounded-xl px-3 py-1.5 flex-wrap">
          <span className="text-xs text-navy/50 font-medium">Profile:</span>
          <a
            href={`/dashboard${searchParams.status ? `?status=${searchParams.status}` : ''}`}
            className={`text-xs px-2 py-0.5 rounded-lg font-medium transition-colors ${
              !searchParams.profile ? 'bg-navy text-white' : 'text-navy/60 hover:text-navy'
            }`}
          >
            All
          </a>
          {profileOptions.map((p) => (
            <a
              key={p}
              href={`/dashboard?${searchParams.status ? `status=${searchParams.status}&` : ''}profile=${p}`}
              className={`text-xs px-2 py-0.5 rounded-lg font-medium transition-colors ${
                searchParams.profile === p ? 'bg-navy text-white' : 'text-navy/60 hover:text-navy'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </a>
          ))}
        </div>
      </div>

      {/* ── Client List ──────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <EmptyState hasFilters={!!(searchParams.status || searchParams.profile)} />
      ) : (
        <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden">
          {/* Table header – desktop */}
          <div className="hidden md:grid grid-cols-[2fr_2fr_1fr_1.5fr_1.5fr] gap-4 px-5 py-3 border-b border-sand text-xs font-medium text-navy/40 uppercase tracking-wide">
            <span>Name</span>
            <span>Email</span>
            <span>Status</span>
            <span>Profile</span>
            <span>Flags</span>
          </div>

          <ul className="divide-y divide-sand">
            {filtered.map((client) => (
              <li key={client.id}>
                <Link
                  href={`/dashboard/clients/${client.id}`}
                  className="group flex flex-col md:grid md:grid-cols-[2fr_2fr_1fr_1.5fr_1.5fr] gap-3 md:gap-4 px-5 py-4 hover:bg-sand/30 transition-colors"
                >
                  {/* Name */}
                  <span className="font-medium text-navy text-sm group-hover:text-teal transition-colors truncate">
                    {client.name}
                  </span>

                  {/* Email */}
                  <span className="text-sm text-navy/50 truncate">{client.email}</span>

                  {/* Status */}
                  <span className={`inline-flex items-center self-start px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[client.assessment_status]}`}>
                    {STATUS_LABELS[client.assessment_status]}
                  </span>

                  {/* Profile type */}
                  {client.profiles ? (
                    <span className={`inline-flex items-center self-start px-2 py-0.5 rounded-full text-xs font-medium ${PROFILE_COLORS[client.profiles.profile_type]}`}>
                      {PROFILE_NAMES[client.profiles.profile_type]}
                    </span>
                  ) : (
                    <span className="text-xs text-navy/30 self-start">—</span>
                  )}

                  {/* Flags */}
                  <div className="flex flex-wrap gap-1">
                    {client.profiles && client.profiles.flags.length > 0 ? (
                      client.profiles.flags.map((flag) => (
                        <span
                          key={flag}
                          className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100"
                        >
                          {FLAG_LABELS[flag]}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-navy/30">—</span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="bg-white rounded-2xl border border-sand shadow-sm p-12 text-center">
      <div className="w-12 h-12 bg-sand/60 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
          className="w-6 h-6 text-navy/40">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      </div>
      {hasFilters ? (
        <>
          <h3 className="font-display text-xl font-semibold text-navy mb-2">No clients match</h3>
          <p className="text-sm text-navy/50 mb-5">Try adjusting your filters.</p>
          <a href="/dashboard" className="text-sm text-teal font-medium hover:underline">
            Clear filters
          </a>
        </>
      ) : (
        <>
          <h3 className="font-display text-xl font-semibold text-navy mb-2">No clients yet</h3>
          <p className="text-sm text-navy/50 mb-5">
            Add your first client to send them a risk assessment invitation.
          </p>
          <Link
            href="/dashboard/clients/new"
            className="inline-flex items-center gap-2 bg-teal text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-teal-600 transition-colors"
          >
            Add your first client
          </Link>
        </>
      )}
    </div>
  )
}
