import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CAMPAIGN_SCHEMA_VERSION, createCampaign, createHero, parseCampaign, serializeCampaign, upgradeCampaign, validate } from '../../packages/data/index.js'
import { LEGACY_CAMPAIGN } from '../support/campaigns.js'

const rejects = (document, code) => assert.throws(() => upgradeCampaign(document), error => error.name === 'CampaignError' && error.code === code)

describe('FR-DAT-1 campaign documents', () => {
  it('survives a round trip without changes', () => {
    const campaign = createCampaign({ name: 'Vasloria', heroes: [createHero({ name: 'Ñandú 🐉' })] })
    const result = parseCampaign(serializeCampaign(campaign))
    assert.deepEqual(result, { campaign, fromVersion: CAMPAIGN_SCHEMA_VERSION })
  })
  it('accepts files saved with a byte order mark', () => {
    assert.equal(parseCampaign(`\uFEFF${serializeCampaign(createCampaign({ name: 'A' }))}`).campaign.name, 'A')
  })
})

describe('FR-DAT-2 migration from version 1', () => {
  const { campaign, fromVersion } = upgradeCampaign(LEGACY_CAMPAIGN)
  const [hero] = campaign.heroes
  it('keeps everything the player wrote', () => {
    assert.equal(fromVersion, 1)
    assert.deepEqual([hero.name, hero.level, hero.stamina, hero.staminaMax, hero.recoveries, hero.victories, hero.xp, hero.stability], ['Kaela', 2, 12, 30, 4, 3, 7, 2])
    assert.deepEqual(hero.characteristics, { might: 2, agility: 2, reason: -1, intuition: 0, presence: 0 })
    assert.deepEqual(hero.abilities.map(({ type, cost }) => [type, cost]), [['Main action', ''], ['Triggered action', '1 Ferocidad']])
    assert.equal(campaign.notes, 'Notas de campaña')
    assert.equal(campaign.customMonsters[0].stamina, 20)
    assert.deepEqual([campaign.encounter.round, campaign.encounter.malice, campaign.encounter.creatures[0].stamina], [2, 6, 8])
  })
  it('drops or limits values that the rules do not allow', () => {
    assert.deepEqual(hero.conditions, ['Prone'])
    assert.equal(campaign.negotiation.patience, 5)
    assert.equal(campaign.encounter.creatures[0].level, 1)
  })
  it('replaces untrusted identifiers and does not modify the original', () => {
    assert.notEqual(hero.id, 'ab12cd')
    assert.equal(LEGACY_CAMPAIGN.h[0].id, 'ab12cd')
  })
  it('upgrades a damaged version 1 document instead of losing it', () => {
    const damaged = { h: [null, 7, { max: 'x', ch: 'no', ab: {}, conds: null }], enc: [], ml: null, lib: 'x' }
    assert.equal(upgradeCampaign(damaged).campaign.heroes.length, 3)
  })
})

describe('FR-DAT-2 migration from version 2', () => {
  it('keeps the campaign and shares nothing with the players', () => {
    const { updatedAt, retainers, houseRules, playerScreen, ...version2 } = createCampaign({ schemaVersion: 2, name: 'Vasloria', world: [{ id: 'world-1', type: 'place', status: 'active', name: 'Tower', description: '', secrets: 'Trap', monsterIds: [] }] })
    const { campaign, fromVersion } = upgradeCampaign(version2)
    assert.deepEqual([fromVersion, campaign.name, campaign.world[0].secrets, campaign.world[0].shared, campaign.houseRules, campaign.playerScreen], [2, 'Vasloria', 'Trap', false, [], { exactStamina: false, malice: false }])
  })
})

describe('FR-DAT-2 migration from version 3', () => {
  it('adds an empty list of retainers', () => {
    const { retainers, ...version3 } = createCampaign({ schemaVersion: 3, name: 'Vasloria' })
    assert.deepEqual(upgradeCampaign(version3).campaign, createCampaign({ name: 'Vasloria' }))
  })
})

describe('FR-DAT-3 rejection of unsafe or unsupported files', () => {
  it('explains why each file is refused', () => {
    rejects({ ...createCampaign(), schemaVersion: CAMPAIGN_SCHEMA_VERSION + 1 }, 'newer-version')
    rejects({ ...createCampaign(), schemaVersion: 0 }, 'not-a-campaign')
    for (const other of [null, 5, [], {}, { format: 'other' }]) rejects(other, 'not-a-campaign')
    assert.throws(() => parseCampaign('{'), { code: 'not-json' })
    assert.throws(() => parseCampaign(`"${'x'.repeat(6 * 1024 * 1024)}"`), { code: 'too-large' })
  })
  it('refuses unknown fields, wrong types, hostile identifiers and repeated identifiers', () => {
    const hero = createHero()
    rejects({ ...createCampaign(), extra: 1 }, 'invalid')
    rejects(createCampaign({ heroes: [{ ...hero, level: 11 }] }), 'invalid')
    rejects(createCampaign({ heroes: [{ ...hero, stamina: '5' }] }), 'invalid')
    rejects(createCampaign({ heroes: [{ ...hero, id: '"><script>' }] }), 'invalid')
    rejects(createCampaign({ heroes: [hero, hero] }), 'invalid')
  })
  it('is not fooled by prototype keys', () => {
    const document = JSON.parse(serializeCampaign(createCampaign()).replace('{', '{"__proto__": {"polluted": true},'))
    rejects(document, 'invalid')
    assert.equal({}.polluted, undefined)
  })
})

describe('schema validator', () => {
  it('reports the path of every problem', () => {
    const schema = { type: 'object', required: ['a'], additionalProperties: false, properties: { a: { type: 'array', items: { type: 'integer', minimum: 1 } } } }
    assert.deepEqual(validate({ a: [1, 0, 'x'], b: 1 }, schema).map(error => error.path), ['$.a[1]', '$.a[2]', '$.b'])
    assert.deepEqual(validate({}, schema), [{ path: '$.a', message: 'is required' }])
  })
})
