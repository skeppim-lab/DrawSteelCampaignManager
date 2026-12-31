import { describe, expect, it } from 'vitest'
// @ts-expect-error The shared package is plain JavaScript.
import { encounterDifficulty } from '../../../packages/rules/index.js'
import { getCurrentEncounterDifficulty } from '../src/utils/encounterBalance'

describe('FR-RUL-4 encounter difficulty', () => {
  it('is the same in the Director application and in the Monster Manual', () => {
    for (const size of [1, 3, 5, 6]) {
      for (const level of [1, 4, 10]) {
        for (const victories of [0, 1, 2, 5]) {
          const heroes = Array.from({ length: size }, (_, index) => ({ level: Math.min(10, level + (index % 2)), victories }))
          for (let value = 1; value <= 300; value++) {
            expect(getCurrentEncounterDifficulty({ heroes }, value).toLowerCase(), JSON.stringify({ heroes, value })).toBe(encounterDifficulty(heroes, value))
          }
        }
      }
    }
  })
})
