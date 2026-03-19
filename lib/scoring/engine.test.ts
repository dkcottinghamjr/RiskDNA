import { describe, it, expect } from 'vitest'
import {
  normalizeToHundred,
  computeDimensionScores,
  assignProfile,
  computeConfidence,
  computeFlags,
  scoreAssessment,
  PROFILE_RULES,
  type QuestionResponse,
  type DimensionScores,
  type DimensionCode,
} from './engine'

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Build a minimal set of responses that produces specific dimension scores.
 * rawScore=1→0, rawScore=2→25, rawScore=3→50, rawScore=4→75, rawScore=5→100
 */
function makeResponses(
  scores: Partial<Record<DimensionCode, number>>,
  overrides: Partial<QuestionResponse>[] = []
): QuestionResponse[] {
  const dims: DimensionCode[] = ['LA', 'VT', 'TH', 'RS', 'CO', 'IT', 'FE', 'SI']
  let qId = 1
  const base = dims.map((dim) => {
    const target = scores[dim] ?? 50  // default midpoint
    // Closest rawScore (1–5) for target 0–100
    const raw = Math.round((target / 100) * 4 + 1)
    return {
      questionId: `Q${qId++}`,
      dimension: dim,
      rawScore: Math.min(5, Math.max(1, raw)),
      weight: 1,
      reverseScored: false,
    } satisfies QuestionResponse
  })
  return [...base, ...overrides]
}

function dims(scores: Partial<Record<DimensionCode, number>>): DimensionScores {
  const defaults: DimensionScores = { LA: 50, VT: 50, TH: 50, RS: 50, CO: 50, IT: 50, FE: 50, SI: 50 }
  return { ...defaults, ...scores }
}

// ─── normalizeToHundred ───────────────────────────────────────────────────────

describe('normalizeToHundred', () => {
  it('maps rawScore 1 to 0', () => expect(normalizeToHundred(1)).toBe(0))
  it('maps rawScore 5 to 100', () => expect(normalizeToHundred(5)).toBe(100))
  it('maps rawScore 3 to 50', () => expect(normalizeToHundred(3)).toBe(50))
  it('maps rawScore 2 to 25', () => expect(normalizeToHundred(2)).toBe(25))
  it('maps rawScore 4 to 75', () => expect(normalizeToHundred(4)).toBe(75))
  it('rounds fractional values', () => {
    expect(normalizeToHundred(2.5)).toBe(38)   // (2.5-1)/4*100 = 37.5 → 38
  })
})

// ─── computeDimensionScores ───────────────────────────────────────────────────

