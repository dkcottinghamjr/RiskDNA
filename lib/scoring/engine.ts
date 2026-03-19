// ─── Types ────────────────────────────────────────────────────────────────────

export type DimensionCode = 'LA' | 'VT' | 'TH' | 'RS' | 'CO' | 'IT' | 'FE' | 'SI'

export type ProfileType =
  | 'worrier'
  | 'skeptic'
  | 'anchor'
  | 'maverick'
  | 'optimizer'
  | 'delegator'
  | 'steward'
  | 'planner'
  | 'unclassified'

export type FlagType =
  | 'financial_trauma'
  | 'high_alert'
  | 'limited_experience'
  | 'low_confidence'

export interface QuestionResponse {
  questionId: string
  dimension: DimensionCode
  rawScore: number     // 1–5
  weight: number
  reverseScored: boolean
}

export interface DimensionScores {
  LA: number   // 0–100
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

// ─── Constants ────────────────────────────────────────────────────────────────

const DIMENSIONS: DimensionCode[] = ['LA', 'VT', 'TH', 'RS', 'CO', 'IT', 'FE', 'SI']
const MIN_RAW = 1
const MAX_RAW = 5
const CONFIDENCE_THRESHOLD = 60

// Profile threshold rules — checked in this priority order; first match wins
type ProfileRule = {
  profile: Exclude<ProfileType, 'unclassified'>
  check: (d: DimensionScores) => boolean
}

export const PROFILE_RULES: ProfileRule[] = [
  { profile: 'worrier',   check: (d) => d.LA >= 70 && d.RS >= 65 && d.SI >= 50 },
  { profile: 'skeptic',   check: (d) => d.IT <= 30 && d.RS >= 55 && d.LA >= 55 },
  { profile: 'anchor',    check: (d) => d.LA >= 75 && d.VT <= 35 && d.IT <= 35 },
  { profile: 'maverick',  check: (d) => d.SI <= 25 && d.VT >= 65 && d.CO >= 62 },
  { profile: 'optimizer', check: (d) => d.VT >= 75 && d.CO >= 65 && d.FE >= 65 },
  { profile: 'delegator', check: (d) => d.IT >= 65 && d.CO <= 30 && d.TH >= 65 },
  { profile: 'steward',   check: (d) => d.TH >= 65 && d.CO >= 62 && d.LA >= 40 },
  { profile: 'planner',   check: (d) => d.TH >= 72 && d.RS >= 50 && d.LA >= 38 },
]

// ─── Core functions (exported for testing) ───────────────────────────────────

/**
 * Normalize a weighted-average raw score (1–5) to a 0–100 integer.
 */
export function normalizeToHundred(weightedAvgRaw: number): number {
  return Math.round(((weightedAvgRaw - MIN_RAW) / (MAX_RAW - MIN_RAW)) * 100)
}

/**
 * Compute dimension scores from an array of responses.
 * Unrepresented dimensions default to 50 (midpoint).
 */
export function computeDimensionScores(responses: QuestionResponse[]): DimensionScores {
  const weightedSum: Record<DimensionCode, number> = {
    LA: 0, VT: 0, TH: 0, RS: 0, CO: 0, IT: 0, FE: 0, SI: 0,
  }
  const totalWeight: Record<DimensionCode, number> = {
    LA: 0, VT: 0, TH: 0, RS: 0, CO: 0, IT: 0, FE: 0, SI: 0,
  }

  for (const r of responses) {
    const effective = r.reverseScored
      ? MAX_RAW + MIN_RAW - r.rawScore
      : r.rawScore
    weightedSum[r.dimension] += effective * r.weight
    totalWeight[r.dimension] += r.weight
  }

  const scores: Partial<DimensionScores> = {}
  for (const dim of DIMENSIONS) {
    scores[dim] =
      totalWeight[dim] > 0
        ? normalizeToHundred(weightedSum[dim] / totalWeight[dim])
        : 50
  }
  return scores as DimensionScores
}

/**
 * Assign a profile type using first-match priority ordering.
 */
export function assignProfile(dims: DimensionScores): ProfileType {
  for (const rule of PROFILE_RULES) {
    if (rule.check(dims)) return rule.profile
  }
  return 'unclassified'
}

/**
 * Compute a 0–100 confidence score built from three components:
 *   1. Primary driver margin  — how strongly the dominant dimension leads
 *   2. Non-driver consistency — how stable the secondary dimensions are
 *   3. Cross-profile distance — penalty for triggering additional profiles
 */
export function computeConfidence(dims: DimensionScores, profile: ProfileType): number {
  if (profile === 'unclassified') return 0

  const values = DIMENSIONS.map((d) => dims[d])
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const max = Math.max(...values)

  // Component 1: primary driver margin
  const primaryMargin = Math.min(100, ((max - mean) / 50) * 100)

  // Component 2: non-driver consistency (lower variance = more consistent)
  const nonPeak = values.filter((v) => v !== max)
  const npMean = nonPeak.reduce((a, b) => a + b, 0) / nonPeak.length
  const npVariance =
    nonPeak.reduce((s, v) => s + (v - npMean) ** 2, 0) / nonPeak.length
  const consistency = Math.max(0, 100 - Math.sqrt(npVariance) * 1.5)

  // Component 3: cross-profile distance
  const profileIdx = PROFILE_RULES.findIndex((r) => r.profile === profile)
  const extraMatches = PROFILE_RULES.filter(
    (r, i) => i !== profileIdx && r.check(dims)
  ).length
  const crossDistance = Math.max(0, 100 - extraMatches * 25)

  const raw = primaryMargin * 0.4 + consistency * 0.3 + crossDistance * 0.3
  return Math.min(100, Math.max(0, Math.round(raw)))
}

/**
 * Derive behavioral flags from dimension scores, responses, and confidence.
 */
export function computeFlags(
  dims: DimensionScores,
  responses: QuestionResponse[],
  confidence: number
): FlagType[] {
  const flags: FlagType[] = []

  // financial_trauma: Q55 option A selected (rawScore === 1)
  const q55 = responses.find((r) => r.questionId === 'Q55')
  if (q55 && q55.rawScore === 1) flags.push('financial_trauma')

  // high_alert: extreme loss aversion + very low institutional trust
  if (dims.LA >= 85 && dims.IT <= 20) flags.push('high_alert')

  // limited_experience: low financial experience score
  if (dims.FE <= 25) flags.push('limited_experience')

  // low_confidence: scoring engine could not classify with certainty
  if (confidence < CONFIDENCE_THRESHOLD) flags.push('low_confidence')

  return flags
}

// ─── Main entry point ────────────────────────────────────────────────────────

export function scoreAssessment(responses: QuestionResponse[]): ProfileResult {
  const dimensions = computeDimensionScores(responses)
  const profileType = assignProfile(dimensions)
  const confidence = computeConfidence(dimensions, profileType)
  const flags = computeFlags(dimensions, responses, confidence)

  return { profileType, dimensions, confidence, flags }
}
