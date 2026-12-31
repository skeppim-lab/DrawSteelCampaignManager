/** Composition root: wires storage, store, bestiary and views together. */
import { createCampaign, newId, parseCampaign } from '../../packages/data/index.js'
import { createTranslator, getLocale, setLocale } from '../../packages/i18n/locale.js'
import { messages } from '../../packages/i18n/messages.js'
import { siteFooter, siteNav } from '../../packages/theme/site-shell.js'
import { loadBestiary, readManualMonsters } from './bestiary.js'
import { button, h } from './dom.js'
import * as storage from './storage.js'
import { createStore } from './store.js'
import { battleView } from './views/battle.js'
import { campaignView } from './views/campaign.js'
import { monstersView } from './views/monsters.js'
import { partyView } from './views/party.js'
import { rulesView } from './views/rules.js'
import { scenesView } from './views/scenes.js'
import { worldView } from './views/world.js'

const VIEWS = {
  battle: ['tabBattle', battleView], party: ['tabParty', partyView], monsters: ['tabMonsters', monstersView],
  world: ['tabWorld', worldView], scenes: ['tabScenes', scenesView], rules: ['tabRules', rulesView], campaign: ['tabCampaign', campaignView],
}
const FOCUSABLE = 'input, select, textarea, button, summary'

const app = document.getElementById('app')
const loaded = storage.openLibrary(localStorage)
let currentId = loaded.id

/** Screen state that is not part of the campaign and is never saved. */
const ui = {
  tab: loaded.campaign.encounter.active ? 'battle' : 'party', notice: loaded.notice && { key: loaded.notice },
  amounts: {}, open: new Set(), compare: false, filters: {}, shown: 30, worldFilter: '', roll: null, rollForm: { modifier: 2, edges: 0, banes: 0 },
}

const store = createStore({
  campaign: loaded.campaign,
  save: campaign => storage.saveCampaign(localStorage, currentId, campaign),
  onSaveError: reportSaveError,
})

function reportSaveError(error) {
  console.error('The campaign could not be saved.', error)
  notify('saveFailed')
}

/** Shows another campaign; `campaign` is already stored, or is a new one that has no changes yet. */
function show(id, campaign) {
  currentId = id
  Object.assign(ui, { amounts: {}, open: new Set(), roll: null, notice: null })
  store.adopt(campaign)
}

const library = {
  get id() { return currentId },
  /** Includes the open campaign even if it has no changes to save yet. */
  list() {
    const saved = storage.listCampaigns(localStorage)
    const { name, heroes } = store.state
    return saved.some(item => item.id === currentId) ? saved : [{ id: currentId, name, heroes: heroes.length, updatedAt: '', problem: null }, ...saved]
  },
  raw: id => storage.rawCampaign(localStorage, id),
  open(id) {
    const { campaign } = storage.readCampaign(localStorage, id)
    storage.rememberActive(localStorage, id)
    show(id, campaign)
  },
  /** Returns false when the browser has no room; the open campaign does not change. */
  create(campaign) {
    const id = newId('campaign')
    try {
      storage.saveCampaign(localStorage, id, campaign)
      storage.rememberActive(localStorage, id)
    } catch (error) {
      storage.deleteCampaign(localStorage, id)
      reportSaveError(error)
      return false
    }
    show(id, campaign)
    return true
  },
  duplicate(id) {
    const campaign = id === currentId ? store.state : storage.readCampaign(localStorage, id).campaign
    library.create({ ...campaign, name: context.t('copyOf', { name: campaign.name || context.t('unnamedCampaign') }).slice(0, 120) })
  },
  remove(id) {
    storage.deleteCampaign(localStorage, id)
    if (id !== currentId) return scheduleRender()
    const next = storage.listCampaigns(localStorage).find(item => !item.problem)
    if (next) library.open(next.id)
    else library.create(createCampaign())
  },
  eraseAll() {
    context.manualMonsters = []
    show(newId('campaign'), createCampaign())
    storage.eraseAll(localStorage)
    context.t = createTranslator(messages, getLocale())
    notify('erased')
  },
}

const context = {
  store, ui, library, openPlayerScreen, bestiary: null, bestiaryError: '', manualMonsters: readManualMonsters(localStorage),
  t: createTranslator(messages, getLocale()),
  update: mutate => store.update(mutate),
  notify, refresh: scheduleRender,
  openTab(tab) { ui.tab = tab; ui.notice = null; scheduleRender(); scrollTo(0, 0) },
}