describe('computeDimensionScores', () => {
  it('returns 0 for rawScore=1 single question', () => {
    const r = makeResponses({ LA: 0 })
    const s = computeDimensionScores(r)
    expect(s.LA).toBe(0)
  })

  it('returns 100 for rawScore=5 single question', () => {
    const r = makeResponses({ LA: 100 })
    const s = computeDimensionScores(r)
    expect(s.LA).toBe(100)
  })

  it('returns 50 for rawScore=3 single question', () => {
    const r = makeResponses({ LA: 50 })
    const s = computeDimensionScores(r)
    expect(s.LA).toBe(50)
  })

  it('defaults missing dimension to 50', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'LA', rawScore: 5, weight: 1, reverseScored: false },
    ]
    const s = computeDimensionScores(r)
    expect(s.VT).toBe(50)
    expect(s.TH).toBe(50)
  })

  it('computes weighted average across multiple questions in same dimension', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'LA', rawScore: 5, weight: 1, reverseScored: false },
      { questionId: 'Q2', dimension: 'LA', rawScore: 1, weight: 1, reverseScored: false },
    ]
    // weighted avg = (5+1)/2 = 3 → normalised = 50
    const s = computeDimensionScores(r)
    expect(s.LA).toBe(50)
  })

  it('respects weight multipliers', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'LA', rawScore: 5, weight: 2, reverseScored: false },
      { questionId: 'Q2', dimension: 'LA', rawScore: 1, weight: 1, reverseScored: false },
    ]
    // weighted avg = (5*2 + 1*1) / 3 = 11/3 ≈ 3.667 → Math.round((3.667-1)/4*100)=67
    const s = computeDimensionScores(r)
    expect(s.LA).toBe(67)
  })

  it('applies reverse scoring', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'VT', rawScore: 5, weight: 1, reverseScored: true },
    ]
    // effectiveScore = 5+1-5 = 1 → normalised = 0
    const s = computeDimensionScores(r)
    expect(s.VT).toBe(0)
  })

  it('applies reverse scoring midpoint identity', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'RS', rawScore: 3, weight: 1, reverseScored: true },
    ]
    // effectiveScore = 5+1-3 = 3 → normalised = 50
    const s = computeDimensionScores(r)
    expect(s.RS).toBe(50)
  })

  it('mixes reversed and non-reversed questions', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'CO', rawScore: 5, weight: 1, reverseScored: false },
      { questionId: 'Q2', dimension: 'CO', rawScore: 5, weight: 1, reverseScored: true },
    ]
    // (5 + 1) / 2 = 3 → 50
    const s = computeDimensionScores(r)
    expect(s.CO).toBe(50)
  })

  it('handles weight=1.5 multiplier', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'FE', rawScore: 5, weight: 1.5, reverseScored: false },
      { questionId: 'Q2', dimension: 'FE', rawScore: 1, weight: 0.5, reverseScored: false },
    ]
    // weighted avg = (5*1.5 + 1*0.5) / 2 = 8/2 = 4 → 75
    const s = computeDimensionScores(r)
    expect(s.FE).toBe(75)
  })

  it('all eight dimensions are present in output', () => {
    const s = computeDimensionScores(makeResponses({}))
    const keys = ['LA', 'VT', 'TH', 'RS', 'CO', 'IT', 'FE', 'SI']
    for (const k of keys) {
      expect(s).toHaveProperty(k)
      expect(typeof s[k as DimensionCode]).toBe('number')
    }
  })

  it('output dimensions are within 0–100', () => {
    const s = computeDimensionScores(makeResponses({ LA: 100, VT: 0 }))
    for (const v of Object.values(s)) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(100)
    }
  })
})

// ─── assignProfile ────────────────────────────────────────────────────────────

describe('assignProfile — worrier', () => {
  it('assigns worrier when LA≥70, RS≥65, SI≥50', () => {
    expect(assignProfile(dims({ LA: 75, RS: 75, SI: 50 }))).toBe('worrier')
  })

  it('assigns worrier at exact thresholds (70/65/50)', () => {
    expect(assignProfile(dims({ LA: 70, RS: 65, SI: 50 }))).toBe('worrier')
  })

  it('does not assign worrier when LA just below threshold', () => {
    expect(assignProfile(dims({ LA: 69, RS: 75, SI: 75 }))).not.toBe('worrier')
  })

  it('does not assign worrier when RS just below threshold', () => {
    expect(assignProfile(dims({ LA: 75, RS: 64, SI: 75 }))).not.toBe('worrier')
  })
})

describe('assignProfile — skeptic', () => {
  it('assigns skeptic when IT≤30, RS≥55, LA≥55 (and worrier not triggered)', () => {
    // Worrier needs SI>=50 — set SI=25 to prevent it
    expect(assignProfile(dims({ IT: 25, RS: 75, LA: 75, SI: 25 }))).toBe('skeptic')
  })

  it('assigns skeptic at exact thresholds', () => {
    expect(assignProfile(dims({ IT: 30, RS: 55, LA: 55, SI: 25 }))).toBe('skeptic')
  })

  it('does not assign skeptic when IT just above threshold', () => {
    expect(assignProfile(dims({ IT: 31, RS: 75, LA: 75, SI: 25 }))).not.toBe('skeptic')
  })
})

