/**
 * Player screen: a second window that shows what the Director shares.
 * It reads one storage entry, written by createPlayerView(), and never opens a campaign.
 */
import { CLASS_RESOURCES } from '../../packages/rules/index.js'
import { createTranslator, getLocale } from '../../packages/i18n/locale.js'
import { messages } from '../../packages/i18n/messages.js'
import { h } from '../../packages/theme/dom.js'

const PLAYER_KEY = 'drawsteel.player-screen'

function health(t, { health: values, state }) {
  const percent = values && Math.max(0, Math.min(100, (values.stamina / values.staminaMax) * 100))
  return h('div', { class: `stamina ${state}` },
    h('div', { class: 'row between' },
      values && h('span', {}, `${t('stamina')} `, h('strong', { class: 'figure' }, `${values.stamina}/${values.staminaMax}`), values.tempStamina > 0 && ` +${values.tempStamina} ${t('temp')}`),
      h('span', { class: 'state' }, t(state))),
    values && h('div', { class: 'bar' }, h('i', { style: `width:${percent}%` })))
}

const combatant = (t, target, side, ...details) => h('article', { class: `card ${side} ${target.acted ? 'acted' : ''} ${target.state === 'dead' ? 'is-dead' : ''}` },
  h('div', { class: 'row between' }, h('h3', {}, target.name || t('unnamed')), target.acted && h('span', { class: 'badge' }, `✓ ${t('acted')}`)),
  health(t, target), details,
  target.conditions.length > 0 && h('div', { class: 'row' }, target.conditions.map(condition => h('span', { class: 'badge condition' }, condition))))

const counter = (id, label, value) => h('div', { class: 'counter' }, h('span', {}, label), h('strong', { id }, value))

const retainerCard = (t, retainer) => h('section', { class: 'retainer' },
  h('h4', {}, `${retainer.name || t('unnamed')} · ${t('retainer')}`), health(t, retainer),
  retainer.conditions.length > 0 && h('div', { class: 'row' }, retainer.conditions.map(condition => h('span', { class: 'badge condition' }, condition))))

function content(t, view) {
  const section = (id, title, items) => items.length > 0 && h('section', { id }, h('h2', {}, title), h('div', { class: 'grid' }, items))
  return [
    h('header', { class: 'player-header' }, h('h1', {}, view.name || t('playerScreen')),
      view.active && counter('round', t('round'), view.round),
      view.malice !== null && counter('malice', t('malice'), view.malice),
      counter('hero-tokens', t('heroTokens'), view.heroTokens),
      view.firstSide && h('p', {}, t(`initiativeResult_${view.firstSide}`))),
    h('main', {},
      h('div', { class: view.foes.length ? 'sides' : '' },
        section('heroes', t('heroes'), view.heroes.map(hero => combatant(t, hero, 'hero',
          h('p', { class: 'muted' }, `${hero.className} · ${t('level')} ${hero.level} · ${CLASS_RESOURCES[hero.className]} ${hero.resource} · ${t('recoveries')} ${hero.recoveries}/${hero.recoveriesMax}`), hero.retainer && retainerCard(t, hero.retainer)))),
        section('foes', t('enemies'), view.foes.map(foe => combatant(t, foe, 'foe', foe.minions > 0 && h('p', { class: 'muted' }, t('minionsAlive', { count: foe.minions })))))),
      section('world', t('knownWorld'), view.world.map(entry => h('article', { class: 'card' }, h('h3', {}, entry.name || t('unnamed')), h('p', { class: 'muted' }, t(`type_${entry.type}`)), h('p', { class: 'prewrap' }, entry.description)))),
      section('house-rules', t('tabRules'), view.houseRules.map(rule => h('article', { class: 'card' }, h('h3', {}, rule.title), h('p', { class: 'prewrap' }, rule.text))))),
  ]
}

function render() {
  const t = createTranslator(messages, getLocale())
  const saved = localStorage.getItem(PLAYER_KEY)
  document.documentElement.lang = getLocale()
  document.title = `${t('playerScreen')} · Draw Steel`
  document.body.replaceChildren(
    ...(saved ? content(t, JSON.parse(saved)) : [h('main', {}, h('p', { class: 'empty' }, t('playerScreenWaiting')))]),
    h('footer', { class: 'site-footer' }, h('p', { lang: 'en' }, t('legalLicense'))))
}

// `key` is null when all the storage is cleared.
addEventListener('storage', event => { if ([PLAYER_KEY, 'drawsteel-locale', null].includes(event.key)) render() })
render()
