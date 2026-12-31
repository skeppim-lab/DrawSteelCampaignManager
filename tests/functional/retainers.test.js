import assert from 'node:assert/strict'
import { before, beforeEach, describe, it } from 'node:test'
import * as domain from '../../apps/director/domain.js'
import { createCampaign, upgradeCampaign } from '../../packages/data/index.js'
import { encounterDifficulty, partyStrength, RETAINER, retainerAtLevel, retainerBenefits, retainerStamina } from '../../packages/rules/index.js'
import { loadCatalog } from '../../scripts/catalog.mjs'

let retainers, guide, defector, campaign, mentor
before(async () => {
  const { monsters } = await loadCatalog()
  retainers = monsters.filter(monster => monster.organization === RETAINER)
  guide = retainers.find(monster => monster.id === 'goblin-guide')
  defector = retainers.find(monster => monster.id === 'devil-defector')
})
beforeEach(() => {
  campaign = createCampaign()
  domain.addHero(campaign, { name: 'Kaela', className: 'Fury', level: 1, staminaMax: 30 })
  domain.addHero(campaign, { name: 'Thorne', className: 'Conduit', level: 1, staminaMax: 24 })
  mentor = campaign.heroes[0]
})
const valid = () => upgradeCampaign(campaign)

describe('FR-RET retainers', () => {
  it('includes the 21 of the book, all with two choices at each later level of 4, 7 and 10', () => {
    assert.equal(retainers.length, 21)
    for (const monster of retainers) {
      assert.deepEqual(monster.advancement.map(item => `${item.level} ${item.kind}`).sort(), [4, 7, 10].filter(level => level > monster.level).flatMap(level => [`${level} retainer`, `${level} role`]).sort(), monster.name)
      const signature = monster.items.filter(item => item.ability_type === 'Signature Ability')
      assert.equal(signature.length, 1, monster.name)
      const roll = signature[0].effects.find(effect => effect.roll)
      for (const tier of ['tier1', 'tier2', 'tier3']) assert.match(roll[tier], /^\d+ .*damage/, `${monster.name} ${tier}`)
    }
  })
  it('advances as in the example of the book: a goblin guide from level 1 to 4', () => {
    const four = retainerAtLevel(guide, 4)
    assert.equal(four.stamina, 48)
    assert.equal(four.freeStrike, guide.freeStrike + 2)
    const { tier1, tier2, tier3 } = four.items[0].effects[0]
    assert.deepEqual([tier1, tier2, tier3], ['5 damage', '8 damage', '10 damage'])
    assert.deepEqual(four.advancement.map(item => item.name).sort(), ['Tackle', 'Weaving Knives'])
    assert.equal(guide.items[0].effects[0].tier1, '3 damage', 'the bestiary must not change')
  })
  it('advances as in the second example: the benefits of the starting level are already included', () => {
    assert.equal(retainerStamina(30, 2, 4), 48)
    assert.deepEqual(retainerBenefits(2, 4), { freeStrike: 2, signature: [1, 2, 2], characteristics: [] })
    assert.deepEqual(retainerBenefits(1, 10).characteristics.map(item => item.level), [2, 5, 8])
    assert.equal(retainerBenefits(1, 10).freeStrike, 6)
  })
  it('follows the level of the mentor, but never falls below its own', () => {
    domain.addRetainer(campaign, guide, mentor.id)
    domain.addRetainer(campaign, defector, campaign.heroes[1].id)
    const [first, second] = campaign.retainers
    domain.damage(campaign, first.id, 5)
    domain.setHeroField(campaign, mentor.id, 'level', 4)
    domain.setHeroField(campaign, campaign.heroes[1].id, 'level', 4)
    assert.deepEqual([first.level, first.staminaMax, first.stamina], [4, 48, 43])
    assert.deepEqual([second.level, second.staminaMax], [5, 57])
    valid()
  })
  it('does not bring the dead back when the mentor gains a level', () => {
    domain.addRetainer(campaign, guide, mentor.id)
    const [retainer] = campaign.retainers
    domain.damage(campaign, retainer.id, 500)
    domain.setHeroField(campaign, mentor.id, 'level', 5)
    assert.ok(domain.isDead(retainer, true))
    domain.takeRespite(campaign)
    assert.ok(domain.isDead(retainer, true))
    valid()
  })
  it('lives by the rules of heroes: 6 Recoveries, dying at 0, dead at minus half', () => {
    domain.addRetainer(campaign, guide, mentor.id)
    const [retainer] = campaign.retainers
    domain.damage(campaign, retainer.id, 25)
    assert.deepEqual([retainer.stamina, domain.isDead(retainer, true)], [-4, false])
    domain.spendRecovery(campaign, retainer.id)
    assert.deepEqual([retainer.stamina, retainer.recoveries], [3, 5])
    domain.takeRespite(campaign)
    assert.deepEqual([retainer.stamina, retainer.recoveries], [21, 6])
  })
  it('counts as one more hero for the difficulty, but gives no Malice', () => {
    const heroes = [{ level: 3, victories: 2 }, { level: 3, victories: 2 }]
    assert.equal(partyStrength(heroes, [3]), 40)
    assert.equal(encounterDifficulty(heroes, 35), 'standard')
    assert.equal(encounterDifficulty(heroes, 35, [3]), 'easy')
    domain.addRetainer(campaign, guide, mentor.id)
    domain.startBattle(campaign)
    assert.equal(campaign.encounter.malice, 3)
    domain.endBattle(campaign, { victories: 1, clearConditions: true })
    assert.equal(campaign.retainers.length, 1)
    valid()
  })
  it('allows one for each hero and leaves with the mentor', () => {
    domain.addRetainer(campaign, guide, mentor.id)
    assert.throws(() => domain.addRetainer(campaign, defector, mentor.id))
    const [retainer] = campaign.retainers
    assert.throws(() => upgradeCampaign({ ...campaign, retainers: [{ ...retainer, mentorId: 'hero-nobody' }] }), { code: 'invalid' })
    domain.removeHero(campaign, mentor.id)
    assert.deepEqual(campaign.retainers, [])
  })
})