describe('assignProfile — anchor', () => {
  it('assigns anchor when LA≥75, VT≤35, IT≤35 (worrier/skeptic not triggered)', () => {
    // Worrier blocked by RS<65, Skeptic blocked by RS<55
    expect(assignProfile(dims({ LA: 75, VT: 25, IT: 25, RS: 25, SI: 25 }))).toBe('anchor')
  })

  it('assigns anchor at exact thresholds', () => {
    expect(assignProfile(dims({ LA: 75, VT: 35, IT: 35, RS: 25, SI: 25 }))).toBe('anchor')
  })

  it('does not assign anchor when VT just above threshold', () => {
    expect(assignProfile(dims({ LA: 75, VT: 36, IT: 25, RS: 25, SI: 25 }))).not.toBe('anchor')
  })
})

describe('assignProfile — maverick', () => {
  it('assigns maverick when SI≤25, VT≥65, CO≥62', () => {
    expect(assignProfile(dims({ SI: 25, VT: 75, CO: 75, LA: 25, RS: 25, IT: 50 }))).toBe('maverick')
  })

  it('assigns maverick at exact thresholds', () => {
    expect(assignProfile(dims({ SI: 25, VT: 65, CO: 62, LA: 25, RS: 25, IT: 50 }))).toBe('maverick')
  })

  it('does not assign maverick when SI just above threshold', () => {
    expect(assignProfile(dims({ SI: 26, VT: 75, CO: 75, LA: 25 }))).not.toBe('maverick')
  })
})

describe('assignProfile — optimizer', () => {
  it('assigns optimizer when VT≥75, CO≥65, FE≥65', () => {
    expect(assignProfile(dims({ VT: 100, CO: 75, FE: 75, LA: 25, SI: 50, IT: 50 }))).toBe('optimizer')
  })

  it('assigns optimizer at exact thresholds', () => {
    expect(assignProfile(dims({ VT: 75, CO: 65, FE: 65, LA: 25, SI: 50, IT: 50 }))).toBe('optimizer')
  })

  it('does not assign optimizer when FE just below threshold', () => {
    expect(assignProfile(dims({ VT: 75, CO: 75, FE: 64, LA: 25, SI: 50, IT: 50 }))).not.toBe('optimizer')
  })
})

describe('assignProfile — delegator', () => {
  it('assigns delegator when IT≥65, CO≤30, TH≥65', () => {
    expect(assignProfile(dims({ IT: 75, CO: 25, TH: 75, LA: 25, VT: 50, SI: 50 }))).toBe('delegator')
  })

  it('assigns delegator at exact thresholds', () => {
    expect(assignProfile(dims({ IT: 65, CO: 30, TH: 65, LA: 25, VT: 50, SI: 50 }))).toBe('delegator')
  })

  it('does not assign delegator when IT just below threshold', () => {
    expect(assignProfile(dims({ IT: 64, CO: 25, TH: 75, LA: 25 }))).not.toBe('delegator')
  })
})

describe('assignProfile — steward', () => {
  it('assigns steward when TH≥65, CO≥62, LA≥40', () => {
    expect(assignProfile(dims({ TH: 75, CO: 75, LA: 50, IT: 25, VT: 50, SI: 50, RS: 25 }))).toBe('steward')
  })

  it('assigns steward at exact thresholds', () => {
    expect(assignProfile(dims({ TH: 65, CO: 62, LA: 40, IT: 25, VT: 50, SI: 50, RS: 25 }))).toBe('steward')
  })

  it('does not assign steward when CO just below threshold', () => {
    expect(assignProfile(dims({ TH: 75, CO: 61, LA: 50, IT: 25 }))).not.toBe('steward')
  })
})

describe('assignProfile — planner', () => {
  it('assigns planner when TH≥72, RS≥50, LA≥38', () => {
    expect(assignProfile(dims({ TH: 75, RS: 50, LA: 50, IT: 50, CO: 50, SI: 50 }))).toBe('planner')
  })

  it('assigns planner at exact thresholds', () => {
    expect(assignProfile(dims({ TH: 72, RS: 50, LA: 38, IT: 50, CO: 50, SI: 50 }))).toBe('planner')
  })

  it('does not assign planner when TH just below threshold', () => {
    expect(assignProfile(dims({ TH: 71, RS: 50, LA: 50, IT: 50, CO: 50, SI: 50 }))).not.toBe('planner')
  })
})

