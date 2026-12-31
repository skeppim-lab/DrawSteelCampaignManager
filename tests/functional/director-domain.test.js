import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { createStore } from '../../apps/director/store.js'
import * as domain from '../../apps/director/domain.js'
import { maliceCost, readManualMonsters, searchMonsters } from '../../apps/director/bestiary.js'
import { createCampaign, upgradeCampaign } from '../../packages/data/index.js'

const goblin = { monsterId: 'goblin-warrior', name: 'Goblin Warrior', level: 1, role: 'Harrier', organization: 'Horde', ev: 3, stamina: 15, speed: 6, stability: 0, freeStrike: 1, abilities: [] }
const minion = { ...goblin, monsterId: 'goblin-sniper', name: 'Goblin Sniper', organization: 'Minion', stamina: 5 }

let campaign
beforeEach(() => {
  campaign = createCampaign()
  domain.addHero(campaign, { name: 'Kaela', className: 'Fury', staminaMax: 30 })
  domain.addHero(campaign, { name: 'Thorne', className: 'Conduit', staminaMax: 24 })
})
/** Whatever a use case does, the result must still be a document the application can load. */
const assertValid = () => assert.doesNotThrow(() => upgradeCampaign(campaign))

describe('FR-PTY party', () => {
  it('starts new heroes at full Stamina and Recoveries', () => assert.deepEqual([campaign.heroes[0].stamina, campaign.heroes[0].recoveries], [30, 8]))
  it('limits edited values and ignores empty or invalid input', () => {
    const [hero] = campaign.heroes
    domain.setHeroField(campaign, hero.id, 'level', 99)
    domain.setHeroField(campaign, hero.id, 'speed', NaN)
    domain.setHeroField(campaign, hero.id, 'className', 'Wizard')
    domain.setHeroField(campaign, hero.id, 'might', -50)
    domain.setHeroField(campaign, hero.id, 'staminaMax', 10)
    assert.deepEqual([hero.level, hero.speed, hero.className, hero.characteristics.might, hero.stamina], [10, 5, 'Fury', -5, 10])
    assertValid()
  })
  it('spends a Recovery to heal a third of the maximum, but not for the dead', () => {
    const [hero] = campaign.heroes
    domain.damage(campaign, hero.id, 35)
    domain.spendRecovery(campaign, hero.id)
    assert.deepEqual([hero.stamina, hero.recoveries], [5, 7])
    domain.damage(campaign, hero.id, 500)
    domain.spendRecovery(campaign, hero.id)
    assert.deepEqual([hero.stamina, hero.recoveries], [-15, 7])
  })
  it('turns Victories into XP during a respite and leaves the dead out', () => {
    const [kaela, thorne] = campaign.heroes
    Object.assign(kaela, { victories: 3, xp: 2, stamina: 1, recoveries: 0, conditions: ['Prone'] })
    Object.assign(thorne, { victories: 3, stamina: -12 })
    domain.takeRespite(campaign)
    assert.deepEqual([kaela.xp, kaela.victories, kaela.stamina, kaela.recoveries, kaela.conditions.length], [5, 0, 30, 8, 0])
    assert.deepEqual([thorne.xp, thorne.victories, thorne.stamina], [0, 3, -12])
  })
})

describe('FR-BTL battle', () => {
  it('starts with the Malice and Heroic Resources of the rules', () => {
    campaign.heroes.forEach(hero => { hero.victories = 3 })
    domain.addCreatures(campaign, goblin, 1)
    domain.startBattle(campaign)
    assert.equal(campaign.encounter.malice, 3 + 2 + 1)
    assert.deepEqual(campaign.heroes.map(hero => hero.resource), [3, 3])
  })
  it('gains no Malice from dead heroes and clears turns each round', () => {
    domain.startBattle(campaign)
    domain.toggleActed(campaign, campaign.heroes[0].id)
    domain.damage(campaign, campaign.heroes[1].id, 999)
    domain.nextRound(campaign)
    assert.deepEqual([campaign.encounter.round, campaign.encounter.malice, campaign.heroes[0].acted], [2, 3 + 1 + 2, false])
  })
  it('groups minions in squads with a shared Stamina pool and counts their value', () => {
    domain.addCreatures(campaign, minion, 12)
    const [first, second] = campaign.encounter.creatures
    assert.deepEqual([first.staminaMax, first.squadSize, second.staminaMax, second.squadSize], [40, 8, 20, 4])
    assert.equal(domain.encounterSummary(campaign).value, 9)
    assertValid()
  })
  it('gives repeated creatures distinct names across several additions', () => {
    domain.addCreatures(campaign, goblin, 1)
    domain.addCreatures(campaign, goblin, 2)
    assert.deepEqual(campaign.encounter.creatures.map(item => item.name), ['Goblin Warrior', 'Goblin Warrior #2', 'Goblin Warrior #3'])
  })
  it('ends by clearing the encounter and awarding Victories', () => {
    domain.addCreatures(campaign, goblin, 1)
    domain.startBattle(campaign)
    domain.toggleCondition(campaign, campaign.heroes[0].id, 'Dazed')
    domain.grantTempStamina(campaign, campaign.heroes[0].id, 8)
    domain.endBattle(campaign, { victories: 1, clearConditions: false })
    const [hero] = campaign.heroes
    assert.deepEqual([campaign.encounter.creatures.length, campaign.encounter.malice, hero.victories, hero.tempStamina, hero.resource, hero.conditions], [0, 0, 1, 0, 0, ['Dazed']])
    assertValid()
  })
  it('never lets Malice or tokens go below zero', () => {
    domain.changeMalice(campaign, -5)
    domain.changeHeroTokens(campaign, -5)
    assert.deepEqual([campaign.encounter.malice, campaign.heroTokens], [0, 0])
  })
})

