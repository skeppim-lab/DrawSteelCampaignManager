/** Use cases of the Director application. Each function changes the campaign draft it receives. */
import { campaignSchema, createHero, newId } from '../../packages/data/index.js'
import {
  applyDamage, applyHealing, encounterDifficulty, encounterValue, gainTempStamina, minionSquads, montageOutcome, montageVictories,
  NEGOTIATION_ATTITUDES, partyStrength, recoveryValue, resolveArgument, RETAINER_RECOVERIES, retainerLevel, retainerStamina, roundMalice, staminaState, startingMalice, windedValue,
} from '../../packages/rules/index.js'

const heroFields = campaignSchema.properties.heroes.items.properties
export const LIMITS = heroFields
export { RETAINER_RECOVERIES }

export const isDead = (target, isHero) => staminaState(target, isHero) === 'dead'
export const livingHeroes = campaign => campaign.heroes.filter(hero => !isDead(hero, true))

export const retainerOf = (campaign, heroId) => campaign.retainers.find(retainer => retainer.mentorId === heroId) ?? null

/** Finds a hero, retainer or creature by id: { target, isHero }. Retainers live and die by the rules of heroes. */
export function findCombatant(campaign, id) {
  const hero = campaign.heroes.find(item => item.id === id) ?? campaign.retainers.find(item => item.id === id)
  if (hero) return { target: hero, isHero: true }
  const creature = campaign.encounter.creatures.find(item => item.id === id)
  if (!creature) throw new Error(`Unknown combatant: ${id}`)
  return { target: creature, isHero: false }
}

const clamp = (value, { minimum, maximum }) => Math.min(maximum, Math.max(minimum, value))

/** Convert form input to a value the schema accepts, or undefined when it cannot be used. */
function coerce(value, schema) {
  if (schema.type === 'integer') return Number.isFinite(value) ? clamp(Math.trunc(value), schema) : undefined
  if (schema.enum) return schema.enum.includes(value) ? value : undefined
  return String(value).slice(0, schema.maxLength)
}

// --- Party ---------------------------------------------------------------

export const addHero = (campaign, data) => {
  const hero = createHero()
  campaign.heroes.push(hero)
  for (const [key, value] of Object.entries(data)) setHeroField(campaign, hero.id, key, value)
  Object.assign(hero, { stamina: hero.staminaMax, recoveries: hero.recoveriesMax })
}
export const removeHero = (campaign, id) => {
  campaign.heroes = campaign.heroes.filter(hero => hero.id !== id)
  campaign.retainers = campaign.retainers.filter(retainer => retainer.mentorId !== id)
}

/** Each hero fights beside one retainer at most. `monster` is a retainer of the bestiary. */
export function addRetainer(campaign, monster, mentorId) {
  if (retainerOf(campaign, mentorId)) throw new Error('This hero already has a retainer.')
  const mentor = campaign.heroes.find(hero => hero.id === mentorId)
  const level = retainerLevel(monster.level, mentor.level)
  const staminaMax = retainerStamina(monster.stamina, monster.level, level)
  campaign.retainers.push({
    id: newId('retainer'), monsterId: monster.id, mentorId, name: monster.name, baseLevel: monster.level, baseStamina: monster.stamina, level,
    staminaMax, stamina: staminaMax, tempStamina: 0, recoveries: RETAINER_RECOVERIES, conditions: [],
  })
}
export const renameRetainer = (campaign, id, name) => { findCombatant(campaign, id).target.name = String(name).slice(0, 80) }
export const removeRetainer = (campaign, id) => { campaign.retainers = campaign.retainers.filter(item => item.id !== id) }

/** Stamina gained with a level is available at once; wounds stay. */
function advanceRetainer(retainer, mentorLevel) {
  const level = retainerLevel(retainer.baseLevel, mentorLevel)
  const staminaMax = retainerStamina(retainer.baseStamina, retainer.baseLevel, level)
  const stamina = clamp(retainer.stamina + staminaMax - retainer.staminaMax, { minimum: -windedValue(staminaMax), maximum: staminaMax })
  Object.assign(retainer, { level, staminaMax, stamina: isDead(retainer, true) ? -windedValue(staminaMax) : stamina })
}