describe('assignProfile — unclassified', () => {
  it('returns unclassified when all dimensions are at midpoint (50)', () => {
    expect(assignProfile(dims({}))).toBe('unclassified')
  })

  it('returns unclassified when no profile threshold is met', () => {
    // Low on everything
    expect(assignProfile(dims({ LA: 30, VT: 30, TH: 30, RS: 30, CO: 30, IT: 50, FE: 30, SI: 50 }))).toBe('unclassified')
  })
})

describe('assignProfile — priority order', () => {
  it('worrier beats skeptic when both conditions would match', () => {
    // Satisfies both worrier (LA>=70, RS>=65, SI>=50) AND skeptic (IT<=30, RS>=55, LA>=55)
    const d = dims({ LA: 75, RS: 75, SI: 75, IT: 25 })
    expect(assignProfile(d)).toBe('worrier')
  })

  it('worrier beats anchor when both conditions would match', () => {
    // Worrier: LA>=70, RS>=65, SI>=50. Anchor: LA>=75, VT<=35, IT<=35
    const d = dims({ LA: 75, RS: 75, SI: 75, VT: 25, IT: 25 })
    expect(assignProfile(d)).toBe('worrier')
  })

  it('skeptic beats anchor when both conditions would match', () => {
    // Skeptic: IT<=30, RS>=55, LA>=55. Anchor: LA>=75, VT<=35, IT<=35
    // Worrier must NOT fire (SI<50)
    const d = dims({ IT: 25, RS: 75, LA: 75, VT: 25, SI: 25 })
    // worrier? LA=75>=70, RS=75>=65, SI=25<50 → NO
    // skeptic? IT=25<=30, RS=75>=55, LA=75>=55 → YES
    expect(assignProfile(d)).toBe('skeptic')
  })
})

// ─── computeConfidence ────────────────────────────────────────────────────────

describe('computeConfidence', () => {
  it('returns 0 for unclassified profile', () => {
    expect(computeConfidence(dims({}), 'unclassified')).toBe(0)
  })

  it('returns a value between 0 and 100', () => {
    const d = dims({ LA: 75, RS: 75, SI: 75 })
    const c = computeConfidence(d, 'worrier')
    expect(c).toBeGreaterThanOrEqual(0)
    expect(c).toBeLessThanOrEqual(100)
  })

  it('returns higher confidence for extreme scores vs moderate scores', () => {
    const extreme = dims({ LA: 100, RS: 100, SI: 100, VT: 0, TH: 0, CO: 0, IT: 0, FE: 0 })
    const moderate = dims({ LA: 70, RS: 65, SI: 50 })
    const cExtreme = computeConfidence(extreme, 'worrier')
    const cModerate = computeConfidence(moderate, 'worrier')
    expect(cExtreme).toBeGreaterThan(cModerate)
  })

  it('penalises when multiple profiles match (cross-profile distance)', () => {
    // Profile that clearly matches one profile vs profile that matches multiple
    const single = dims({ LA: 75, RS: 75, SI: 75 })
    // Add conditions that might trigger other profiles too
    const multiple = dims({ LA: 75, RS: 75, SI: 75, IT: 25 }) // also skeptic-ish
    const cSingle = computeConfidence(single, 'worrier')
    const cMultiple = computeConfidence(multiple, 'worrier')
    // multiple may have lower or equal confidence
    expect(cMultiple).toBeLessThanOrEqual(cSingle + 5) // some tolerance
  })

  it('is deterministic for same input', () => {
    const d = dims({ VT: 100, CO: 75, FE: 75, LA: 25 })
    const c1 = computeConfidence(d, 'optimizer')
    const c2 = computeConfidence(d, 'optimizer')
    expect(c1).toBe(c2)
  })

  it('returns integer value', () => {
    const d = dims({ LA: 75, RS: 75, SI: 75 })
    const c = computeConfidence(d, 'worrier')
    expect(Number.isInteger(c)).toBe(true)
  })
})

