/** JSON Schemas (draft 2020-12 subset) for every JSON document the application reads or writes. */
import {
  ABILITY_TYPES, CHARACTERISTICS, CLASSES, CONDITIONS, MONTAGE_DIFFICULTIES, MONTAGE_ROUNDS,
  NEGOTIATION_ATTITUDES, ORGANIZATIONS, RETAINER, RETAINER_RECOVERIES, ROLES,
} from '../rules/index.js'
import { CAMPAIGN_FORMAT, CAMPAIGN_SCHEMA_VERSION, CATALOG_FORMAT, CATALOG_SCHEMA_VERSION } from './versions.js'

const text = maxLength => ({ type: 'string', maxLength })
const integer = (minimum, maximum) => ({ type: 'integer', minimum, maximum })
const list = (items, maxItems) => ({ type: 'array', items, maxItems })
/** Closed object: every property is required and nothing else is accepted. */
const record = properties => ({ type: 'object', additionalProperties: false, required: Object.keys(properties), properties })

export const ID_PATTERN = '^[a-z0-9]+(-[a-z0-9]+)*$'
const id = { type: 'string', pattern: ID_PATTERN, maxLength: 80 }
const conditions = { ...list({ enum: [...CONDITIONS] }, CONDITIONS.length), uniqueItems: true }

const ability = record({ name: text(120), type: { enum: [...ABILITY_TYPES] }, cost: text(60), text: text(4000) })
const characteristics = record(Object.fromEntries(CHARACTERISTICS.map(key => [key, integer(-5, 10)])))

export const WORLD_TYPES = Object.freeze(['place', 'npc', 'faction', 'quest', 'event'])
export const WORLD_STATUSES = Object.freeze(['planned', 'active', 'resolved'])

const hero = record({
  id, name: text(80), player: text(80), className: { enum: [...CLASSES] }, ancestry: text(60), kit: text(60),
  level: integer(1, 10), characteristics,
  staminaMax: integer(1, 999), stamina: integer(-499, 999), tempStamina: integer(0, 999),
  recoveriesMax: integer(0, 99), recoveries: integer(0, 99),
  speed: integer(0, 99), stability: integer(0, 99),
  victories: integer(0, 999), xp: integer(0, 9999), resource: integer(-99, 999),
  renown: integer(-99, 999), wealth: integer(-99, 999),
  conditions, skills: text(1000), languages: text(500), abilities: list(ability, 100), notes: text(20000),
  acted: { type: 'boolean' },
})

/** Keeps the starting values, so that levels can be recalculated without the bestiary. */
const retainer = record({
  id, monsterId: id, mentorId: id, name: text(80), baseLevel: integer(1, 10), baseStamina: integer(1, 900), level: integer(1, 10),
  staminaMax: integer(1, 999), stamina: integer(-499, 999), tempStamina: integer(0, 999), recoveries: integer(0, RETAINER_RECOVERIES), conditions,
})

const monsterStats = {
  name: text(120), level: integer(0, 20), role: { enum: ['', ...ROLES] }, organization: { enum: ['', ...ORGANIZATIONS] },
  ev: integer(0, 999), speed: integer(0, 99), stability: integer(0, 99), freeStrike: integer(0, 99),
}

const creature = record({
  id, monsterId: { ...id, type: ['string', 'null'] }, ...monsterStats,
  staminaMax: integer(1, 99999), stamina: integer(0, 99999), tempStamina: integer(0, 999),
  /** 0 for ordinary creatures; the starting number of minions for a squad. */
  squadSize: integer(0, 8),
  conditions, abilities: list(ability, 100), acted: { type: 'boolean' },
  /** Kept off the player screen, for example an ambusher. */
  hidden: { type: 'boolean' },
})

