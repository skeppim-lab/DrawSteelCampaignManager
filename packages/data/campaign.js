/** Campaign documents: creation, migration, validation and serialization. */
import { ABILITY_TYPES, CHARACTERISTICS, CLASSES, CONDITIONS, NEGOTIATION_ATTITUDES, ROLES, windedValue } from '../rules/index.js'
import { campaignSchema } from './schemas.js'
import { validate } from './validate.js'
import { CAMPAIGN_FORMAT, CAMPAIGN_SCHEMA_VERSION } from './versions.js'

export const MAX_CAMPAIGN_BYTES = 5 * 1024 * 1024

/** Error with a stable `code`, so user interfaces can translate it. */
export class CampaignError extends Error {
  constructor(code, message, details = []) {
    super(message)
    this.name = 'CampaignError'
    this.code = code
    this.details = details
  }
}

export const newId = prefix => `${prefix}-${globalThis.crypto.randomUUID()}`

export function createHero(overrides = {}) {
  return {
    id: newId('hero'), name: '', player: '', className: 'Fury', ancestry: '', kit: '', level: 1,
    characteristics: { might: 2, agility: 2, reason: 0, intuition: 0, presence: 0 },
    staminaMax: 21, stamina: 21, tempStamina: 0, recoveriesMax: 8, recoveries: 8, speed: 5, stability: 0,
    victories: 0, xp: 0, resource: 0, renown: 0, wealth: 1, conditions: [], skills: '', languages: '',
    abilities: [], notes: '', acted: false, ...overrides,
  }
}

const DEFAULT_PLAYER_SCREEN = { exactStamina: false, malice: false }

export function createCampaign(overrides = {}) {
  const [interest, patience] = NEGOTIATION_ATTITUDES.neutral
  return {
    format: CAMPAIGN_FORMAT, schemaVersion: CAMPAIGN_SCHEMA_VERSION, name: '', updatedAt: '', heroes: [], retainers: [], heroTokens: 0,
    encounter: { active: false, round: 0, malice: 0, firstSide: '', creatures: [] },
    customMonsters: [], world: [], houseRules: [], playerScreen: { ...DEFAULT_PLAYER_SCREEN },
    montage: { difficulty: 'moderate', successes: 0, failures: 0, round: 1 },
    negotiation: { name: '', attitude: 'neutral', interest, patience, motivations: '', pitfalls: '' },
    notes: '', ...overrides,
  }
}

const object = value => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
const array = (value, max) => (Array.isArray(value) ? value.slice(0, max) : [])
const text = (value, max) => (value === null || value === undefined ? '' : String(value).slice(0, max))
const integer = (value, min, max, fallback) => {
  const number = value === null || value === '' ? NaN : Number(value)
  return Number.isFinite(number) ? Math.min(max, Math.max(min, Math.trunc(number))) : fallback
}
const member = (value, options, fallback) => (options.includes(value) ? value : fallback)

/**
 * Version 1 is the unversioned document written by "EspacioDM" (localStorage key `dsdir`).
 * It was never validated, so every field is coerced and all identifiers are regenerated.
 */
function migrate1to2(old) {
  const abilityTypes = { Action: 'Main action', Maneuver: 'Maneuver', Triggered: 'Triggered action', Free: 'Free triggered action', Villain: 'Villain action' }
  const abilities = value => array(value, 100).map(object).map(item => ({
    name: text(item.n, 120), type: member(abilityTypes[item.t], ABILITY_TYPES, 'Main action'),
    cost: item.c === '—' ? '' : text(item.c, 60), text: text(item.x, 4000),
  }))
  const conditions = value => [...new Set(array(value, 100).filter(item => CONDITIONS.includes(item)))]
  const stats = item => ({
    level: integer(item.lvl, 0, 20, 1), role: member(item.role, ROLES, ''), organization: '',
    ev: integer(item.ev, 0, 999, 0), speed: integer(item.spd, 0, 99, 5), stability: 0, freeStrike: integer(item.fs, 0, 99, 0),
  })

  const encounter = object(old.enc)
  const scenes = object(old.ml)
  const campaign = createCampaign({
    heroes: array(old.h, 20).map(object).map(item => {
      const staminaMax = integer(item.max, 1, 999, 21)
      const recoveriesMax = integer(item.rmax, 0, 99, 8)
      return createHero({
        name: text(item.name, 80), player: text(item.player, 80), className: member(item.cls, CLASSES, 'Fury'),
        ancestry: text(item.anc, 60), kit: text(item.kit, 60), level: integer(item.lvl, 1, 10, 1),
        characteristics: Object.fromEntries(CHARACTERISTICS.map((key, index) => [key, integer(array(item.ch, 5)[index], -5, 10, 0)])),
        staminaMax, stamina: integer(item.st, -windedValue(staminaMax), staminaMax, staminaMax),
        recoveriesMax, recoveries: integer(item.rec, 0, recoveriesMax, recoveriesMax),
        speed: integer(item.spd, 0, 99, 5), stability: integer(item.stab, 0, 99, 0),
        victories: integer(item.vict, 0, 999, 0), xp: integer(item.xp, 0, 9999, 0), resource: integer(item.res, -99, 999, 0),
        renown: integer(item.ren, -99, 999, 0), wealth: integer(item.we, -99, 999, 0),
        conditions: conditions(item.conds), skills: text(item.sk, 1000), languages: text(item.lg, 500),
        abilities: abilities(item.ab), notes: text(item.notes, 20000), acted: item.acted === true,
      })
    }),
    customMonsters: array(old.lib, 500).map(object).map(item => ({
      id: newId('custom'), name: text(item.n, 120), ...stats(item), stamina: integer(item.st, 1, 9999, 1), abilities: abilities(item.ab),
    })),
    notes: text(old.notes, 100000),
  })
  const creatures = array(encounter.mons, 200).map(object).map(item => {
    const staminaMax = integer(item.max, 1, 99999, 1)
    return {
      id: newId('foe'), monsterId: null, name: text(item.name, 120), ...stats(item), staminaMax,
      stamina: integer(item.st, 0, staminaMax, staminaMax), tempStamina: 0, squadSize: 0,
      conditions: conditions(item.conds), abilities: abilities(item.ab), acted: item.acted === true,
    }
  })
  campaign.encounter = {
    active: creatures.length > 0, round: integer(encounter.round, 0, 999, 0), malice: integer(encounter.malice, 0, 9999, 0),
    firstSide: '', creatures,
  }
  campaign.montage.successes = integer(scenes.ok, 0, 99, 0)
  campaign.montage.failures = integer(scenes.ko, 0, 99, 0)
  campaign.negotiation.interest = integer(scenes.int, 0, 5, 2)
  campaign.negotiation.patience = integer(scenes.pat, 0, 5, 3)
  return campaign
}

