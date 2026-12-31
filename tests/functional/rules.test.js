import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as rules from '../../packages/rules/index.js'

const party = (count, level = 1, victories = 0) => Array.from({ length: count }, () => ({ level, victories }))

describe('FR-RUL-1 power rolls', () => {
  const roll = options => rules.resolvePowerRoll({ dice: [5, 5], ...options })
  it('reads the three tiers at their limits', () => {
    assert.deepEqual([1, 2, 6, 7].map(modifier => roll({ modifier }).tier), [1, 2, 2, 3])
  })
  it('adds or subtracts 2 for a single edge or bane', () => {
    assert.equal(roll({ edges: 1 }).total, 12)
    assert.equal(roll({ banes: 1 }).total, 8)
  })
  it('shifts one tier, without a bonus, for a double edge or bane', () => {
    assert.deepEqual([roll({ edges: 2 }).total, roll({ edges: 2 }).tier], [10, 2])
    assert.deepEqual([roll({ modifier: 4, banes: 3 }).total, roll({ modifier: 4, banes: 3 }).tier], [14, 1])
  })
  it('cancels edges against banes after limiting both to double', () => {
    assert.equal(roll({ edges: 2, banes: 2 }).net, 0)
    assert.equal(roll({ edges: 5, banes: 1 }).net, 1)
  })
  it('makes a natural 19 or 20 tier 3 whatever the penalties', () => {
    assert.equal(rules.resolvePowerRoll({ dice: [10, 9], modifier: -10, banes: 2 }).tier, 3)
  })
  it('rolls fair dice from 1 to 10', () => {
    const counts = Array(11).fill(0)
    for (let index = 0; index < 20_000; index++) counts[rules.rollD10()]++
    assert.equal(counts[0], 0)
    for (const count of counts.slice(1)) assert.ok(count > 1700 && count < 2300, `unlikely distribution: ${counts}`)
  })
})

describe('FR-RUL-2 Stamina', () => {
  const state = (stamina, isHero = true) => rules.staminaState({ stamina, staminaMax: 21 }, isHero)
  it('distinguishes healthy, winded, dying and dead heroes', () => {
    assert.deepEqual([11, 10, 1, 0, -9, -10].map(value => state(value)), ['healthy', 'winded', 'winded', 'dying', 'dying', 'dead'])
  })
  it('kills Director creatures at 0', () => assert.equal(state(0, false), 'dead'))
  it('spends temporary Stamina first', () => {
    assert.deepEqual(rules.applyDamage({ stamina: 20, staminaMax: 21, tempStamina: 10 }, 16, true), { tempStamina: 0, stamina: 14 })
  })
  it('never heals above the maximum and keeps the larger temporary Stamina', () => {
    assert.equal(rules.applyHealing({ stamina: 18, staminaMax: 21 }, 10).stamina, 21)
    assert.deepEqual([rules.gainTempStamina(5, 10), rules.gainTempStamina(10, 5)], [10, 10])
  })
  it('sets the recovery value to a third, rounded down', () => assert.equal(rules.recoveryValue(23), 7))
})

describe('FR-RUL-3 Malice', () => {
  it('matches the example of the Monsters book: five heroes with three Victories', () => {
    const first = rules.startingMalice([3, 3, 3, 3, 3]) + rules.roundMalice(5, 1)
    assert.equal(first, 9)
    assert.equal(rules.roundMalice(5, 2), 7)
    assert.equal(rules.roundMalice(5, 3), 8)
  })
})

describe('FR-RUL-4 encounter building', () => {
  it('matches the Encounter Strength table', () => {
    assert.equal(rules.partyStrength(party(5, 3)), 50)
    assert.equal(rules.partyStrength(party(8, 10)), 192)
    assert.equal(rules.partyStrength(party(5, 3, 2)), 60)
    assert.equal(rules.partyStrength(party(5, 3, 6)), 80)
  })
  it('applies inclusive upper limits for standard and hard', () => {
    const difficulty = value => rules.encounterDifficulty(party(5, 3), value)
    assert.deepEqual([39, 40, 49, 50, 60, 61, 80, 81].map(difficulty), ['trivial', 'easy', 'easy', 'standard', 'standard', 'hard', 'hard', 'extreme'])
    assert.equal(rules.encounterDifficulty([], 10), 'none')
  })
  it('prices minions in fours and splits them into squads of eight', () => {
    assert.equal(rules.encounterValue({ ev: 3, organization: 'Minion' }, 8), 6)
    assert.deepEqual(rules.minionSquads(20), [8, 8, 4])
    assert.deepEqual([40, 36, 35, 1, 0].map(pool => rules.minionsAlive(pool, 5)), [8, 8, 7, 1, 0])
  })
})

describe('FR-RUL-5 montage tests', () => {
  it('adjusts the limits to the party size, with a minimum of two', () => {
    assert.deepEqual(rules.montageLimits('hard', 4), { success: 6, failure: 2 })
    assert.deepEqual(rules.montageLimits('easy', 3), { success: 3, failure: 3 })
    assert.deepEqual(rules.montageLimits('moderate', 7), { success: 8, failure: 6 })
    assert.deepEqual(rules.montageLimits('hard', 1), { success: 3, failure: 2 })
  })
  it('decides the outcome and its Victories', () => {
    const outcome = (successes, failures, round = 1) => rules.montageOutcome({ difficulty: 'hard', successes, failures, round }, 5)
    assert.equal(outcome(7, 2), 'total-success')
    assert.equal(outcome(5, 3), 'partial-success')
    assert.equal(outcome(4, 3), 'total-failure')
    assert.equal(outcome(2, 0, 2), 'in-progress')
    assert.equal(outcome(2, 0, 3), 'partial-success')
    assert.deepEqual([['hard', 'total-success'], ['easy', 'total-success'], ['easy', 'partial-success'], ['hard', 'partial-success'], ['hard', 'total-failure']].map(args => rules.montageVictories(...args)), [2, 1, 0, 1, 0])
  })
})

describe('FR-RUL-6 negotiation', () => {
  const start = { interest: 2, patience: 3 }
  const after = argument => Object.values(rules.resolveArgument(start, argument))
  it('applies the result table for every kind of argument', () => {
    assert.deepEqual([1, 2, 3].map(tier => after({ kind: 'motivation', tier })), [[2, 2], [3, 2], [3, 3]])
    assert.deepEqual([1, 2, 3].map(tier => after({ kind: 'plain', tier })), [[1, 2], [2, 2], [3, 2]])
    assert.deepEqual(after({ kind: 'plain', tier: 3, naturalHigh: true }), [3, 3])
    assert.deepEqual(after({ kind: 'pitfall' }), [1, 2])
    assert.deepEqual(after({ kind: 'repeated' }), [2, 2])
  })
  it('ends at interest 0 or 5, or when patience runs out', () => {
    assert.deepEqual([[0, 3], [5, 3], [3, 0], [3, 1]].map(([interest, patience]) => rules.negotiationStatus({ interest, patience }).ended), [true, true, true, false])
    assert.equal(rules.negotiationStatus({ interest: 3, patience: 0 }).offer, 'yes-but')
  })
})
