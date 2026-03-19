import type {
  Advisor,
  Client,
  Profile,
  Invitation,
  DimensionScores,
  ProfileType,
  FlagType,
  AssessmentStatus,
} from '@/lib/types'
import { DEMO_USER_ID, DEMO_ADVISOR_ID } from './index'

// ─── Advisor ──────────────────────────────────────────────────────────────────

export const demoAdvisor: Advisor = {
  id: DEMO_ADVISOR_ID,
  user_id: DEMO_USER_ID,
  firm_name: 'Meridian Wealth Partners',
  display_name: 'Alex Morgan',
  created_at: '2025-09-15T08:00:00Z',
}

// ─── Clients ──────────────────────────────────────────────────────────────────

export const demoClients: Client[] = [
  {
    id: 'client-001',
    advisor_id: DEMO_ADVISOR_ID,
    name: 'Sarah Chen',
    email: 'sarah.chen@example.com',
    assessment_status: 'completed',
    created_at: '2025-11-02T10:15:00Z',
    updated_at: '2025-11-05T14:30:00Z',
  },
  {
    id: 'client-002',
    advisor_id: DEMO_ADVISOR_ID,
    name: 'James Whitaker',
    email: 'james.w@example.com',
    assessment_status: 'completed',
    created_at: '2025-11-10T09:00:00Z',
    updated_at: '2025-11-12T16:45:00Z',
  },
  {
    id: 'client-003',
    advisor_id: DEMO_ADVISOR_ID,
    name: 'Maria Rodriguez',
    email: 'maria.r@example.com',
    assessment_status: 'completed',
    created_at: '2025-12-01T11:30:00Z',
    updated_at: '2025-12-03T10:20:00Z',
  },
  {
    id: 'client-004',
    advisor_id: DEMO_ADVISOR_ID,
    name: 'David Okonkwo',
    email: 'david.o@example.com',
    assessment_status: 'completed',
    created_at: '2026-01-08T14:00:00Z',
    updated_at: '2026-01-10T09:15:00Z',
  },
  {
    id: 'client-005',
    advisor_id: DEMO_ADVISOR_ID,
    name: 'Emily Tanaka',
    email: 'emily.t@example.com',
    assessment_status: 'invited',
    created_at: '2026-03-12T08:45:00Z',
    updated_at: '2026-03-12T08:45:00Z',
  },
  {
    id: 'client-006',
    advisor_id: DEMO_ADVISOR_ID,
    name: 'Robert Hartley',
    email: 'robert.h@example.com',
    assessment_status: 'in_progress',
    created_at: '2026-03-10T13:20:00Z',
    updated_at: '2026-03-14T11:00:00Z',
  },
  {
    id: 'client-007',
    advisor_id: DEMO_ADVISOR_ID,
    name: 'Priya Sharma',
    email: 'priya.s@example.com',
    assessment_status: 'completed',
    created_at: '2026-02-05T10:00:00Z',
    updated_at: '2026-02-07T15:30:00Z',
  },
  {
    id: 'client-008',
    advisor_id: DEMO_ADVISOR_ID,
    name: 'Michael Barnes',
    email: 'michael.b@example.com',
    assessment_status: 'completed',
    created_at: '2026-02-18T09:30:00Z',
    updated_at: '2026-02-20T12:00:00Z',
  },
]

// ─── Profiles ─────────────────────────────────────────────────────────────────

