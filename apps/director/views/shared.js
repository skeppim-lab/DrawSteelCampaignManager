/** Pieces reused by several views. */
import { CONDITIONS, staminaState } from '../../../packages/rules/index.js'
import { maliceCost } from '../bestiary.js'
import { button, h, richText } from '../dom.js'
import * as domain from '../domain.js'

/** <details> whose open state survives rendering. */
export function disclosure({ ui }, id, summary, content) {
  return h('details', {
    open: ui.open.has(id),
    ontoggle: event => { if (event.target.open) ui.open.add(id); else ui.open.delete(id) },
  }, h('summary', {}, summary), content)
}

export const nameOf = ({ t }, item) => item.name || t('unnamed')

export function staminaBar({ t }, target, isHero) {
  const state = staminaState(target, isHero)
  const percent = Math.max(0, Math.min(100, (target.stamina / target.staminaMax) * 100))
  return h('div', { class: `stamina ${state}` },
    h('div', { class: 'row between' },
      h('span', {}, `${t('stamina')} `, h('strong', { class: 'figure' }, `${target.stamina}/${target.staminaMax}`), target.tempStamina > 0 && ` +${target.tempStamina} ${t('temp')}`),
      h('span', { class: 'state' }, t(state))),
    h('div', { class: 'bar' }, h('i', { style: `width:${percent}%` })))
}

/** Amount and buttons for damage, healing and temporary Stamina. */
export function healthControls(context, target) {
  const { t, ui, update } = context
  const amount = () => ui.amounts[target.id] ?? 5
  const act = operation => () => update(campaign => operation(campaign, target.id, amount()))
  return h('div', { class: 'row' },
    h('input', {
      type: 'number', min: 1, max: 999, value: amount(), class: 'amount', 'aria-label': t('amountFor', { name: nameOf(context, target) }),
      oninput: event => { ui.amounts[target.id] = Math.min(999, Math.max(0, Math.trunc(event.target.valueAsNumber) || 0)) },
    }),
    button(t('damage'), act(domain.damage), { class: 'danger', 'data-action': 'damage' }),
    button(t('heal'), act(domain.heal), { 'data-action': 'heal' }),
    button(t('temp'), act(domain.grantTempStamina), { 'data-action': 'temp' }))
}

export const conditionChips = ({ update }, target) => h('div', { class: 'chips' }, CONDITIONS.map(condition =>
  button(condition, () => update(campaign => domain.toggleCondition(campaign, target.id, condition)),
    { class: 'chip', 'aria-pressed': String(target.conditions.includes(condition)) })))

export const stepper = ({ t }, label, value, onchange) => h('div', { class: 'stepper' },
  h('span', {}, label),
  button('−', () => onchange(-1), { 'aria-label': t('decrease', { what: label }) }),
  h('strong', { class: 'figure' }, value),
  button('+', () => onchange(1), { 'aria-label': t('increase', { what: label }) }))

/** Button that pays a Malice cost during a battle. */
export function spendMalice({ t, store, update }, cost) {
  const amount = maliceCost(cost)
  const { active, malice } = store.state.encounter
  return amount && active && button(t('spend', { cost: amount }), () => update(campaign => domain.changeMalice(campaign, -amount)), { disabled: malice < amount, class: 'small' })
}

function effectLines(effect) {
  const line = (label, value) => value && h('p', {}, label && h('strong', {}, `${label} `), richText(value))
  return [
    line(effect.name && `${effect.name}:`, effect.effect ?? (effect.name ? ' ' : '')), line('', effect.roll),
    line('≤11', effect.tier1), line('12–16', effect.tier2), line('17+', effect.tier3),
  ]
}

const catalogueItem = (context, item) => h('section', { class: 'ability' },
  h('div', { class: 'row between' }, h('h4', {}, item.name), spendMalice(context, item.cost)),
  h('p', { class: 'muted' }, [item.ability_type, item.usage, item.distance, item.target, item.cost].filter(Boolean).join(' · ')),
  item.keywords?.length > 0 && h('p', { class: 'muted' }, item.keywords.join(', ')),
  item.trigger && h('p', {}, h('strong', {}, 'Trigger: '), richText(item.trigger)),
  (item.effects ?? []).map(effectLines))

export const abilityItem = (context, ability, onremove) => h('section', { class: 'ability' },
  h('div', { class: 'row between' }, h('h4', {}, ability.name),
    onremove ? button('✕', onremove, { 'aria-label': `${context.t('remove')}: ${ability.name}`, class: 'small' }) : spendMalice(context, ability.cost)),
  h('p', { class: 'muted' }, [ability.type, ability.cost].filter(Boolean).join(' · ')),
  h('p', { class: 'prewrap' }, ability.text))

/** Stat block of a catalogue monster (`items`) or of a user-made one (`abilities`). */
export function statBlock(context, monster) {
  const { t } = context
  const map = value => Object.entries(value ?? {}).map(([type, amount]) => (amount ? `${type} ${amount}` : type)).join(', ')
  const facts = [
    ['size', monster.size], ['speed', monster.speed], ['stability', monster.stability], ['freeStrike', monster.freeStrike],
    ['movement', monster.movementTypes?.join(', ')], ['immunities', map(monster.immunities)], ['weaknesses', map(monster.weaknesses)],
  ].filter(([, value]) => value !== undefined && value !== '')
  return h('div', { class: 'stat-block' },
    monster.keywords?.length > 0 && h('p', { class: 'muted' }, monster.keywords.join(', ')),
    h('p', {}, facts.map(([key, value], index) => [index > 0 && ' · ', `${t(key)} `, h('strong', {}, value)])),
    monster.characteristics && h('p', {}, Object.entries(monster.characteristics).map(([key, value], index) =>
      [index > 0 && ' · ', `${t(key)} `, h('strong', {}, value > 0 ? `+${value}` : value)])),
    monster.withCaptain && h('p', {}, h('strong', {}, `${t('withCaptain')}: `), richText(monster.withCaptain)),
    (monster.items ?? []).map(item => catalogueItem(context, item)),
    (monster.abilities ?? []).map(ability => abilityItem(context, ability)),
    monster.advancement?.length > 0 && [
      h('h4', {}, t('advancement')), h('p', { class: 'muted' }, t('advancementHelp')),
      monster.advancement.map(ability => [h('p', { class: 'muted' }, h('strong', {}, `${t('level')} ${ability.level} · ${ability.kind === 'role' ? monster.role : t('retainer')}`)), catalogueItem(context, ability)]),
    ])
}

export const maliceBlock = (context, block) => h('div', {},
  h('h4', {}, block.name), h('p', { class: 'muted' }, richText(block.flavor)),
  block.features.map(feature => catalogueItem(context, feature)))