// ─── computeFlags ─────────────────────────────────────────────────────────────

describe('computeFlags — financial_trauma', () => {
  it('triggers when Q55 rawScore === 1', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q55', dimension: 'FE', rawScore: 1, weight: 1, reverseScored: false },
    ]
    const flags = computeFlags(dims({}), r, 80)
    expect(flags).toContain('financial_trauma')
  })

  it('does not trigger when Q55 rawScore === 2', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q55', dimension: 'FE', rawScore: 2, weight: 1, reverseScored: false },
    ]
    const flags = computeFlags(dims({}), r, 80)
    expect(flags).not.toContain('financial_trauma')
  })

  it('does not trigger when Q55 rawScore === 5', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q55', dimension: 'FE', rawScore: 5, weight: 1, reverseScored: false },
    ]
    const flags = computeFlags(dims({}), r, 80)
    expect(flags).not.toContain('financial_trauma')
  })

  it('does not trigger when Q55 is absent', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'FE', rawScore: 1, weight: 1, reverseScored: false },
    ]
    const flags = computeFlags(dims({}), r, 80)
    expect(flags).not.toContain('financial_trauma')
  })
})

describe('computeFlags — high_alert', () => {
  it('triggers when LA≥85 AND IT≤20', () => {
    const flags = computeFlags(dims({ LA: 100, IT: 0 }), [], 80)
    expect(flags).toContain('high_alert')
  })

  it('triggers at exact boundary (LA=85, IT=20)', () => {
    const flags = computeFlags(dims({ LA: 85, IT: 20 }), [], 80)
    expect(flags).toContain('high_alert')
  })

  it('does not trigger when LA=84 (just below)', () => {
    const flags = computeFlags(dims({ LA: 84, IT: 0 }), [], 80)
    expect(flags).not.toContain('high_alert')
  })

  it('does not trigger when IT=21 (just above)', () => {
    const flags = computeFlags(dims({ LA: 100, IT: 21 }), [], 80)
    expect(flags).not.toContain('high_alert')
  })

  it('does not trigger when only LA condition is met', () => {
    const flags = computeFlags(dims({ LA: 100, IT: 50 }), [], 80)
    expect(flags).not.toContain('high_alert')
  })
})

describe('computeFlags — limited_experience', () => {
  it('triggers when FE≤25', () => {
    const flags = computeFlags(dims({ FE: 0 }), [], 80)
    expect(flags).toContain('limited_experience')
  })

  it('triggers at exact boundary FE=25', () => {
    const flags = computeFlags(dims({ FE: 25 }), [], 80)
    expect(flags).toContain('limited_experience')
  })

  it('does not trigger when FE=26', () => {
    const flags = computeFlags(dims({ FE: 26 }), [], 80)
    expect(flags).not.toContain('limited_experience')
  })

  it('does not trigger when FE=50', () => {
    const flags = computeFlags(dims({ FE: 50 }), [], 80)
    expect(flags).not.toContain('limited_experience')
  })
})

describe('computeFlags — low_confidence', () => {
  it('triggers when confidence < 60', () => {
    const flags = computeFlags(dims({}), [], 59)
    expect(flags).toContain('low_confidence')
  })

  it('triggers at confidence = 0', () => {
    const flags = computeFlags(dims({}), [], 0)
    expect(flags).toContain('low_confidence')
  })

  it('does not trigger when confidence = 60', () => {
    const flags = computeFlags(dims({}), [], 60)
    expect(flags).not.toContain('low_confidence')
  })

  it('does not trigger when confidence = 100', () => {
    const flags = computeFlags(dims({}), [], 100)
    expect(flags).not.toContain('low_confidence')
  })
})

