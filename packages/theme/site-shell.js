/** Navigation and legal footer shared by the Director application and the resources page. */
const LINKS = [['home', '/'], ['director', '/apps/director/'], ['manual', '/monsters'], ['resources', '/apps/resources/']]

function element(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

export function siteNav({ t, current, onSwitchLanguage }) {
  const nav = element('nav', { className: 'site-nav' }, element('span', { className: 'brand' }, 'Monster Manual · skeppim'))
  nav.setAttribute('aria-label', 'Monster Manual')
  for (const [key, href] of LINKS) {
    const link = element('a', { href }, t(key))
    if (key === current) link.setAttribute('aria-current', 'page')
    nav.append(link)
  }
  nav.append(element('button', { type: 'button', id: 'language-switch', onclick: onSwitchLanguage }, t('switchLanguage')))
  return nav
}

export const siteFooter = t => element('footer', { className: 'site-footer' },
  element('p', {}, t('legalLocal')), element('p', { lang: 'en' }, t('legalLicense')))
