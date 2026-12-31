/** Party: hero sheets and side-by-side comparison of abilities. */
import { ABILITY_TYPES, ANCESTRIES, CHARACTERISTICS, CLASSES, CLASS_RESOURCES, KITS } from '../../../packages/rules/index.js'
import { button, field, formDialog, h, options } from '../dom.js'
import * as domain from '../domain.js'
import { chooseRetainer, retainerPanel } from './retainer.js'
import { abilityItem, conditionChips, disclosure, nameOf, staminaBar } from './shared.js'

const MORE_NUMBERS = ['speed', 'stability', 'victories', 'xp', 'resource', 'renown', 'wealth']

function heroInput({ t, update }, hero, key, { label = t(key), list, multiline } = {}) {
  const schema = domain.LIMITS[key] ?? domain.LIMITS.characteristics.properties[key]
  const numeric = schema.type === 'integer'
  const value = hero[key] ?? hero.characteristics[key]
  const onchange = event => update(campaign => domain.setHeroField(campaign, hero.id, key, numeric ? event.target.valueAsNumber : event.target.value))
  const control = schema.enum ? h('select', { value, onchange }, options(schema.enum.map(item => [item, item])))
    : multiline ? h('textarea', { rows: 2, maxlength: schema.maxLength, value, onchange })
      : h('input', { type: numeric ? 'number' : 'text', min: schema.minimum, max: schema.maximum, maxlength: schema.maxLength, list, value, onchange })
  control.dataset.field = key
  return field(label, control, numeric ? 'number' : '')
}

async function addAbility({ t, update }, hero) {
  const ability = await formDialog({
    title: t('addAbility'), submit: t('add'), cancel: t('cancel'),
    fields: [
      { name: 'name', label: t('name'), required: true, maxLength: 120 },
      { name: 'type', label: t('abilityType'), type: 'select', value: 'Main action', options: ABILITY_TYPES.map(item => [item, item]) },
      { name: 'cost', label: t('cost'), maxLength: 60 }, { name: 'text', label: t('effect'), type: 'textarea', maxLength: 4000 },
    ],
  })
  if (ability) update(campaign => domain.addAbility(campaign, hero.id, ability))
}

async function removeHero(context, hero) {
  const { t, update } = context
  const answer = await formDialog({ title: t('confirmRemove', { name: nameOf(context, hero) }), submit: t('remove'), cancel: t('cancel'), danger: true })
  if (answer) update(campaign => domain.removeHero(campaign, hero.id))
}

function heroSheet(context, hero) {
  const { t, update } = context
  const input = (key, extra) => heroInput(context, hero, key, extra)
  return h('article', { class: 'card hero', 'data-card': hero.id },
    h('div', { class: 'fields' }, input('name'), input('player'), input('className'), input('level'), input('ancestry', { list: 'ancestries' }), input('kit', { list: 'kits' })),
    h('div', { class: 'characteristics' }, CHARACTERISTICS.map(key => input(key))),
    staminaBar(context, hero, true),
    h('div', { class: 'fields numbers' }, input('stamina'), input('staminaMax'), input('tempStamina'), input('recoveries'), input('recoveriesMax')),
    conditionChips(context, hero),
    disclosure(context, `more-${hero.id}`, t('details'), [
      h('div', { class: 'fields numbers' }, MORE_NUMBERS.map(key => input(key, key === 'resource' ? { label: CLASS_RESOURCES[hero.className] } : {}))),
      input('skills'), input('languages'), input('notes', { multiline: true }),
    ]),
    disclosure(context, `abilities-${hero.id}`, `${t('abilities')} (${hero.abilities.length})`, [
      hero.abilities.map((ability, index) => abilityItem(context, ability, () => update(campaign => domain.removeAbility(campaign, hero.id, index)))),
      button(t('addAbility'), () => addAbility(context, hero)),
    ]),
    retainerPanel(context, hero),
    h('div', { class: 'row end' },
      !domain.retainerOf(context.store.state, hero.id) && button(t('addRetainer'), () => chooseRetainer(context, hero), { class: 'small', disabled: !context.bestiary, 'data-action': 'choose-retainer' }),
      button(t('remove'), () => removeHero(context, hero), { class: 'small' })))
}

const comparison = (context, heroes) => h('div', { class: 'columns' }, heroes.map(hero => h('section', { class: 'card hero' },
  h('h3', {}, nameOf(context, hero)), h('p', { class: 'muted' }, `${hero.className} · ${CLASS_RESOURCES[hero.className]} ${hero.resource}`),
  hero.abilities.map(ability => abilityItem(context, ability)))))

async function addHero({ t, update }) {
  const data = await formDialog({
    title: t('addHero'), submit: t('add'), cancel: t('cancel'),
    fields: [
      { name: 'name', label: t('name'), required: true, maxLength: 80 }, { name: 'player', label: t('player'), maxLength: 80 },
      { name: 'className', label: t('className'), type: 'select', value: 'Fury', options: CLASSES.map(item => [item, item]) },
      { name: 'level', label: t('level'), type: 'number', min: 1, max: 10, value: 1, required: true },
      { name: 'staminaMax', label: t('staminaMax'), type: 'number', min: 1, max: 999, value: 21, required: true },
      { name: 'recoveriesMax', label: t('recoveriesMax'), type: 'number', min: 0, max: 99, value: 8, required: true },
    ],
  })
  if (data) update(campaign => domain.addHero(campaign, data))
}

async function takeRespite({ t, update }) {
  const answer = await formDialog({ title: t('respite'), message: t('respiteHelp'), submit: t('respite'), cancel: t('cancel') })
  if (answer) update(domain.takeRespite)
}

export function partyView(context) {
  const { t, store, ui, refresh } = context
  const { heroes } = store.state
  return [
    h('div', { class: 'row toolbar' }, h('h2', {}, `${t('tabParty')} (${heroes.length})`),
      button(t('addHero'), () => addHero(context), { class: 'primary', id: 'add-hero', disabled: heroes.length >= 20 }),
      heroes.length > 0 && [
        button(t(ui.compare ? 'sheets' : 'compare'), () => { ui.compare = !ui.compare; refresh() }),
        button(t('respite'), () => takeRespite(context), { id: 'respite' }),
      ]),
    h('datalist', { id: 'ancestries' }, ANCESTRIES.map(value => h('option', { value }))),
    h('datalist', { id: 'kits' }, KITS.map(value => h('option', { value }))),
    !heroes.length ? h('div', { class: 'empty' }, h('p', {}, t('emptyParty')))
      : ui.compare ? comparison(context, heroes) : h('div', { class: 'grid' }, heroes.map(hero => heroSheet(context, hero))),
  ]
}