describe('FR-WLD and FR-MON world entries and custom monsters', () => {
  it('creates, edits and removes them', () => {
    domain.saveWorldEntry(campaign, { id: '', type: 'npc', status: 'planned', name: 'Lady', description: '', secrets: 'Traitor', monsterIds: ['goblin-warrior'], shared: false })
    const [entry] = campaign.world
    domain.saveWorldEntry(campaign, { ...entry, status: 'active' })
    assert.deepEqual([campaign.world.length, campaign.world[0].status], [1, 'active'])
    const { monsterId, ...stats } = goblin
    domain.saveCustomMonster(campaign, { id: '', ...stats })
    assertValid()
    domain.removeWorldEntry(campaign, entry.id)
    domain.removeCustomMonster(campaign, campaign.customMonsters[0].id)
    assert.deepEqual([campaign.world.length, campaign.customMonsters.length], [0, 0])
  })
})

describe('FR-SCN scenes', () => {
  it('awards montage Victories once and restarts the test', () => {
    domain.resetMontage(campaign, 'hard')
    domain.changeMontage(campaign, 'successes', 4)
    domain.finishMontage(campaign)
    assert.deepEqual([campaign.heroes[0].victories, campaign.montage.successes], [2, 0])
  })
  it('sets interest and patience from the attitude', () => {
    domain.setAttitude(campaign, 'trusting')
    domain.argue(campaign, { kind: 'pitfall' })
    assert.deepEqual([campaign.negotiation.interest, campaign.negotiation.patience], [2, 4])
  })
})

describe('FR-CMP-3 undo', () => {
  it('returns to the previous state and saves it', () => {
    const saved = []
    const store = createStore({ campaign, save: state => saved.push(state.name), onSaveError: assert.fail })
    store.update(draft => { draft.name = 'A' })
    store.update(draft => { draft.name = 'B' })
    store.undo()
    assert.deepEqual([store.state.name, saved.at(-1)], ['A', 'A'])
  })
  it('keeps the change and reports it when saving fails', () => {
    const errors = []
    const store = createStore({ campaign, save: () => { throw new Error('quota') }, onSaveError: error => errors.push(error.message) })
    store.update(draft => { draft.name = 'A' })
    assert.deepEqual([store.state.name, errors], ['A', ['quota']])
  })
  it('leaves the campaign untouched when a change fails halfway', () => {
    const store = createStore({ campaign, save: assert.fail, onSaveError: assert.fail })
    assert.throws(() => store.update(draft => { draft.name = 'broken'; throw new Error('stop') }))
    assert.equal(store.state.name, '')
  })
})

describe('FR-MON-1 bestiary search', () => {
  const monsters = [{ ...goblin, name: 'Bugbear', keywords: ['Goblin'], source: 'official' }, { ...goblin, keywords: ['Goblin'], source: 'official' }]
  it('puts name matches before keyword matches and combines filters', () => {
    assert.deepEqual(searchMonsters(monsters, { query: 'goblin' }).map(monster => monster.name), ['Goblin Warrior', 'Bugbear'])
    assert.equal(searchMonsters(monsters, { query: 'goblin', level: '2' }).length, 0)
  })
  it('reads Malice costs', () => assert.deepEqual(['2 Malice', '5+ Malice', '3 Piety', '', undefined].map(maliceCost), [2, 5, null, null, null]))
  it('coerces monsters saved by the Monster Manual', () => {
    const saved = { 'custom-a': { name: 'A<b>', level: 'x', stamina: -4, role: 'Hacker', items: [{ name: 'Bite', effects: [{ tier1: '<i>2</i> damage' }] }] }, '"><img>': { name: 'B' } }
    const [monster, ...rest] = readManualMonsters({ getItem: () => JSON.stringify(saved) })
    assert.equal(rest.length, 0)
    assert.deepEqual([monster.name, monster.level, monster.stamina, monster.role, monster.abilities[0].text], ['A', 0, 1, '', '≤11: 2 damage'])
  })
})
