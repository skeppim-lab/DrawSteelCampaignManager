import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createCampaign, createHero, createPlayerView } from '../../packages/data/index.js'

const foe = { id: 'foe-1', monsterId: 'goblin-warrior', name: 'Goblin', level: 1, role: '', organization: 'Horde', ev: 3, speed: 5, stability: 0, freeStrike: 1, staminaMax: 15, stamina: 7, tempStamina: 0, squadSize: 0, conditions: ['Prone'], abilities: [], acted: false, hidden: false }
const battle = (creatures, active = true) => ({ active, round: 2, malice: 9, firstSide: 'heroes', creatures })

describe('FR-PLS player screen', () => {
  it('exposes exactly these fields: adding one must be a decision', () => {
    const view = createPlayerView(createCampaign({
      heroes: [createHero({ id: 'hero-1' })], encounter: battle([foe]),
      retainers: [{ id: 'retainer-1', monsterId: 'goblin-guide', mentorId: 'hero-1', name: 'Snik', baseLevel: 1, baseStamina: 21, level: 1, staminaMax: 21, stamina: 21, tempStamina: 0, recoveries: 6, conditions: [] }],
      world: [{ id: 'world-1', type: 'place', status: 'planned', name: 'Tower', description: 'Ruins', secrets: 'Trap', monsterIds: ['x'], shared: true }],
      houseRules: [{ id: 'rule-1', title: 'A', text: 'B', active: true, shared: true }],
    }))
    const keys = value => Object.keys(value).sort().join(' ')
    assert.equal(keys(view), 'active firstSide foes heroTokens heroes houseRules malice name round world')
    assert.equal(keys(view.heroes[0]), 'acted className conditions health level name recoveries recoveriesMax resource retainer state')
    assert.equal(keys(view.heroes[0].retainer), 'conditions health name recoveries state')
    assert.equal(keys(view.foes[0]), 'acted conditions health minions name state')
    assert.equal(keys(view.world[0]), 'description name type')
    assert.equal(keys(view.houseRules[0]), 'text title')
  })
  it('hides enemy numbers and Malice unless the Director shows them, but not that a foe is winded', () => {
    const campaign = createCampaign({ encounter: battle([foe]) })
    assert.deepEqual([createPlayerView(campaign).foes[0].health, createPlayerView(campaign).foes[0].state, createPlayerView(campaign).malice], [null, 'winded', null])
    const open = createPlayerView({ ...campaign, playerScreen: { exactStamina: true, malice: true } })
    assert.deepEqual([open.foes[0].health.stamina, open.malice], [7, 9])
  })
  it('leaves out hidden creatures, battles in preparation, and rules or places not shared', () => {
    assert.deepEqual(createPlayerView(createCampaign({ encounter: battle([{ ...foe, hidden: true }]) })).foes, [])
    const preparing = createPlayerView(createCampaign({ encounter: battle([foe], false), playerScreen: { exactStamina: true, malice: true } }))
    assert.deepEqual([preparing.foes, preparing.round, preparing.malice], [[], 0, null])
    const rule = { id: 'rule-1', title: 'A', text: 'B' }
    assert.deepEqual(createPlayerView(createCampaign({ houseRules: [{ ...rule, active: true, shared: false }, { ...rule, active: false, shared: true }] })).houseRules, [])
  })
})
