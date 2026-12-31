/** Scenes: power rolls, montage tests and negotiations. */
import {
  MONTAGE_DIFFICULTIES, montageLimits, montageOutcome, montageVictories, NEGOTIATION_ATTITUDES, negotiationStatus, resolvePowerRoll, rollD10,
} from '../../../packages/rules/index.js'
import { button, field, h, options } from '../dom.js'
import * as domain from '../domain.js'
import { stepper } from './shared.js'

function powerRollCard({ t, ui, refresh }) {
  const number = (key, min, max) => field(t(key), h('input', {
    type: 'number', min, max, value: ui.rollForm[key],
    oninput: event => { ui.rollForm[key] = Math.min(max, Math.max(min, Math.trunc(event.target.valueAsNumber) || 0)) },
  }), 'number')
  const { roll } = ui
  return h('section', { class: 'card', 'data-card': 'power-roll' }, h('h3', {}, t('powerRoll')),
    h('div', { class: 'fields numbers' }, number('modifier', -20, 30), number('edges', 0, 9), number('banes', 0, 9)),
    button(t('roll'), () => { ui.roll = resolvePowerRoll({ dice: [rollD10(), rollD10()], ...ui.rollForm }); refresh() }, { class: 'primary', id: 'roll' }),
    roll && h('div', { class: `roll tier-${roll.tier}`, id: 'roll-result', role: 'status' },
      h('strong', { class: 'total' }, roll.total), h('span', {}, t('tierResult', { tier: roll.tier })),
      h('span', { class: 'muted' }, t('rollDetail', { a: roll.dice[0], b: roll.dice[1] }), roll.naturalHigh && ` · ${t('naturalHigh')}`)))
}

function montageCard(context) {
  const { t, store, update } = context
  const { montage, heroes } = store.state
  const limits = montageLimits(montage.difficulty, heroes.length)
  const outcome = montageOutcome(montage, heroes.length)
  const victories = montageVictories(montage.difficulty, outcome)
  const count = (key, label) => stepper(context, label, montage[key], change => update(campaign => domain.changeMontage(campaign, key, change)))
  return h('section', { class: 'card', 'data-card': 'montage' }, h('h3', {}, t('montage')),
    field(t('difficulty'), h('select', { value: montage.difficulty, onchange: event => update(campaign => domain.resetMontage(campaign, event.target.value)) }, options(MONTAGE_DIFFICULTIES.map(value => [value, t(`difficulty_${value}`)])))),
    count('successes', `${t('successes')} (${t('limit', { limit: limits.success })})`),
    count('failures', `${t('failures')} (${t('limit', { limit: limits.failure })})`),
    count('round', t('round')),
    h('p', { id: 'montage-outcome' }, h('strong', {}, t(`montage_${outcome}`))),
    h('div', { class: 'row' },
      outcome !== 'in-progress' && victories > 0 && button(t('awardVictories', { count: victories }), () => update(domain.finishMontage), { class: 'primary' }),
      button(t('reset'), () => update(campaign => domain.resetMontage(campaign, montage.difficulty)))))
}

function negotiationCard(context) {
  const { t, store, ui, update, refresh } = context
  const { negotiation } = store.state
  const status = negotiationStatus(negotiation)
  const argument = ui.argument ??= { kind: 'motivation', tier: 2, naturalHigh: false }
  const text = (key, maxLength) => field(t(key), h('input', { type: 'text', maxlength: maxLength, value: negotiation[key], onchange: event => update(campaign => { campaign.negotiation[key] = event.target.value }) }))
  const rolled = argument.kind === 'motivation' || argument.kind === 'plain'
  return h('section', { class: 'card', 'data-card': 'negotiation' }, h('h3', {}, t('negotiation')),
    text('name', 120),
    field(t('attitude'), h('select', { value: negotiation.attitude, onchange: event => update(campaign => domain.setAttitude(campaign, event.target.value)) }, options(Object.keys(NEGOTIATION_ATTITUDES).map(value => [value, t(`attitude_${value}`)])))),
    text('motivations', 1000), text('pitfalls', 1000),
    ['interest', 'patience'].map(key => h('p', { class: 'track' }, h('span', {}, t(key)), h('span', { class: 'pips', 'aria-hidden': 'true' }, '●'.repeat(negotiation[key]) + '○'.repeat(5 - negotiation[key])), h('strong', { 'data-track': key }, negotiation[key]))),
    h('p', { id: 'negotiation-offer' }, `${t(status.ended ? 'finalOffer' : 'currentOffer')}: `, h('strong', {}, t(`offer_${status.offer}`))),
    h('div', { class: 'fields' },
      field(t('argument'), h('select', { value: argument.kind, onchange: event => { argument.kind = event.target.value; refresh() } }, options(['motivation', 'plain', 'repeated', 'pitfall'].map(value => [value, t(`argument_${value}`)])))),
      rolled && field(t('tier'), h('select', { value: argument.naturalHigh ? 'natural' : argument.tier, onchange: event => {
        argument.naturalHigh = event.target.value === 'natural'
        argument.tier = argument.naturalHigh ? 3 : Number(event.target.value)
      } }, options([[1, '≤11'], [2, '12–16'], [3, '17+'], ['natural', t('natural1920')]])))),
    h('div', { class: 'row' },
      button(t('applyArgument'), () => update(campaign => domain.argue(campaign, argument)), { class: 'primary', disabled: status.ended, id: 'apply-argument' }),
      button(t('reset'), () => update(campaign => domain.setAttitude(campaign, negotiation.attitude)))))
}

export const scenesView = context => h('div', { class: 'grid' }, powerRollCard(context), montageCard(context), negotiationCard(context))
