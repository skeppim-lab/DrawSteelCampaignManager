/** House rules of the campaign. They are notes for the table: calculations do not change. */
import { button, formDialog, h } from '../dom.js'
import * as domain from '../domain.js'

async function editRule({ t, update }, rule) {
  const data = await formDialog({
    title: t(rule ? 'editRule' : 'addRule'), submit: t('save'), cancel: t('cancel'),
    fields: [
      { name: 'title', label: t('ruleTitle'), value: rule?.title, required: true, maxLength: 120 },
      { name: 'text', label: t('ruleText'), type: 'textarea', value: rule?.text, required: true, maxLength: 10000 },
      { name: 'active', label: t('ruleActive'), type: 'checkbox', value: rule?.active ?? true },
      { name: 'shared', label: t('showToPlayers'), type: 'checkbox', value: rule?.shared ?? false },
    ],
  })
  if (data) update(campaign => domain.saveHouseRule(campaign, { id: rule?.id ?? '', ...data }))
}

const ruleCard = (context, rule) => {
  const { t, update } = context
  return h('article', { class: `card rule ${rule.active ? 'active' : 'off'}`, 'data-card': rule.id },
    h('div', { class: 'row between' }, h('h3', {}, rule.title),
      h('div', { class: 'row' }, rule.shared && h('span', { class: 'badge' }, t('sharedWithPlayers')), h('span', { class: 'badge' }, t(rule.active ? 'ruleOn' : 'ruleOff')))),
    h('p', { class: 'prewrap' }, rule.text),
    h('div', { class: 'row' },
      button(t(rule.active ? 'turnOff' : 'turnOn'), () => update(campaign => domain.saveHouseRule(campaign, { ...rule, active: !rule.active })), { 'data-action': 'toggle-rule' }),
      button(t('edit'), () => editRule(context, rule)),
      button(t('remove'), () => update(campaign => domain.removeHouseRule(campaign, rule.id)))))
}

export function rulesView(context) {
  const { t, store } = context
  const { houseRules } = store.state
  return [
    h('div', { class: 'row toolbar' }, h('h2', {}, t('tabRules')), button(t('addRule'), () => editRule(context, null), { class: 'primary', id: 'add-rule', disabled: houseRules.length >= 200 })),
    h('p', { class: 'muted' }, t('rulesIntro')),
    houseRules.length ? h('div', { class: 'grid' }, houseRules.map(rule => ruleCard(context, rule))) : h('div', { class: 'empty' }, h('p', {}, t('emptyRules'))),
  ]
}
