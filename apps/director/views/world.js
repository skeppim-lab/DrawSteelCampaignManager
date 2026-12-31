/** World: places, characters, factions, quests and events, with the monsters they involve. */
import { RETAINER } from '../../../packages/rules/index.js'
import { WORLD_STATUSES, WORLD_TYPES } from '../../../packages/data/index.js'
import { button, field, formDialog, h, options } from '../dom.js'
import * as domain from '../domain.js'
import { disclosure, nameOf } from './shared.js'

async function editEntry({ t, update }, entry) {
  const data = await formDialog({
    title: t(entry ? 'editEntry' : 'addEntry'), submit: t('save'), cancel: t('cancel'),
    fields: [
      { name: 'type', label: t('entryType'), type: 'select', value: entry?.type ?? 'place', options: WORLD_TYPES.map(type => [type, t(`type_${type}`)]) },
      { name: 'name', label: t('name'), value: entry?.name, required: true, maxLength: 120 },
      { name: 'status', label: t('status'), type: 'select', value: entry?.status ?? 'planned', options: WORLD_STATUSES.map(status => [status, t(`status_${status}`)]) },
      { name: 'description', label: t('description'), type: 'textarea', value: entry?.description, maxLength: 20000 },
      { name: 'secrets', label: t('secrets'), type: 'textarea', value: entry?.secrets, maxLength: 20000 },
      { name: 'shared', label: t('shareEntry'), type: 'checkbox', value: entry?.shared ?? false },
    ],
  })
  if (data) update(campaign => domain.saveWorldEntry(campaign, { id: entry?.id ?? '', ...data, monsterIds: entry?.monsterIds ?? [] }))
}

async function linkMonster({ t, update, bestiary }, entry) {
  const available = bestiary.monsters.filter(monster => monster.organization !== RETAINER && !entry.monsterIds.includes(monster.id))
  const data = await formDialog({
    title: t('linkMonster'), submit: t('add'), cancel: t('cancel'),
    fields: [{ name: 'id', label: t('name'), type: 'select', value: available[0].id, options: available.map(monster => [monster.id, `${monster.name} (${monster.level})`]) }],
  })
  if (data) update(campaign => campaign.world.find(item => item.id === entry.id).monsterIds.push(data.id))
}

function prepareBattle({ update, openTab, bestiary }, entry) {
  update(campaign => {
    for (const monster of entry.monsterIds.map(bestiary.find).filter(Boolean)) {
      domain.addCreatures(campaign, { ...monster, monsterId: monster.id, abilities: [] }, monster.organization === 'Minion' ? 4 : 1)
    }
  })
  openTab('battle')
}

function entryCard(context, entry) {
  const { t, update, bestiary } = context
  return h('article', { class: `card world ${entry.status}`, 'data-card': entry.id },
    h('div', { class: 'row between' }, h('h3', {}, nameOf(context, entry)), h('span', { class: 'badge' }, t(`status_${entry.status}`))),
    h('p', { class: 'muted' }, t(`type_${entry.type}`), entry.shared && ` · ${t('sharedWithPlayers')}`),
    h('p', { class: 'prewrap' }, entry.description),
    entry.secrets && disclosure(context, `secrets-${entry.id}`, t('secrets'), h('p', { class: 'prewrap' }, entry.secrets)),
    entry.monsterIds.length > 0 && h('div', { class: 'chips' }, h('span', { class: 'muted' }, `${t('linkedMonsters')}:`), entry.monsterIds.map(id =>
      button(`${bestiary?.find(id)?.name ?? id} ✕`, () => update(campaign => {
        const target = campaign.world.find(item => item.id === entry.id)
        target.monsterIds = target.monsterIds.filter(item => item !== id)
      }), { class: 'chip' }))),
    h('div', { class: 'row' },
      entry.monsterIds.length > 0 && button(t('prepareBattle'), () => prepareBattle(context, entry), { class: 'primary', disabled: !bestiary, 'data-action': 'prepare-battle' }),
      button(t('linkMonster'), () => linkMonster(context, entry), { disabled: !bestiary || entry.monsterIds.length >= 50, 'data-action': 'link-monster' }),
      button(t(entry.shared ? 'stopSharing' : 'showToPlayers'), () => update(campaign => domain.toggleShared(campaign, entry.id)), { 'data-action': 'share' }),
      button(t('edit'), () => editEntry(context, entry)),
      button(t('remove'), () => update(campaign => domain.removeWorldEntry(campaign, entry.id)))))
}

export function worldView(context) {
  const { t, store, ui, refresh } = context
  const entries = store.state.world.filter(entry => !ui.worldFilter || entry.type === ui.worldFilter)
  return [
    h('div', { class: 'row toolbar' }, h('h2', {}, t('tabWorld')), button(t('addEntry'), () => editEntry(context, null), { class: 'primary', id: 'add-entry' }),
      field(t('entryType'), h('select', { value: ui.worldFilter, onchange: event => { ui.worldFilter = event.target.value; refresh() } }, options([['', t('all')], ...WORLD_TYPES.map(type => [type, t(`type_${type}`)])])), 'inline')),
    h('p', { class: 'muted' }, t('worldIntro')),
    entries.length ? h('div', { class: 'grid' }, entries.map(entry => entryCard(context, entry))) : h('div', { class: 'empty' }, h('p', {}, t('emptyWorld'))),
  ]
}