/** The name makes the browser reuse the window instead of opening another one. */
function openPlayerScreen() {
  if (!open('/apps/player/', 'drawsteel-player', 'popup,width=1200,height=800')) notify('playerScreenBlocked')
}

function notify(key, values = {}) {
  ui.notice = { key, values }
  scheduleRender()
}

// Leaving a field and pressing a button are one gesture: the field's change event arrives between
// pointerdown and click. Rendering then would replace the button and lose the click, so it waits.
let pointerDown = false
let renderPending = false
let releaseTimer
// A quick second press cancels the end of the first one, which would draw in the middle of it.
addEventListener('pointerdown', () => { clearTimeout(releaseTimer); pointerDown = true }, true)
for (const type of ['pointerup', 'pointercancel', 'blur']) {
  addEventListener(type, event => {
    if (event.type === 'blur' && event.target !== window) return
    clearTimeout(releaseTimer)
    releaseTimer = setTimeout(() => { pointerDown = false; if (renderPending) render() })
  }, true)
}

function scheduleRender() {
  if (renderPending) return
  renderPending = true
  queueMicrotask(() => { if (renderPending && !pointerDown) render() })
}

/** Identify the focused control by its card and position so focus survives a render. */
function rememberFocus() {
  const active = document.activeElement
  if (!app.contains(active)) return () => {}
  const id = active.closest('[data-card]')?.dataset.card
  const scope = () => (id ? app.querySelector(`[data-card="${id}"]`) : app)
  const index = [...scope().querySelectorAll(FOCUSABLE)].indexOf(active)
  const caret = active.type === 'search' || active.type === 'text' ? active.selectionStart : null
  return () => {
    const control = scope()?.querySelectorAll(FOCUSABLE)[index]
    control?.focus({ preventScroll: true })
    if (caret !== null && control?.type === active.type) control.setSelectionRange(caret, caret)
  }
}

function render() {
  renderPending = false
  const { t } = context
  const restoreFocus = rememberFocus()
  const scroll = scrollY
  document.documentElement.lang = getLocale()
  app.replaceChildren(
    siteNav({ t, current: 'director', onSwitchLanguage: switchLanguage }),
    h('header', { class: 'app-header' },
      h('h1', {}, store.state.name || t('director')),
      h('div', { class: 'tabs', role: 'tablist' }, Object.entries(VIEWS).map(([tab, [label]]) =>
        button(t(label), () => context.openTab(tab), { role: 'tab', 'aria-selected': String(ui.tab === tab), 'data-tab': tab }))),
      button(t('playerScreen'), openPlayerScreen, { id: 'open-player-screen' }),
      button(t('undo'), () => store.undo(), { disabled: !store.canUndo, id: 'undo' })),
    h('div', { role: 'status', 'aria-live': 'polite', class: 'notice-area' },
      ui.notice && h('p', { class: 'notice' }, t(ui.notice.key, ui.notice.values), button('✕', () => { ui.notice = null; scheduleRender() }, { 'aria-label': t('accept') }))),
    h('main', {}, VIEWS[ui.tab][1](context)),
    siteFooter(t))
  restoreFocus()
  scrollTo(0, scroll)
}

function switchLanguage() {
  setLocale(getLocale() === 'es' ? 'en' : 'es')
  context.t = createTranslator(messages, getLocale())
  render()
}

function publish() {
  try { storage.publishPlayerView(localStorage, store.state) } catch (error) { reportSaveError(error) }
}

store.subscribe(publish)
store.subscribe(scheduleRender)

// Changes made in another tab of the browser.
addEventListener('storage', event => {
  if (event.key === null || (event.key === storage.campaignKey(currentId) && event.newValue === null)) return location.reload()
  if (event.key === storage.campaignKey(currentId)) {
    store.adopt(parseCampaign(event.newValue).campaign)
    notify('otherTab')
  } else if (event.key.startsWith(storage.CAMPAIGN_PREFIX)) scheduleRender()
})

publish()
render()
if (loaded.notice === 'migrated') storage.saveCampaign(localStorage, currentId, store.state)
try { context.bestiary = await loadBestiary() }
catch (error) {
  console.error('The bestiary could not be loaded.', error)
  context.bestiaryError = error.message
}
scheduleRender()