export const demoProfiles: Profile[] = [
  {
    id: 'profile-001',
    client_id: 'client-001',
    profile_type: 'steward',
    dimensions: { LA: 72, VT: 35, TH: 78, RS: 28, CO: 65, IT: 40, FE: 70, SI: 45 },
    confidence: 87,
    flags: [],
    version: 1,
    created_at: '2025-11-05T14:30:00Z',
  },
  {
    id: 'profile-002',
    client_id: 'client-002',
    profile_type: 'optimizer',
    dimensions: { LA: 30, VT: 78, TH: 82, RS: 75, CO: 55, IT: 60, FE: 80, SI: 35 },
    confidence: 91,
    flags: [],
    version: 1,
    created_at: '2025-11-12T16:45:00Z',
  },
  {
    id: 'profile-003',
    client_id: 'client-003',
    profile_type: 'worrier',
    dimensions: { LA: 82, VT: 22, TH: 45, RS: 68, CO: 50, IT: 55, FE: 35, SI: 62 },
    confidence: 74,
    flags: ['financial_trauma', 'high_alert'],
    version: 1,
    created_at: '2025-12-03T10:20:00Z',
  },
  {
    id: 'profile-004',
    client_id: 'client-004',
    profile_type: 'maverick',
    dimensions: { LA: 25, VT: 85, TH: 60, RS: 88, CO: 42, IT: 75, FE: 72, SI: 20 },
    confidence: 83,
    flags: [],
    version: 1,
    created_at: '2026-01-10T09:15:00Z',
  },
  {
    id: 'profile-007',
    client_id: 'client-007',
    profile_type: 'delegator',
    dimensions: { LA: 55, VT: 40, TH: 65, RS: 35, CO: 25, IT: 70, FE: 30, SI: 72 },
    confidence: 68,
    flags: ['limited_experience', 'low_confidence'],
    version: 1,
    created_at: '2026-02-07T15:30:00Z',
  },
  {
    id: 'profile-008',
    client_id: 'client-008',
    profile_type: 'planner',
    dimensions: { LA: 50, VT: 55, TH: 88, RS: 42, CO: 72, IT: 35, FE: 65, SI: 38 },
    confidence: 79,
    flags: [],
    version: 1,
    created_at: '2026-02-20T12:00:00Z',
  },
]

// ─── Invitations ──────────────────────────────────────────────────────────────

export const demoInvitations: Invitation[] = [
  {
    id: 'inv-001',
    client_id: 'client-001',
    advisor_id: DEMO_ADVISOR_ID,
    token: 'demo-token-001',
    status: 'completed',
    sent_at: '2025-11-02T10:20:00Z',
    opened_at: '2025-11-03T09:00:00Z',
    completed_at: '2025-11-05T14:30:00Z',
    expires_at: '2025-12-02T10:20:00Z',
    created_at: '2025-11-02T10:20:00Z',
  },
  {
    id: 'inv-002',
    client_id: 'client-002',
    advisor_id: DEMO_ADVISOR_ID,
    token: 'demo-token-002',
    status: 'completed',
    sent_at: '2025-11-10T09:05:00Z',
    opened_at: '2025-11-10T18:00:00Z',
    completed_at: '2025-11-12T16:45:00Z',
    expires_at: '2025-12-10T09:05:00Z',
    created_at: '2025-11-10T09:05:00Z',
  },
  {
    id: 'inv-003',
    client_id: 'client-003',
    advisor_id: DEMO_ADVISOR_ID,
    token: 'demo-token-003',
    status: 'completed',
    sent_at: '2025-12-01T11:35:00Z',
    opened_at: '2025-12-02T08:00:00Z',
    completed_at: '2025-12-03T10:20:00Z',
    expires_at: '2025-12-31T11:35:00Z',
    created_at: '2025-12-01T11:35:00Z',
  },
  {
    id: 'inv-004',
    client_id: 'client-004',
    advisor_id: DEMO_ADVISOR_ID,
    token: 'demo-token-004',
    status: 'completed',
    sent_at: '2026-01-08T14:05:00Z',
    opened_at: '2026-01-09T10:00:00Z',
    completed_at: '2026-01-10T09:15:00Z',
    expires_at: '2026-02-08T14:05:00Z',
    created_at: '2026-01-08T14:05:00Z',
  },
  {
    id: 'inv-005',
    client_id: 'client-005',
    advisor_id: DEMO_ADVISOR_ID,
    token: 'demo-token-005',
    status: 'sent',
    sent_at: '2026-03-12T08:50:00Z',
    opened_at: null,
    completed_at: null,
    expires_at: '2026-04-12T08:50:00Z',
    created_at: '2026-03-12T08:50:00Z',
  },
  {
    id: 'inv-006',
    client_id: 'client-006',
    advisor_id: DEMO_ADVISOR_ID,
    token: 'demo-token-006',
    status: 'opened',
    sent_at: '2026-03-10T13:25:00Z',
    opened_at: '2026-03-14T11:00:00Z',
    completed_at: null,
    expires_at: '2026-04-10T13:25:00Z',
    created_at: '2026-03-10T13:25:00Z',
  },
  {
    id: 'inv-007',
    client_id: 'client-007',
    advisor_id: DEMO_ADVISOR_ID,
    token: 'demo-token-007',
    status: 'completed',
    sent_at: '2026-02-05T10:05:00Z',
    opened_at: '2026-02-06T09:00:00Z',
    completed_at: '2026-02-07T15:30:00Z',
    expires_at: '2026-03-05T10:05:00Z',
    created_at: '2026-02-05T10:05:00Z',
  },
  {
    id: 'inv-008',
    client_id: 'client-008',
    advisor_id: DEMO_ADVISOR_ID,
    token: 'demo-token-008',
    status: 'completed',
    sent_at: '2026-02-18T09:35:00Z',
    opened_at: '2026-02-19T08:00:00Z',
    completed_at: '2026-02-20T12:00:00Z',
    expires_at: '2026-03-18T09:35:00Z',
    created_at: '2026-02-18T09:35:00Z',
  },
]