export function setHeroField(campaign, id, key, value) {
  const { target: hero } = findCombatant(campaign, id)
  const nested = Object.hasOwn(hero.characteristics, key)
  const accepted = coerce(value, nested ? heroFields.characteristics.properties[key] : heroFields[key])
  if (accepted === undefined) return
  if (nested) hero.characteristics[key] = accepted
  else hero[key] = accepted
  hero.stamina = clamp(hero.stamina, { minimum: -windedValue(hero.staminaMax), maximum: hero.staminaMax })
  hero.recoveries = Math.min(hero.recoveries, hero.recoveriesMax)
  if (key === 'level' && retainerOf(campaign, id)) advanceRetainer(retainerOf(campaign, id), hero.level)
}

export function spendRecovery(campaign, id) {
  const { target: hero } = findCombatant(campaign, id)
  if (hero.recoveries < 1 || isDead(hero, true)) return
  hero.recoveries -= 1
  Object.assign(hero, applyHealing(hero, recoveryValue(hero.staminaMax)))
}

export const addAbility = (campaign, id, ability) => findCombatant(campaign, id).target.abilities.push(ability)
export const removeAbility = (campaign, id, index) => findCombatant(campaign, id).target.abilities.splice(index, 1)

/** Dead heroes do not benefit from a respite. */
export function takeRespite(campaign) {
  for (const hero of livingHeroes(campaign)) {
    Object.assign(hero, {
      stamina: hero.staminaMax, tempStamina: 0, recoveries: hero.recoveriesMax,
      xp: clamp(hero.xp + hero.victories, heroFields.xp), victories: 0, resource: 0, conditions: [],
    })
  }
  for (const retainer of campaign.retainers.filter(item => !isDead(item, true))) {
    Object.assign(retainer, { stamina: retainer.staminaMax, tempStamina: 0, recoveries: RETAINER_RECOVERIES, conditions: [] })
  }
}

const awardVictories = (campaign, count) => campaign.heroes.forEach(hero => {
  hero.victories = clamp(hero.victories + count, heroFields.victories)
})

// --- Battle --------------------------------------------------------------

/** source: { monsterId, name, level, role, organization, ev, stamina, speed, stability, freeStrike, abilities } */
export function addCreatures(campaign, source, count) {
  const groups = source.organization === 'Minion' ? minionSquads(count) : Array.from({ length: count }, () => 0)
  const { creatures } = campaign.encounter
  let number = creatures.filter(item => item.name === source.name || item.name.startsWith(`${source.name} #`)).length
  const numbered = number + groups.length > 1
  for (const squadSize of groups) {
    const staminaMax = source.stamina * (squadSize || 1)
    number += 1
    creatures.push({
      id: newId('foe'), monsterId: source.monsterId, name: numbered ? `${source.name.slice(0, 110)} #${number}` : source.name,
      level: source.level, role: source.role, organization: source.organization, ev: source.ev, speed: source.speed,
      stability: source.stability, freeStrike: source.freeStrike, staminaMax, stamina: staminaMax, tempStamina: 0, squadSize,
      conditions: [], abilities: structuredClone(source.abilities), acted: false, hidden: false,
    })
  }
}
export const removeCreature = (campaign, id) => {
  campaign.encounter.creatures = campaign.encounter.creatures.filter(creature => creature.id !== id)
}

export function encounterSummary(campaign) {
  const value = campaign.encounter.creatures.reduce((sum, creature) => sum + encounterValue(creature, creature.squadSize || 1), 0)
  const levels = campaign.retainers.map(retainer => retainer.level)
  return { value, strength: partyStrength(campaign.heroes, levels), difficulty: encounterDifficulty(campaign.heroes, value, levels) }
}

const resetTurns = campaign => [...campaign.heroes, ...campaign.encounter.creatures].forEach(item => { item.acted = false })

export function startBattle(campaign) {
  const victories = campaign.heroes.map(hero => hero.victories)
  Object.assign(campaign.encounter, {
    active: true, round: 1, malice: startingMalice(victories) + roundMalice(livingHeroes(campaign).length, 1),
  })
  campaign.heroes.forEach(hero => { hero.resource = hero.victories })
  resetTurns(campaign)
}

