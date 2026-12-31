/** Montage tests and negotiations. */

const MONTAGE_LIMITS = { easy: [5, 5], moderate: [6, 4], hard: [7, 3] }
export const MONTAGE_DIFFICULTIES = Object.freeze(Object.keys(MONTAGE_LIMITS))
export const MONTAGE_ROUNDS = 2

/** Limits are printed for five heroes and move by one per hero, with a minimum of two. */
export function montageLimits(difficulty, heroCount) {
  const [success, failure] = MONTAGE_LIMITS[difficulty]
  const shift = heroCount ? heroCount - 5 : 0
  return { success: Math.max(2, success + shift), failure: Math.max(2, failure + shift) }
}

export function montageOutcome({ difficulty, successes, failures, round }, heroCount) {
  const limits = montageLimits(difficulty, heroCount)
  if (successes >= limits.success) return 'total-success'
  if (failures >= limits.failure || round > MONTAGE_ROUNDS) {
    return successes - failures >= 2 ? 'partial-success' : 'total-failure'
  }
  return 'in-progress'
}

export function montageVictories(difficulty, outcome) {
  if (outcome === 'total-success') return difficulty === 'hard' ? 2 : 1
  return outcome === 'partial-success' && difficulty !== 'easy' ? 1 : 0
}

/** Starting [interest, patience] by attitude. */
export const NEGOTIATION_ATTITUDES = Object.freeze({
  hostile: [1, 2], suspicious: [2, 2], neutral: [2, 3], open: [3, 3], friendly: [3, 4], trusting: [3, 5],
})

/** How each kind of argument changes interest and patience, by power-roll tier. */
const ARGUMENTS = {
  motivation: { 1: [0, -1], 2: [1, -1], 3: [1, 0] },
  plain: { 1: [-1, -1], 2: [0, -1], 3: [1, -1] },
}

export function resolveArgument({ interest, patience }, { kind, tier = 1, naturalHigh = false }) {
  let [interestChange, patienceChange] = kind === 'pitfall' ? [-1, -1]
    : kind === 'repeated' ? [0, -1]
      : ARGUMENTS[kind][tier]
  if (kind === 'plain' && naturalHigh) patienceChange = 0
  const clamp = value => Math.max(0, Math.min(5, value))
  return { interest: clamp(interest + interestChange), patience: clamp(patience + patienceChange) }
}

export const NEGOTIATION_OFFERS = Object.freeze(['no-and', 'no', 'no-but', 'yes-but', 'yes', 'yes-and'])

export function negotiationStatus({ interest, patience }) {
  return { offer: NEGOTIATION_OFFERS[interest], ended: interest === 0 || interest === 5 || patience === 0 }
}