export const campaignSchema = record({
  format: { const: CAMPAIGN_FORMAT },
  schemaVersion: { const: CAMPAIGN_SCHEMA_VERSION },
  name: text(120),
  /** ISO date of the last save; empty when never saved. */
  updatedAt: text(30),
  heroes: list(hero, 20),
  retainers: list(retainer, 20),
  heroTokens: integer(0, 99),
  encounter: record({
    active: { type: 'boolean' }, round: integer(0, 999), malice: integer(0, 9999),
    firstSide: { enum: ['', 'heroes', 'director'] }, creatures: list(creature, 200),
  }),
  customMonsters: list(record({ id, ...monsterStats, stamina: integer(1, 9999), abilities: list(ability, 100) }), 500),
  world: list(record({
    id, type: { enum: [...WORLD_TYPES] }, status: { enum: [...WORLD_STATUSES] }, name: text(120),
    description: text(20000), secrets: text(20000), monsterIds: { ...list(id, 50), uniqueItems: true },
    /** Name and description appear on the player screen; secrets and monsters never do. */
    shared: { type: 'boolean' },
  }), 1000),
  houseRules: list(record({ id, title: text(120), text: text(10000), active: { type: 'boolean' }, shared: { type: 'boolean' } }), 200),
  playerScreen: record({ exactStamina: { type: 'boolean' }, malice: { type: 'boolean' } }),
  montage: record({
    difficulty: { enum: [...MONTAGE_DIFFICULTIES] }, successes: integer(0, 99), failures: integer(0, 99),
    round: integer(1, MONTAGE_ROUNDS + 1),
  }),
  negotiation: record({
    name: text(120), attitude: { enum: Object.keys(NEGOTIATION_ATTITUDES) }, interest: integer(0, 5), patience: integer(0, 5),
    motivations: text(1000), pitfalls: text(1000),
  }),
  notes: text(100000),
})

const effects = list({
  type: 'object',
  additionalProperties: { type: ['string', 'number', 'boolean', 'array', 'object'] },
  properties: Object.fromEntries(
    ['name', 'roll', 'tier1', 'tier2', 'tier3', 'effect', 'cost', 'trigger'].map(key => [key, text(8000)])),
}, 40)
const source = { type: 'object', required: ['book', 'license'], properties: { book: text(200), page: text(40), license: { type: 'string', minLength: 1 } } }
const damageMap = { type: 'object', additionalProperties: { type: 'number' } }

export const monsterSchema = {
  type: 'object',
  required: ['id', 'name', 'level', 'ev', 'role', 'organization', 'keywords', 'size', 'speed', 'stamina', 'stability',
    'freeStrike', 'characteristics', 'items', 'source'],
  properties: {
    id, name: { type: 'string', minLength: 1, maxLength: 120 }, level: integer(0, 20), ev: integer(0, 999),
    role: { enum: ['', ...ROLES] }, organization: { enum: ['', ...ORGANIZATIONS, RETAINER] },
    keywords: list(text(60), 20), size: { type: 'string', minLength: 1, maxLength: 12 },
    speed: integer(0, 99), stamina: integer(1, 9999), stability: integer(0, 99), freeStrike: integer(0, 99),
    characteristics, immunities: damageMap, weaknesses: damageMap, movementTypes: list(text(40), 10),
    items: list({ type: 'object', required: ['type', 'name'], properties: { type: text(40), name: text(200), effects } }, 60),
    /** Retainers only: abilities to choose from at levels 4, 7 and 10, if above the starting one: their own or those of their role. */
    advancement: list({ type: 'object', required: ['level', 'kind', 'type', 'name', 'effects'], properties: { level: integer(1, 10), kind: { enum: ['retainer', 'role'] }, type: text(40), name: text(200), effects } }, 12),
    source,
  },
}

export const maliceSchema = {
  type: 'object',
  required: ['id', 'name', 'type', 'level', 'features', 'source'],
  properties: {
    id, name: { type: 'string', minLength: 1 }, type: { const: 'featureblock' }, level: integer(0, 20), flavor: text(4000),
    features: list({ type: 'object', required: ['name', 'effects'], properties: { name: text(200), cost: text(60), effects } }, 40),
    source,
  },
}

export const catalogManifestSchema = record({
  format: { const: CATALOG_FORMAT },
  schemaVersion: { const: CATALOG_SCHEMA_VERSION },
  dataVersion: { type: 'string', pattern: '^\\d+\\.\\d+\\.\\d+$' },
  counts: record({ monsters: integer(1, 99999), malice: integer(1, 99999) }),
  sha256: { type: 'object', additionalProperties: { type: 'string', pattern: '^[0-9a-f]{64}$' } },
})