// ─── Lookup helpers ───────────────────────────────────────────────────────────

export function getDemoClient(id: string): Client | undefined {
  return demoClients.find((c) => c.id === id)
    ?? demoNewClients.find((c) => c.id === id)
}

export function getDemoProfile(clientId: string): Profile | undefined {
  return demoProfiles.find((p) => p.client_id === clientId)
    ?? demoNewProfiles.find((p) => p.client_id === clientId)
}

export function getDemoInvitation(clientId: string): Invitation | undefined {
  return [...demoInvitations, ...demoNewInvitations]
    .filter((i) => i.client_id === clientId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
}

export function getDemoInvitationByToken(token: string): Invitation | undefined {
  return demoInvitations.find((i) => i.token === token)
    ?? demoNewInvitations.find((i) => i.token === token)
}

// In-memory store for clients/profiles/invitations created during demo session.
// Use globalThis so state persists across module re-evaluations in dev mode.
const globalForDemo = globalThis as unknown as {
  _demoNewClients?: Client[]
  _demoNewInvitations?: Invitation[]
  _demoNewProfiles?: Profile[]
  _demoNextClientNum?: number
}

const demoNewClients = (globalForDemo._demoNewClients ??= [])
const demoNewInvitations = (globalForDemo._demoNewInvitations ??= [])
const demoNewProfiles = (globalForDemo._demoNewProfiles ??= [])
if (globalForDemo._demoNextClientNum === undefined) globalForDemo._demoNextClientNum = 100

function nextClientId(): number {
  return globalForDemo._demoNextClientNum!++
}

export function addDemoClient(name: string, email: string): Client {
  const num = nextClientId()
  const id = `client-demo-${num}`
  const now = new Date().toISOString()
  const client: Client = {
    id,
    advisor_id: DEMO_ADVISOR_ID,
    name,
    email,
    assessment_status: 'invited',
    created_at: now,
    updated_at: now,
  }
  demoNewClients.push(client)

  // Create an invitation too
  const inv: Invitation = {
    id: `inv-demo-${num}`,
    client_id: id,
    advisor_id: DEMO_ADVISOR_ID,
    token: `demo-token-new-${num}`,
    status: 'sent',
    sent_at: now,
    opened_at: null,
    completed_at: null,
    expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: now,
  }
  demoNewInvitations.push(inv)

  return client
}

export function addDemoProfile(profile: Profile): void {
  demoNewProfiles.push(profile)
}

export function completeDemoAssessment(
  token: string,
  profile: Omit<Profile, 'id' | 'version' | 'created_at'>
): void {
  const inv = getDemoInvitationByToken(token)
  if (!inv) return

  // Mark invitation completed
  inv.status = 'completed'
  inv.completed_at = new Date().toISOString()

  // Update client status
  const client = getDemoClient(inv.client_id)
  if (client) {
    client.assessment_status = 'completed'
    client.updated_at = new Date().toISOString()
  }

  // Save profile
  const now = new Date().toISOString()
  demoNewProfiles.push({
    ...profile,
    id: `profile-demo-${Date.now()}`,
    version: 1,
    created_at: now,
  })
}

export function getAllDemoClients(): Client[] {
  return [...demoClients, ...demoNewClients].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
}

export function getAllDemoInvitations(): Invitation[] {
  return [...demoInvitations, ...demoNewInvitations]
}
