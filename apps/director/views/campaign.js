/** Campaigns: library, name, notes, backups, player screen options and control over personal data. */
import { CAMPAIGN_SCHEMA_VERSION, CampaignError, createCampaign, MAX_CAMPAIGN_BYTES, parseCampaign, serializeCampaign } from '../../../packages/data/index.js'
import { getLocale } from '../../../packages/i18n/locale.js'
import { button, field, formDialog, h } from '../dom.js'

function download(name, text) {
  const slug = name.normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'drawsteel'
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  h('a', { href: url, download: `${slug}-${new Date().toISOString().slice(0, 10)}.campaign.json` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

async function importCampaign({ library, notify }, file) {
  try {
    if (file.size > MAX_CAMPAIGN_BYTES) throw new CampaignError('too-large', 'The file is larger than 5 MB.')
    if (library.create(parseCampaign(await file.text()).campaign)) notify('imported')
  } catch (error) {
    if (!(error instanceof CampaignError)) throw error
    const [first] = error.details
    notify(`error_${error.code}`, { detail: first ? `${first.path} ${first.message}` : error.message })
  }
}

async function newCampaign({ t, library }) {
  const data = await formDialog({ title: t('newCampaign'), submit: t('create'), cancel: t('cancel'), fields: [{ name: 'name', label: t('campaignName'), required: true, maxLength: 120 }] })
  if (data) library.create(createCampaign(data))
}

async function removeCampaign({ t, library }, item, name) {
  const answer = await formDialog({ title: t('confirmDeleteCampaign', { name }), message: t('deleteCampaignHelp'), submit: t('deleteCampaign'), cancel: t('cancel'), danger: true })
  if (answer) library.remove(item.id)
}

async function erase({ t, library }) {
  if (await formDialog({ title: t('eraseAll'), message: t('eraseConfirm'), submit: t('eraseAll'), cancel: t('cancel'), danger: true })) library.eraseAll()
}

function libraryRow(context, item) {
  const { t, library } = context
  const current = item.id === library.id
  const name = item.problem ? t('unreadableCampaign') : item.name || t('unnamedCampaign')
  const saved = item.updatedAt && new Date(item.updatedAt).toLocaleString(getLocale(), { dateStyle: 'medium', timeStyle: 'short' })
  const facts = item.problem ? t(`campaignProblem_${item.problem === 'newer-version' ? 'newer' : 'damaged'}`) : [t('heroCount', { count: item.heroes }), saved].filter(Boolean).join(' · ')
  return h('li', { class: current ? 'current' : '', 'data-card': item.id, 'data-campaign': name },
    h('div', { class: 'grow' }, h('strong', {}, name), h('p', { class: 'muted' }, facts)),
    current ? h('span', { class: 'badge' }, t('openNow')) : !item.problem && button(t('open'), () => library.open(item.id), { class: 'primary', 'data-action': 'open-campaign' }),
    item.problem ? button(t('saveCopy'), () => download('unreadable', library.raw(item.id)), { 'data-action': 'rescue' })
      : button(t('duplicate'), () => library.duplicate(item.id), { 'data-action': 'duplicate' }),
    button(t('deleteCampaign'), () => removeCampaign(context, item, name), { 'data-action': 'delete-campaign' }))
}

function libraryCard(context) {
  const { t, store, library } = context
  const picker = h('input', { type: 'file', accept: '.json,application/json', hidden: true, id: 'import-file', onchange: event => {
    const [file] = event.target.files
    event.target.value = ''
    if (file) importCampaign(context, file)
  } })
  return h('section', { class: 'card', 'data-card': 'library' },
    h('div', { class: 'row between' }, h('h3', {}, t('campaigns')), h('div', { class: 'row' },
      button(t('newCampaign'), () => newCampaign(context), { class: 'primary', id: 'new-campaign' }), button(t('importCampaign'), () => picker.click()), picker)),
    h('ul', { class: 'library' }, library.list().map(item => libraryRow(context, item))),
    h('h3', {}, t('backup')), h('p', {}, t('backupHelp')),
    button(t('exportCampaign'), () => download(store.state.name, serializeCampaign(store.state)), { id: 'export' }))
}

function playerScreenCard(context) {
  const { t, store, update, openPlayerScreen } = context
  const toggle = (key, label) => field(label, h('input', { type: 'checkbox', checked: store.state.playerScreen[key], 'data-option': key, onchange: event => {
    const { checked } = event.target
    update(campaign => { campaign.playerScreen[key] = checked })
  } }), 'inline')
  return h('section', { class: 'card', 'data-card': 'player-screen' },
    h('h3', {}, t('playerScreen')), h('p', {}, t('playerScreenHelp')),
    toggle('exactStamina', t('showExactStamina')), toggle('malice', t('showMalice')),
    button(t('openPlayerScreen'), openPlayerScreen))
}

export function campaignView(context) {
  const { t, store, update, bestiary } = context
  const { state } = store
  return h('div', { class: 'grid wide' },
    h('div', {}, libraryCard(context), playerScreenCard(context),
      h('section', { class: 'card' }, h('h3', {}, t('privacy')), h('p', {}, t('privacyHelp')), button(t('eraseAll'), () => erase(context), { class: 'danger', id: 'erase' }),
        h('p', { class: 'muted' }, t('dataVersions', { campaign: CAMPAIGN_SCHEMA_VERSION, bestiary: bestiary?.dataVersion ?? '—' })))),
    h('section', { class: 'card', 'data-card': 'campaign' },
      field(t('campaignName'), h('input', { type: 'text', id: 'campaign-name', maxlength: 120, value: state.name, onchange: event => update(campaign => { campaign.name = event.target.value }) })),
      field(t('campaignNotes'), h('textarea', { rows: 14, id: 'campaign-notes', maxlength: 100000, value: state.notes, onchange: event => update(campaign => { campaign.notes = event.target.value }) }))))
}
