/** Malice economy, encounter building and minion squads. */

const average = values => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0)

/** Malice gained once, when combat starts: average Victories per hero (rounded down). */
export const startingMalice = victories => Math.floor(average(victories))

/** Malice gained at the start of every round, including the first. Dead heroes generate none. */
export const roundMalice = (livingHeroes, round) => livingHeroes + round

export const heroStrength = level => 4 + 2 * level

/**
 * heroes: [{ level, victories }]; retainerLevels: [level]. A retainer counts as one more hero of their
 * level, but earns no Victories, so the average of Victories is that of the heroes.
 */
export function partyStrength(heroes, retainerLevels = []) {
  if (!heroes.length) return 0
  const base = [...heroes.map(hero => hero.level), ...retainerLevels].reduce((sum, level) => sum + heroStrength(level), 0)
  const extraHeroes = Math.floor(average(heroes.map(hero => hero.victories)) / 2)
  return base + extraHeroes * heroStrength(average(heroes.map(hero => hero.level)))
}

/** Upper/lower bounds of each difficulty for a party. */
export function difficultyThresholds(heroes, retainerLevels = []) {
  const strength = partyStrength(heroes, retainerLevels)
  const oneHero = heroes.length ? heroStrength(average(heroes.map(hero => hero.level))) : 0
  return {
    easyFrom: Math.max(0, strength - oneHero),
    standardFrom: strength,
    standardTo: strength + oneHero,
    hardTo: strength + 3 * oneHero,
  }
}

export function encounterDifficulty(heroes, encounterValue, retainerLevels = []) {
  if (!heroes.length || encounterValue <= 0) return 'none'
  const limits = difficultyThresholds(heroes, retainerLevels)
  if (encounterValue < limits.easyFrom) return 'trivial'
  if (encounterValue < limits.standardFrom) return 'easy'
  if (encounterValue <= limits.standardTo) return 'standard'
  if (encounterValue <= limits.hardTo) return 'hard'
  return 'extreme'
}

/** A minion's EV is printed for four minions. */
export const encounterValue = ({ ev, organization }, count = 1) =>
  organization === 'Minion' ? (ev / 4) * count : ev * count

export const MAX_SQUAD_SIZE = 8

/** Split a number of minions into squads of up to eight. */
export function minionSquads(count) {
  const squads = []
  for (let left = count; left > 0; left -= MAX_SQUAD_SIZE) squads.push(Math.min(left, MAX_SQUAD_SIZE))
  return squads
}

/** Minions still standing given the squad's shared Stamina pool. */
export const minionsAlive = (pool, staminaEach) => Math.max(0, Math.ceil(pool / staminaEach))
