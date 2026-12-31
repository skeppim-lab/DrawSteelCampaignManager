/** Interface language, shared with the Monster Manual through the same storage key. */
const STORAGE_KEY = 'drawsteel-locale'
export const LOCALES = Object.freeze(['es', 'en'])

export function getLocale() {
  try { return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'es' }
  catch { return 'es' } // Storage can be disabled by browser policy; Spanish is the default.
}

export function setLocale(locale) {
  try { localStorage.setItem(STORAGE_KEY, locale) }
  catch (error) { console.warn('The language preference could not be saved.', error) }
}

/** messages: { key: [spanish, english] }. Unknown keys throw, so typos cannot reach the user. */
export function createTranslator(messages, locale) {
  const column = LOCALES.indexOf(locale)
  return (key, values = {}) => {
    if (!Object.hasOwn(messages, key)) throw new Error(`Missing translation: ${key}`)
    return messages[key][column].replace(/\{(\w+)\}/g, (_, name) => String(values[name]))
  }
}
