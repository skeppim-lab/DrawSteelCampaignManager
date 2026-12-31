/** Controls and dialogs of the Director application. */
import { h } from '../../packages/theme/dom.js'

export { h }

export const button = (label, onclick, props = {}) => h('button', { type: 'button', onclick, ...props }, label)

export const options = entries => entries.map(([value, label]) => h('option', { value }, label))

/** Labelled form control. */
export const field = (label, control, className = '') => h('label', { class: `field ${className}` }, h('span', {}, label), control)

const decoder = value => new DOMParser().parseFromString(value, 'text/html').documentElement.textContent

/**
 * Bestiary text contains entities, <strong> potency markers and **bold** Markdown.
 * It is reduced to plain text plus bold runs.
 */
export function richText(source) {
  const parts = String(source ?? '')
    .replace(/<strong[^>]*>|<\/strong>/g, '**')
    .split('**')
  return parts.map((part, index) => {
    const text = decoder(part.replace(/<[^>]*>/g, '').replace(/^\s|\s$/g, '\u00a0')).replace(/\u00a0/g, ' ')
    return index % 2 ? h('strong', {}, text) : text
  })
}

/** Modal form. fields: [{ name, label, type, value, options, min, max, required }]. Resolves to values or null. */
export function formDialog({ title, message, fields = [], submit, cancel, danger = false }) {
  return new Promise(resolve => {
    let result = null
    const controls = fields.map(item => {
      const props = { name: item.name, required: item.required, min: item.min, max: item.max, maxlength: item.maxLength }
      const control = item.type === 'select' ? h('select', { ...props, value: item.value }, options(item.options))
        : item.type === 'textarea' ? h('textarea', { ...props, rows: 4, value: item.value })
          : item.type === 'checkbox' ? h('input', { ...props, type: 'checkbox', checked: item.value })
            : h('input', { ...props, type: item.type ?? 'text', value: item.value })
      return { item, control }
    })
    const read = ({ item, control }) => (item.type === 'checkbox' ? control.checked : item.type === 'number' ? control.valueAsNumber : control.value)
    const form = h('form', {
      onsubmit: event => {
        event.preventDefault()
        result = Object.fromEntries(controls.map(entry => [entry.item.name, read(entry)]))
        dialog.close()
      },
    },
    h('h2', {}, title), message && h('p', { class: 'muted' }, message),
    controls.map(({ item, control }) => field(item.label, control, item.type === 'checkbox' ? 'inline' : '')),
    h('div', { class: 'row end' },
      button(cancel, () => dialog.close()),
      h('button', { type: 'submit', class: danger ? 'danger' : 'primary' }, submit)))
    const dialog = h('dialog', { 'aria-label': title, onclose: () => { dialog.remove(); resolve(result) } }, form)
    document.body.append(dialog)
    dialog.showModal()
  })
}