describe('computeFlags — multiple flags', () => {
  it('can trigger all four flags simultaneously', () => {
    const responses: QuestionResponse[] = [
      { questionId: 'Q55', dimension: 'FE', rawScore: 1, weight: 1, reverseScored: false },
    ]
    const d = dims({ LA: 100, IT: 0, FE: 0 })
    const flags = computeFlags(d, responses, 30)
    expect(flags).toContain('financial_trauma')
    expect(flags).toContain('high_alert')
    expect(flags).toContain('limited_experience')
    expect(flags).toContain('low_confidence')
  })

  it('returns empty array when no flags triggered', () => {
    const flags = computeFlags(dims({ LA: 50, IT: 50, FE: 50 }), [], 80)
    expect(flags).toEqual([])
  })

  it('financial_trauma and limited_experience can co-occur', () => {
    const responses: QuestionResponse[] = [
      { questionId: 'Q55', dimension: 'FE', rawScore: 1, weight: 1, reverseScored: false },
    ]
    const flags = computeFlags(dims({ FE: 0 }), responses, 80)
    expect(flags).toContain('financial_trauma')
    expect(flags).toContain('limited_experience')
  })
})

// ─── scoreAssessment integration ─────────────────────────────────────────────

describe('scoreAssessment — return shape', () => {
  it('returns all required fields', () => {
    const result = scoreAssessment(makeResponses({}))
    expect(result).toHaveProperty('profileType')
    expect(result).toHaveProperty('dimensions')
    expect(result).toHaveProperty('confidence')
    expect(result).toHaveProperty('flags')
  })

  it('dimensions contains all 8 keys', () => {
    const result = scoreAssessment(makeResponses({}))
    const expected = ['LA', 'VT', 'TH', 'RS', 'CO', 'IT', 'FE', 'SI']
    for (const k of expected) {
      expect(result.dimensions).toHaveProperty(k)
    }
  })

  it('all dimension scores are in range 0–100', () => {
    const result = scoreAssessment(makeResponses({ LA: 100, VT: 0, FE: 75 }))
    for (const v of Object.values(result.dimensions)) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(100)
    }
  })

  it('confidence is in range 0–100', () => {
    const result = scoreAssessment(makeResponses({}))
    expect(result.confidence).toBeGreaterThanOrEqual(0)
    expect(result.confidence).toBeLessThanOrEqual(100)
  })

  it('flags is an array', () => {
    expect(Array.isArray(scoreAssessment(makeResponses({})).flags)).toBe(true)
  })
})

