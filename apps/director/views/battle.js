/** Battle: rounds, Malice, Stamina, conditions and turns for both sides. */
import { CLASS_RESOURCES, minionsAlive, recoveryValue, rollD10 } from '../../../packages/rules/index.js'
import { button, formDialog, h } from '../dom.js'
import * as domain from '../domain.js'
import { retainerPanel } from './retainer.js'
import { conditionChips, disclosure, healthControls, maliceBlock, nameOf, staminaBar, statBlock, stepper } from './shared.js'

function combatantCard(context, target, isHero, ...content) {
  const { t, update } = context
  const dead = domain.isDead(target, isHero)
  return h('article', { class: `card combatant ${isHero ? 'hero' : 'foe'} ${target.acted ? 'acted' : ''} ${dead ? 'is-dead' : ''}`, 'data-card': target.id },
    h('div', { class: 'row between' },
      h('h3', {}, nameOf(context, target)),
      button(target.acted ? `✓ ${t('acted')}` : t('markActed'), () => update(campaign => domain.toggleActed(campaign, target.id)), { 'aria-pressed': String(target.acted), 'data-action': 'acted' })),
    staminaBar(context, target, isHero),
    healthControls(context, target),
    conditionChips(context, target),
    content)
}

function heroCard(context, hero) {
  const { t, update } = context
  return combatantCard(context, hero, true,
    h('div', { class: 'row' },
      stepper(context, CLASS_RESOURCES[hero.className], hero.resource, change => update(campaign => domain.setHeroField(campaign, hero.id, 'resource', hero.resource + change))),
      button(t('spendRecovery', { value: recoveryValue(hero.staminaMax) }), () => update(campaign => domain.spendRecovery(campaign, hero.id)), { disabled: hero.recoveries < 1 || domain.isDead(hero, true), 'data-action': 'recovery' }),
      h('span', { class: 'muted' }, `${t('recoveries')} ${hero.recoveries}/${hero.recoveriesMax}`)),
    retainerPanel(context, hero))
}

function foeCard(context, creature) {
  const { t, update, bestiary } = context
  const known = creature.monsterId && bestiary?.find(creature.monsterId)
  const each = creature.squadSize && creature.staminaMax / creature.squadSize
  return combatantCard(context, creature, false,
    h('p', { class: 'muted' }, [
      `${t('level')} ${creature.level}`, creature.organization, creature.role, `${t('freeStrike')} ${creature.freeStrike}`,
      each && t('minionsLeft', { alive: minionsAlive(creature.stamina, each), total: creature.squadSize }),
    ].filter(Boolean).join(' · ')),
    disclosure(context, `stat-${creature.id}`, t('statBlock'), statBlock(context, known || creature)),
    h('div', { class: 'row' },
      button(t(creature.hidden ? 'hiddenFromPlayers' : 'hideFromPlayers'), () => update(campaign => domain.toggleHidden(campaign, creature.id)), { class: 'small', 'aria-pressed': String(creature.hidden), 'data-action': 'hide' }),
      button(t('remove'), () => update(campaign => domain.removeCreature(campaign, creature.id)), { class: 'small' })))
}

async function endBattle({ t, update }) {
  const answer = await formDialog({
    title: t('endBattle'), message: t('endBattleHelp'), submit: t('endBattle'), cancel: t('cancel'),
    fields: [
      { name: 'victories', label: t('victoriesEarned'), type: 'number', min: 0, max: 10, value: 1, required: true },
      { name: 'clearConditions', label: t('clearConditions'), type: 'checkbox', value: true },
    ],
  })
  if (answer) update(campaign => domain.endBattle(campaign, answer))
}

function controlStrip(context) {
  const { t, store, update } = context
  const { encounter, heroTokens } = store.state
  const summary = domain.encounterSummary(store.state)
  return h('section', { class: 'battle-strip', 'data-card': 'battle-strip' },
    h('div', { class: 'counter' }, h('span', {}, t('round')), h('strong', { id: 'round' }, encounter.round)),
    h('div', { class: 'counter malice' }, h('span', {}, t('malice')),
      h('div', { class: 'row' },
        button('−', () => update(campaign => domain.changeMalice(campaign, -1)), { 'aria-label': t('decrease', { what: t('malice') }) }),
        h('strong', { id: 'malice' }, encounter.malice),
        button('+', () => update(campaign => domain.changeMalice(campaign, 1)), { 'aria-label': t('increase', { what: t('malice') }) }))),
    h('div', { class: 'counter' }, h('span', {}, t('difficulty')), h('strong', { id: 'difficulty', class: 'word' }, t(`difficulty_${summary.difficulty}`)),
      h('small', {}, t('difficultyValue', summary))),
    stepper(context, t('heroTokens'), heroTokens, change => update(campaign => domain.changeHeroTokens(campaign, change))),
    h('div', { class: 'row grow end' },
      encounter.firstSide && h('span', { id: 'initiative' }, t(`initiativeResult_${encounter.firstSide}`)),
      button(t('rollInitiative'), () => update(campaign => { campaign.encounter.firstSide = rollD10() >= 6 ? 'heroes' : 'director' })),
      encounter.active
        ? [button(t('nextRound'), () => update(domain.nextRound), { class: 'primary', id: 'next-round' }), button(t('endBattle'), () => endBattle(context), { id: 'end-battle' })]
        : button(t('startBattle'), () => update(domain.startBattle), { class: 'primary', id: 'start-battle', disabled: !store.state.heroes.length || !encounter.creatures.length })))
}

export function battleView(context) {
  const { t, store, bestiary, openTab } = context
  const { heroes, encounter } = store.state
  const blocks = bestiary?.maliceFor(encounter.creatures.map(creature => creature.monsterId).filter(Boolean)) ?? []
  return [
    controlStrip(context),
    !encounter.active && h('p', { class: 'muted' }, t('startHint')),
    blocks.length > 0 && h('section', { class: 'card' }, disclosure(context, 'malice-features', t('maliceFeatures'), blocks.map(block => maliceBlock(context, block)))),
    h('div', { class: 'sides' },
      h('section', { 'aria-label': t('heroes') }, h('h2', {}, t('heroes')),
        heroes.length ? heroes.map(hero => heroCard(context, hero)) : h('div', { class: 'empty' }, h('p', {}, t('emptyHeroes')), button(t('goToParty'), () => openTab('party')))),
      h('section', { 'aria-label': t('foes') }, h('h2', {}, t('foes')),
        encounter.creatures.length ? encounter.creatures.map(creature => foeCard(context, creature)) : h('div', { class: 'empty' }, h('p', {}, t('emptyFoes')), button(t('goToMonsters'), () => openTab('monsters'))))),
  ]
}