/** Version 3 adds house rules, the player screen and the date of the last save. Nothing is shared by default. */
const migrate2to3 = old => ({
  ...old, schemaVersion: 3, updatedAt: '', houseRules: [], playerScreen: { ...DEFAULT_PLAYER_SCREEN },
  world: array(old.world, Infinity).map(entry => ({ ...object(entry), shared: false })),
  encounter: { ...object(old.encounter), creatures: array(object(old.encounter).creatures, Infinity).map(creature => ({ ...object(creature), hidden: false })) },
})

/** Version 4 adds retainers. */
const migrate3to4 = old => ({ ...old, schemaVersion: 4, retainers: [] })

/** One entry per step: MIGRATIONS[n] turns a version n document into version n + 1. */
const MIGRATIONS = { 1: migrate1to2, 2: migrate2to3, 3: migrate3to4 }

function detectVersion(document) {
  const { format, schemaVersion, h } = object(document)
  if (format === CAMPAIGN_FORMAT && Number.isInteger(schemaVersion)) return schemaVersion
  if (format === undefined && Array.isArray(h)) return 1
  throw new CampaignError('not-a-campaign', 'The document is not a Draw Steel campaign.')
}

/** Upgrade any supported version and validate the result. Never modifies the input. */
export function upgradeCampaign(document) {
  const fromVersion = detectVersion(document)
  if (fromVersion > CAMPAIGN_SCHEMA_VERSION) {
    throw new CampaignError('newer-version', `Schema version ${fromVersion} needs a newer application.`)
  }
  let campaign = document
  for (let version = fromVersion; version < CAMPAIGN_SCHEMA_VERSION; version++) {
    if (!MIGRATIONS[version]) throw new CampaignError('not-a-campaign', `Unknown schema version ${version}.`)
    campaign = MIGRATIONS[version](campaign)
  }
  const errors = validate(campaign, campaignSchema)
  const ids = [...(campaign.heroes ?? []), ...(campaign.retainers ?? []), ...(campaign.encounter?.creatures ?? []), ...(campaign.customMonsters ?? []), ...(campaign.world ?? []), ...(campaign.houseRules ?? [])].map(item => item?.id)
  if (!errors.length && new Set(ids).size !== ids.length) errors.push({ path: '$', message: 'has repeated identifiers' })
  if (!errors.length) {
    const mentors = campaign.retainers.map(retainer => retainer.mentorId)
    if (new Set(mentors).size !== mentors.length || !mentors.every(id => campaign.heroes.some(hero => hero.id === id))) {
      errors.push({ path: '$.retainers', message: 'must each have a different hero as mentor' })
    }
  }
  if (errors.length) throw new CampaignError('invalid', `Invalid campaign: ${errors[0].path} ${errors[0].message}`, errors)
  return { campaign: structuredClone(campaign), fromVersion }
}

export function parseCampaign(json) {
  if (new TextEncoder().encode(json).length > MAX_CAMPAIGN_BYTES) throw new CampaignError('too-large', 'The file is larger than 5 MB.')
  let document
  try { document = JSON.parse(json.replace(/^\uFEFF/, '')) }
  catch { throw new CampaignError('not-json', 'The file is not valid JSON.') }
  return upgradeCampaign(document)
}

export const serializeCampaign = campaign => JSON.stringify(campaign, null, 2)
