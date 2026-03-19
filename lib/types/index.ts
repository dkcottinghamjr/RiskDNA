// ─── Dimension & Profile Enums ───────────────────────────────────────────────

export type DimensionCode = 'LA' | 'VT' | 'TH' | 'RS' | 'CO' | 'IT' | 'FE' | 'SI'

export type ProfileType =
  | 'steward'
  | 'anchor'
  | 'worrier'
  | 'delegator'
  | 'optimizer'
  | 'skeptic'
  | 'maverick'
  | 'planner'
  | 'unclassified'

export type FlagType =
  | 'financial_trauma'
  | 'high_alert'
  | 'limited_experience'
  | 'low_confidence'

// ─── Scoring I/O ─────────────────────────────────────────────────────────────

export interface QuestionResponse {
  questionId: string
  dimension: DimensionCode
  rawScore: number   // 1–5
  weight: number
  reverseScored: boolean
}

export interface DimensionScores {
  LA: number  // 0–100
  VT: number
  TH: number
  RS: number
  CO: number
  IT: number
  FE: number
  SI: number
}

export interface ProfileResult {
  profileType: ProfileType
  dimensions: DimensionScores
  confidence: number  // 0–100
  flags: FlagType[]
}

// ─── Question Bank ───────────────────────────────────────────────────────────

export type QuestionFormat = 'scale' | 'choice' | 'ranking'

export interface QuestionOption {
  label: string
  score: number  // 1–5
}

export interface Question {
  id: string
  dimension: DimensionCode
  format: QuestionFormat
  text: string
  options: QuestionOption[]
  weight: number
  reverseScored: boolean
}

// ─── Profile Content ─────────────────────────────────────────────────────────

export interface BehavioralTendency {
  title: string
  text: string
}

export interface ProfileContent {
  profileType: ProfileType
  name: string         // e.g. 'The Steward'
  tagline: string
  aboutNarrative: string[]
  behavioralTendencies: BehavioralTendency[]
  advisorPanel: string
  dimensionDescriptions: Partial<Record<DimensionCode, string>>
}

// ─── Database Row Types ───────────────────────────────────────────────────────

export type InvitationStatus = 'pending' | 'sent' | 'opened' | 'completed' | 'expired'
export type AssessmentStatus = 'invited' | 'in_progress' | 'completed'

export interface Advisor {
  id: string
  user_id: string
  firm_name: string | null
  display_name: string | null
  created_at: string
}

export interface Client {
  id: string
  advisor_id: string
  name: string
  email: string
  assessment_status: AssessmentStatus
  created_at: string
  updated_at: string
}

export interface Invitation {
  id: string
  client_id: string
  advisor_id: string
  token: string
  status: InvitationStatus
  sent_at: string | null
  opened_at: string | null
  completed_at: string | null
  expires_at: string
  created_at: string
}

export interface AssessmentResponse {
  id: string
  client_id: string
  invitation_id: string
  responses: QuestionResponse[]
  raw_scores: Record<string, number>
  created_at: string
}

export interface Profile {
  id: string
  client_id: string
  profile_type: ProfileType
  dimensions: DimensionScores
  confidence: number
  flags: FlagType[]
  version: number
  created_at: string
}

export interface ProfileHistory {
  id: string
  client_id: string
  profile_id: string
  snapshot: Profile
  created_at: string
}

// ─── API Payloads ─────────────────────────────────────────────────────────────

export interface CreateClientPayload {
  name: string
  email: string
  sendInvitation?: boolean
}

export interface UpdateClientPayload {
  name?: string
  email?: string
}

export interface CreateInvitationPayload {
  clientId: string
}

export interface SubmitAssessmentPayload {
  token: string
  responses: QuestionResponse[]
}
