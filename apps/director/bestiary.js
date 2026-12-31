/** Read-only access to monsters: the bundled catalogue plus creatures built by the user. */
import { ID_PATTERN, CATALOG_FORMAT, CATALOG_SCHEMA_VERSION } from '../../packages/data/index.js'
import { ORGANIZATIONS, ROLES } from '../../packages/rules/index.js'
import { MANUAL_MONSTERS_KEY } from './storage.js'

export function createBestiary(document) {
  if (document.format !== CATALOG_FORMAT || document.schemaVersion !== CATALOG_SCHEMA_VERSION) {
    throw new Error(`unsupported bestiary format ${document.format} ${document.schemaVersion}`)
  }
  const byId = new Map(document.monsters.map(monster => [monster.id, monster]))
  const malice = new Map(document.malice.map(block => [block.id, block]))
  return {
    dataVersion: document.dataVersion,
    monsters: document.monsters,
    find: id => byId.get(id) ?? null,
    /** Malice blocks usable with these monsters, without repetitions. */
    maliceFor: ids => Object.entries(document.maliceMappings)
      .filter(([, monsterIds]) => monsterIds.some(id => ids.includes(id)))
      .map(([maliceId]) => malice.get(maliceId)).filter(Boolean),
  }
}

export async function loadBestiary() {
  const response = await fetch('/data/bestiary.json')
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return createBestiary(await response.json())
}

/** "5+ Malice" -> 5; null when the cost is not paid with Malice. */
export const maliceCost = cost => Number(/^(\d+)\+?\s*Malice/i.exec(cost ?? '')?.[1] ?? 0) || null

const text = (value, max) => (typeof value === 'string' ? value.replace(/<[^>]*>/g, '').slice(0, max) : '')
const integer = (value, min, max) => Math.min(max, Math.max(min, Math.trunc(Number(value)) || 0))

/** Monsters saved by the Monster Manual in the same browser. They are untrusted input: every field is coerced. */
export function readManualMonsters(storage) {
  let saved
  try { saved = JSON.parse(storage.getItem(MANUAL_MONSTERS_KEY) ?? '{}') }
  catch (error) {
    console.warn('The monsters built in the Monster Manual could not be read.', error)
    return []
  }
  return Object.entries(saved ?? {}).filter(([id, item]) => new RegExp(ID_PATTERN).test(id) && item?.name).map(([id, item]) => ({
    id, name: text(item.name, 120), level: integer(item.level, 0, 20), ev: integer(item.ev, 0, 999),
    role: ROLES.includes(item.role) ? item.role : '', organization: ORGANIZATIONS.includes(item.organization) ? item.organization : '',
    stamina: integer(item.stamina, 1, 9999), speed: integer(item.speed, 0, 99), stability: integer(item.stability, 0, 99), freeStrike: integer(item.freeStrike, 0, 99),
    abilities: (Array.isArray(item.items) ? item.items : []).slice(0, 100).map(ability => ({
      name: text(ability?.name, 120), type: ability?.type === 'feature' ? 'Feature' : 'Main action', cost: text(ability?.cost, 60),
      text: (Array.isArray(ability?.effects) ? ability.effects : [])
        .flatMap(effect => [effect?.roll, effect?.tier1 && `≤11: ${effect.tier1}`, effect?.tier2 && `12–16: ${effect.tier2}`, effect?.tier3 && `17+: ${effect.tier3}`, effect?.effect])
        .filter(Boolean).map(line => text(line, 1000)).join('\n').slice(0, 4000)
        || text(ability?.system?.description?.value, 4000),
    })),
  }))
}

/** Common shape for the bestiary view and for addCreatures(). */
export function listMonsters({ bestiary, manual, custom }) {
  return [
    ...custom.map(monster => ({ ...monster, source: 'custom', monsterId: null, keywords: [] })),
    ...manual.map(monster => ({ ...monster, source: 'manual', monsterId: null, keywords: [] })),
    ...(bestiary?.monsters ?? []).map(monster => ({ ...monster, source: 'official', monsterId: monster.id, abilities: [] })),
  ]
}

export function searchMonsters(monsters, { query = '', level = '', role = '', organization = '', source = '' }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const inName = monster => words.every(word => monster.name.toLowerCase().includes(word))
  const found = monsters.filter(monster => {
    const haystack = `${monster.name} ${monster.keywords.join(' ')}`.toLowerCase()
    return words.every(word => haystack.includes(word)) && (level === '' || monster.level === Number(level)) &&
      (!role || monster.role === role) && (!organization || monster.organization === organization) && (!source || monster.source === source)
  })
  // A monster called "Goblin" is a better answer than one that only has the Goblin keyword.
  return words.length ? found.sort((a, b) => inName(b) - inName(a)) : found
}