export function nextRound(campaign) {
  const { encounter } = campaign
  encounter.round += 1
  encounter.malice += roundMalice(livingHeroes(campaign).length, encounter.round)
  resetTurns(campaign)
}

export function endBattle(campaign, { victories, clearConditions }) {
  campaign.encounter = { active: false, round: 0, malice: 0, firstSide: '', creatures: [] }
  awardVictories(campaign, victories)
  for (const hero of campaign.heroes) {
    Object.assign(hero, { resource: 0, tempStamina: 0, acted: false })
    if (clearConditions) hero.conditions = []
  }
  for (const retainer of campaign.retainers) {
    retainer.tempStamina = 0
    if (clearConditions) retainer.conditions = []
  }
}

export function damage(campaign, id, amount) {
  const { target, isHero } = findCombatant(campaign, id)
  Object.assign(target, applyDamage(target, amount, isHero))
}
export function heal(campaign, id, amount) {
  const { target } = findCombatant(campaign, id)
  Object.assign(target, applyHealing(target, amount))
}
export function grantTempStamina(campaign, id, amount) {
  const { target } = findCombatant(campaign, id)
  target.tempStamina = clamp(gainTempStamina(target.tempStamina, amount), heroFields.tempStamina)
}
export function toggleCondition(campaign, id, condition) {
  const { target } = findCombatant(campaign, id)
  target.conditions = target.conditions.includes(condition)
    ? target.conditions.filter(item => item !== condition) : [...target.conditions, condition]
}
export function toggleActed(campaign, id) {
  const { target } = findCombatant(campaign, id)
  target.acted = !target.acted
}
export const changeMalice = (campaign, change) => { campaign.encounter.malice = Math.max(0, campaign.encounter.malice + change) }
export const changeHeroTokens = (campaign, change) => { campaign.heroTokens = Math.min(99, Math.max(0, campaign.heroTokens + change)) }

// --- Library and world ---------------------------------------------------

/** Insert or replace an item with an `id` inside one of the campaign lists. */
function upsert(list, prefix, item) {
  const index = list.findIndex(existing => existing.id === item.id)
  if (index >= 0) list[index] = item
  else list.push({ ...item, id: newId(prefix) })
}
export const saveCustomMonster = (campaign, monster) => upsert(campaign.customMonsters, 'custom', monster)
export const removeCustomMonster = (campaign, id) => { campaign.customMonsters = campaign.customMonsters.filter(item => item.id !== id) }
export const saveWorldEntry = (campaign, entry) => upsert(campaign.world, 'world', entry)
export const toggleHidden = (campaign, id) => { const { target } = findCombatant(campaign, id); target.hidden = !target.hidden }
export const toggleShared = (campaign, id) => { const entry = campaign.world.find(item => item.id === id); entry.shared = !entry.shared }
export const saveHouseRule = (campaign, rule) => upsert(campaign.houseRules, 'rule', rule)
export const removeHouseRule = (campaign, id) => { campaign.houseRules = campaign.houseRules.filter(item => item.id !== id) }
export const removeWorldEntry = (campaign, id) => { campaign.world = campaign.world.filter(item => item.id !== id) }

// --- Scenes --------------------------------------------------------------

export function changeMontage(campaign, key, change) {
  const minimum = key === 'round' ? 1 : 0
  const maximum = key === 'round' ? 3 : 99
  campaign.montage[key] = clamp(campaign.montage[key] + change, { minimum, maximum })
}
export const resetMontage = (campaign, difficulty) => { campaign.montage = { difficulty, successes: 0, failures: 0, round: 1 } }
export function finishMontage(campaign) {
  const { difficulty } = campaign.montage
  awardVictories(campaign, montageVictories(difficulty, montageOutcome(campaign.montage, campaign.heroes.length)))
  resetMontage(campaign, difficulty)
}
export function setAttitude(campaign, attitude) {
  const [interest, patience] = NEGOTIATION_ATTITUDES[attitude]
  Object.assign(campaign.negotiation, { attitude, interest, patience })
}
export const argue = (campaign, argument) => Object.assign(campaign.negotiation, resolveArgument(campaign.negotiation, argument))