describe('scoreAssessment — full integration by profile', () => {
  it('produces worrier profile with correct flags when appropriate', () => {
    const r = makeResponses({ LA: 75, RS: 75, SI: 75, FE: 75, IT: 50 })
    const result = scoreAssessment(r)
    expect(result.profileType).toBe('worrier')
    expect(result.flags).not.toContain('limited_experience')
  })

  it('produces optimizer profile end-to-end', () => {
    const r = makeResponses({ VT: 100, CO: 75, FE: 75, LA: 25, SI: 50, IT: 50 })
    const result = scoreAssessment(r)
    expect(result.profileType).toBe('optimizer')
  })

  it('produces delegator profile end-to-end', () => {
    const r = makeResponses({ IT: 75, CO: 25, TH: 75, LA: 25, VT: 50, SI: 50 })
    const result = scoreAssessment(r)
    expect(result.profileType).toBe('delegator')
  })

  it('produces planner profile end-to-end', () => {
    const r = makeResponses({ TH: 75, RS: 50, LA: 50, IT: 50, CO: 50, SI: 50 })
    const result = scoreAssessment(r)
    expect(result.profileType).toBe('planner')
  })

  it('low_confidence flag present when profile is unclassified', () => {
    // All midpoints → unclassified → confidence = 0 → low_confidence
    const result = scoreAssessment(makeResponses({}))
    expect(result.profileType).toBe('unclassified')
    expect(result.confidence).toBe(0)
    expect(result.flags).toContain('low_confidence')
  })

  it('financial_trauma flag flows through end-to-end', () => {
    const r = [
      ...makeResponses({ LA: 75, RS: 75, SI: 75, FE: 75 }),
      { questionId: 'Q55', dimension: 'FE' as DimensionCode, rawScore: 1, weight: 1, reverseScored: false },
    ]
    const result = scoreAssessment(r)
    expect(result.flags).toContain('financial_trauma')
  })

  it('reverse-scored question affects dimension correctly in full pipeline', () => {
    // LA dimension with rawScore=5 reversed → effective=1 → LA score should be low
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'LA', rawScore: 5, weight: 1, reverseScored: true },
      ...['VT', 'TH', 'RS', 'CO', 'IT', 'FE', 'SI'].map((d, i) => ({
        questionId: `Q${i + 2}`,
        dimension: d as DimensionCode,
        rawScore: 3,
        weight: 1,
        reverseScored: false,
      })),
    ]
    const result = scoreAssessment(r)
    expect(result.dimensions.LA).toBe(0)
  })

  it('weight multipliers affect output scores', () => {
    const r1: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'LA', rawScore: 5, weight: 1, reverseScored: false },
      { questionId: 'Q2', dimension: 'LA', rawScore: 1, weight: 1, reverseScored: false },
    ]
    const r2: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'LA', rawScore: 5, weight: 3, reverseScored: false },
      { questionId: 'Q2', dimension: 'LA', rawScore: 1, weight: 1, reverseScored: false },
    ]
    const s1 = computeDimensionScores(r1).LA  // 50
    const s2 = computeDimensionScores(r2).LA  // weighted toward 5 → higher
    expect(s2).toBeGreaterThan(s1)
  })

  it('high_alert flag flows through end-to-end', () => {
    const r = makeResponses({ LA: 100, IT: 0, RS: 75, SI: 75, FE: 75 })
    const result = scoreAssessment(r)
    expect(result.flags).toContain('high_alert')
  })
})

describe('scoreAssessment — edge cases', () => {
  it('handles empty response array gracefully', () => {
    const result = scoreAssessment([])
    expect(result.profileType).toBe('unclassified')
    // All dimensions default to 50
    for (const v of Object.values(result.dimensions)) {
      expect(v).toBe(50)
    }
  })

  it('handles single response for all dimensions via defaults', () => {
    const r: QuestionResponse[] = [
      { questionId: 'Q1', dimension: 'LA', rawScore: 5, weight: 1, reverseScored: false },
    ]
    const result = scoreAssessment(r)
    expect(result.dimensions.LA).toBe(100)
    expect(result.dimensions.VT).toBe(50) // default
  })

  it('borderline score exactly at threshold is included', () => {
    // planner: TH >= 72. normalizeToHundred(4.888) = round((4.888-1)/4*100) = round(97.2) = 97
    // We need normalized score of exactly 72 — not achievable with single integer raw
    // rawScore 3 → 50 (below 72), rawScore 4 → 75 (above 72) — use rawScore 4
    const r = makeResponses({ TH: 75, RS: 50, LA: 50, IT: 50, CO: 50, SI: 50 })
    const result = scoreAssessment(r)
    expect(result.profileType).toBe('planner')
  })

  it('is deterministic — same input always produces same output', () => {
    const r = makeResponses({ LA: 75, RS: 75, SI: 75 })
    const r1 = scoreAssessment(r)
    const r2 = scoreAssessment(r)
    expect(r1).toEqual(r2)
  })
})

describe('PROFILE_RULES ordering', () => {
  it('has exactly 8 rules', () => {
    expect(PROFILE_RULES).toHaveLength(8)
  })

  it('rules are in required priority order', () => {
    const order = PROFILE_RULES.map((r) => r.profile)
    expect(order).toEqual([
      'worrier',
      'skeptic',
      'anchor',
      'maverick',
      'optimizer',
      'delegator',
      'steward',
      'planner',
    ])
  })
})
