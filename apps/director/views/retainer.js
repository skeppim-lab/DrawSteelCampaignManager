/** A retainer inside the card of their mentor. */
import { RETAINER, recoveryValue, retainerAtLevel, retainerBenefits } from '../../../packages/rules/index.js'
import { button, field, formDialog, h } from '../dom.js'
import * as domain from '../domain.js'
import { conditionChips, disclosure, healthControls, nameOf, staminaBar, statBlock } from './shared.js'

const freeHeroes = ({ store }) => store.state.heroes.filter(hero => !domain.retainerOf(store.state, hero.id))
export const canAddRetainer = context => freeHeroes(context).length > 0

/** From the bestiary: the retainer is known, choose the mentor. */
export async function chooseMentor(context, monster) {
  const { t, update, notify } = context
  const heroes = freeHeroes(context)
  const data = await formDialog({
    title: t('addRetainerNamed', { name: monster.name }), message: t('retainerHelp'), submit: t('add'), cancel: t('cancel'),
    fields: [{ name: 'mentorId', label: t('mentor'), type: 'select', value: heroes[0].id, options: heroes.map(hero => [hero.id, nameOf(context, hero)]) }],
  })
  if (!data) return
  update(campaign => domain.addRetainer(campaign, monster, data.mentorId))
  notify('retainerAdded', { name: monster.name, mentor: nameOf(context, heroes.find(hero => hero.id === data.mentorId)) })
}

/** From the party: the mentor is known, choose the retainer. */
export async function chooseRetainer({ t, update, bestiary }, hero) {
  const available = bestiary.monsters.filter(monster => monster.organization === RETAINER)
  const data = await formDialog({
    title: t('addRetainer'), message: t('retainerHelp'), submit: t('add'), cancel: t('cancel'),
    fields: [{ name: 'id', label: t('retainer'), type: 'select', value: available[0].id, options: available.map(monster => [monster.id, `${monster.name} · ${t('level')} ${monster.level} · ${monster.role}`]) }],
  })
  if (data) update(campaign => domain.addRetainer(campaign, bestiary.find(data.id), hero.id))
}

export function retainerPanel(context, mentor) {
  const { t, store, update, bestiary } = context
  const retainer = domain.retainerOf(store.state, mentor.id)
  if (!retainer) return null
  const monster = bestiary?.find(retainer.monsterId)
  const increases = retainerBenefits(retainer.baseLevel, retainer.level).characteristics
  return h('section', { class: `retainer ${domain.isDead(retainer, true) ? 'is-dead' : ''}`, 'data-card': retainer.id },
    h('div', { class: 'row between' }, h('h4', {}, nameOf(context, retainer)), h('span', { class: 'muted' }, `${t('retainer')} · ${t('level')} ${retainer.level}`)),
    staminaBar(context, retainer, true),
    healthControls(context, retainer),
    conditionChips(context, retainer),
    h('div', { class: 'row' },
      button(t('spendRecovery', { value: recoveryValue(retainer.staminaMax) }), () => update(campaign => domain.spendRecovery(campaign, retainer.id)), { disabled: retainer.recoveries < 1 || domain.isDead(retainer, true), 'data-action': 'recovery' }),
      h('span', { class: 'muted' }, `${t('recoveries')} ${retainer.recoveries}/${domain.RETAINER_RECOVERIES}`)),
    disclosure(context, `retainer-${retainer.id}`, t('statBlock'), [
      field(t('name'), h('input', { type: 'text', maxlength: 80, value: retainer.name, 'data-field': 'retainer-name', onchange: event => update(campaign => domain.renameRetainer(campaign, retainer.id, event.target.value)) })),
      h('p', { class: 'muted' }, t('retainerTurn')),
      increases.map(({ level, which, maximum }) => h('p', {}, t(`characteristicIncrease_${which}`, { level, maximum }))),
      monster && statBlock(context, retainerAtLevel(monster, retainer.level)),
      button(t('dismissRetainer'), () => update(campaign => domain.removeRetainer(campaign, retainer.id)), { class: 'small', 'data-action': 'dismiss-retainer' }),
    ]))
}
