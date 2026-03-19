import type { Question, DimensionCode } from '@/lib/types'
import { questionBank } from './bank'

const MIN_PER_DIMENSION: Record<DimensionCode, number> = {
  LA: 5,
  VT: 4,
  TH: 4,
  RS: 4,
  CO: 4,
  IT: 4,
  FE: 4,
  SI: 4,
}

const TOTAL_QUESTIONS = 42

/** Fisher-Yates in-place shuffle. Returns the array for convenience. */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * Select a random 42-question subset from the full bank,
 * guaranteeing minimum per-dimension coverage.
 * Returns questions in randomised order.
 */
export function selectQuestions(): Question[] {
  // Group questions by dimension
  const byDimension = new Map<DimensionCode, Question[]>()
  for (const question of questionBank) {
    const existing = byDimension.get(question.dimension) ?? []
    existing.push(question)
    byDimension.set(question.dimension, existing)
  }

  // Phase 1: satisfy minimums — for each dimension, shuffle and take the minimum required
  const selected: Question[] = []
  const selectedIds = new Set<string>()
  const remainingPool: Question[] = []

  for (const [dimension, questions] of byDimension) {
    const min = MIN_PER_DIMENSION[dimension]
    const shuffled = shuffle([...questions])

    for (let i = 0; i < shuffled.length; i++) {
      if (i < min) {
        selected.push(shuffled[i])
        selectedIds.add(shuffled[i].id)
      } else {
        remainingPool.push(shuffled[i])
      }
    }
  }

  // Phase 2: fill remaining slots from the leftover pool
  const slotsRemaining = TOTAL_QUESTIONS - selected.length

  if (slotsRemaining < 0) {
    // Minimums already exceed target — return shuffled selection trimmed to target
    return shuffle(selected).slice(0, TOTAL_QUESTIONS)
  }

  if (slotsRemaining > 0) {
    shuffle(remainingPool)
    let added = 0
    for (const question of remainingPool) {
      if (added >= slotsRemaining) break
      if (!selectedIds.has(question.id)) {
        selected.push(question)
        selectedIds.add(question.id)
        added++
      }
    }
  }

  // Phase 3: shuffle the final set before returning
  return shuffle(selected)
}
