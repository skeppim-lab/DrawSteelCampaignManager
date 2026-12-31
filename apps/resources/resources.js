/** Reference page: list of local PDFs with the authorship notice. */
import { createTranslator, getLocale, setLocale } from '../../packages/i18n/locale.js'
import { messages } from '../../packages/i18n/messages.js'
import { siteFooter, siteNav } from '../../packages/theme/site-shell.js'

const GUIDES = [
  ['guidePlay', 'Forgesteel_Como_jugar.pdf'], ['guideDirector', 'Forgesteel_Guia_Director.pdf'],
  ['guideHeroes', 'Forgesteel_Heroes_Ascendencias_Clases.pdf'], ['guideMonsters', 'Forgesteel_Monstruos_Adversarios.pdf'],
]
const CATALOGUE = [
  ['catalogueIndex', '00_indice_del_bestiario.pdf'], ['catalogueLevels', '01_niveles_1-2.pdf', '1–2'], ['catalogueLevels', '02_niveles_3-4.pdf', '3–4'],
  ['catalogueLevels', '03_niveles_5-6.pdf', '5–6'], ['catalogueLevels', '04_niveles_7-8.pdf', '7–8'], ['catalogueLevels', '05_niveles_9-11.pdf', '9–11'],
  ['catalogueMalice', '06_bloques_de_malice.pdf'],
]
/** Shown as text, not as links: nothing in the application leads to the internet. */
const SOURCES = 'steelcauldron.com · github.com/erik-meier/monster-library · github.com/SteelCompendium/data-unified · steelcompendium.io · forgesteel.net · mcdmproductions.com/draw-steel-creator-license'

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

function render() {
  const t = createTranslator(messages, getLocale())
  document.documentElement.lang = getLocale()
  document.title = `${t('resources')} · Draw Steel`
  const list = entries => element('ul', {}, ...entries.map(([key, file, suffix]) =>
    element('li', {}, element('a', { href: `/pdfs/${file}` }, suffix ? `${t(key)} ${suffix}` : t(key)))))
  document.body.replaceChildren(
    siteNav({ t, current: 'resources', onSwitchLanguage: () => { setLocale(getLocale() === 'es' ? 'en' : 'es'); render() } }),
    element('main', {},
      element('h1', {}, t('resourcesTitle')), element('p', {}, t('resourcesIntro')),
      element('section', { className: 'legal-notice', id: 'pdf-notice' }, element('h2', {}, t('pdfNoticeTitle')), element('p', {}, t('pdfNotice'))),
      element('h2', {}, t('guides')), list(GUIDES), element('h2', {}, t('catalogue')), list(CATALOGUE),
      element('h2', {}, t('sources')), element('p', { className: 'sources' }, SOURCES)),
    siteFooter(t))
}

render()
