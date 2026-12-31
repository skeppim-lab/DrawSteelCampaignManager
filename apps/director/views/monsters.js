/** Bestiary: search every monster, add it to the battle, build simple custom ones. */
import { ORGANIZATIONS, RETAINER, ROLES } from '../../../packages/rules/index.js'
import { listMonsters, searchMonsters } from '../bestiary.js'
import { button, field, formDialog, h, options } from '../dom.js'
import * as domain from '../domain.js'
import { canAddRetainer, chooseMentor } from './retainer.js'
import { disclosure, nameOf, statBlock } from './shared.js'

const PAGE = 30
const NUMBERS = { level: [0, 20, 1], ev: [0, 999, 3], stamina: [1, 9999, 15], speed: [0, 99, 5], stability: [0, 99, 0], freeStrike: [0, 99, 1] }

async function addToBattle(context, monster) {
  const { t, update, notify } = context
  const minion = monster.organization === 'Minion'
  const answer = await formDialog({
    title: `${t('addToBattle')}: ${nameOf(context, monster)}`, submit: t('add'), cancel: t('cancel'),
    fields: [{ name: 'count', label: t(minion ? 'minionQuantity' : 'quantity'), type: 'number', min: 1, max: minion ? 64 : 20, value: minion ? 8 : 1, required: true }],
  })
  if (!answer) return
  update(campaign => domain.addCreatures(campaign, monster, answer.count))
  notify('addedToBattle', { name: nameOf(context, monster), count: answer.count })
}

async function editMonster({ t, update }, monster) {
  const [ability] = monster?.abilities ?? []
  const data = await formDialog({
    title: t(monster ? 'editMonster' : 'createMonster'), submit: t('save'), cancel: t('cancel'),
    fields: [
      { name: 'name', label: t('name'), value: monster?.name, required: true, maxLength: 120 },
      { name: 'organization', label: t('organization'), type: 'select', value: monster?.organization ?? 'Platoon', options: ORGANIZATIONS.map(item => [item, item]) },
      { name: 'role', label: t('role'), type: 'select', value: monster?.role ?? 'Brute', options: [['', '—'], ...ROLES.map(item => [item, item])] },
      ...Object.entries(NUMBERS).map(([name, [min, max, value]]) => ({ name, label: t(name), type: 'number', min, max, value: monster?.[name] ?? value, required: true })),
      { name: 'text', label: t('abilities'), type: 'textarea', value: ability?.text, maxLength: 4000 },
    ],
  })
  if (!data) return
  const { text, ...stats } = data
  const first = { name: ability?.name ?? t('abilities'), type: ability?.type ?? 'Main action', cost: ability?.cost ?? '', text }
  const abilities = [...(text ? [first] : []), ...(monster?.abilities ?? []).slice(1)]
  update(campaign => domain.saveCustomMonster(campaign, { id: monster?.id ?? '', ...stats, abilities }))
}

function monsterCard(context, monster) {
  const { t, update } = context
  const ev = monster.organization === 'Minion' ? t('evForFour', { ev: monster.ev }) : monster.ev
  const retainer = monster.organization === RETAINER
  const original = context.store.state.customMonsters.find(item => item.id === monster.id)
  return h('article', { class: 'card foe', 'data-card': monster.id },
    h('h3', {}, nameOf(context, monster)),
    h('p', { class: 'muted' }, [`${t('level')} ${monster.level}`, monster.organization, monster.role].filter(Boolean).join(' · ')),
    h('p', {}, !retainer && [`${t('ev')} `, h('strong', {}, ev), ' · '], `${t('stamina')} `, h('strong', {}, monster.stamina), monster.source !== 'official' && ` · ${t(`source_${monster.source}`)}`),
    disclosure(context, `monster-${monster.id}`, t('statBlock'), statBlock(context, monster)),
    h('div', { class: 'row' },
      retainer ? button(t('addRetainer'), () => chooseMentor(context, monster), { class: 'primary', disabled: !canAddRetainer(context), title: canAddRetainer(context) ? null : t('noMentor'), 'data-action': 'add-retainer' })
        : button(t('addToBattle'), () => addToBattle(context, monster), { class: 'primary', 'data-action': 'add-to-battle' }),
      monster.source === 'custom' && [
        button(t('edit'), () => editMonster(context, original)),
        button(t('remove'), () => update(campaign => domain.removeCustomMonster(campaign, monster.id))),
      ]))
}

export function monstersView(context) {
  const { t, store, ui, refresh, bestiary, bestiaryError, manualMonsters } = context
  const monsters = listMonsters({ bestiary, manual: manualMonsters, custom: store.state.customMonsters })
  const found = searchMonsters(monsters, ui.filters)
  const setFilter = key => event => { ui.filters[key] = event.target.value; ui.shown = PAGE; refresh() }
  const select = (key, label, entries) => field(label, h('select', { value: ui.filters[key] ?? '', onchange: setFilter(key), 'data-filter': key }, options([['', t('all')], ...entries])))
  const same = values => values.map(value => [value, value])
  const levels = [...new Set(monsters.map(monster => monster.level))].sort((a, b) => a - b)
  return [
    h('div', { class: 'row toolbar' }, h('h2', {}, t('tabMonsters')), button(t('createMonster'), () => editMonster(context, null), { id: 'create-monster' })),
    bestiaryError ? h('p', { class: 'notice' }, t('bestiaryError', { reason: bestiaryError })) : !bestiary && h('p', {}, t('loading')),
    h('div', { class: 'filters card' },
      field(t('searchMonsters'), h('input', { type: 'search', value: ui.filters.query ?? '', oninput: setFilter('query'), id: 'monster-search' })),
      select('level', t('level'), same(levels)), select('role', t('role'), same(ROLES)), select('organization', t('organization'), same([...ORGANIZATIONS, RETAINER])),
      select('source', t('source'), ['official', 'manual', 'custom'].map(value => [value, t(`source_${value}`)]))),
    h('p', { class: 'muted', id: 'monster-count' }, found.length ? t('showing', { shown: Math.min(ui.shown, found.length), total: found.length }) : t('noResults')),
    h('div', { class: 'grid' }, found.slice(0, ui.shown).map(monster => monsterCard(context, monster))),
    found.length > ui.shown && h('p', { class: 'center' }, button(`+${PAGE}`, () => { ui.shown += PAGE; refresh() })),
  ]
}
