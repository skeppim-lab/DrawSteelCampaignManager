import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { createTranslator } from '../../packages/i18n/locale.js'
import { messages } from '../../packages/i18n/messages.js'
import { projectRoot } from '../support/app-server.js'

const read = file => fs.readFileSync(path.join(projectRoot, file), 'utf8')
const tokens = Object.fromEntries([...read('packages/theme/tokens.css').matchAll(/--ds-([\w-]+):\s*(#[0-9a-f]{6})/g)].map(([, name, value]) => [name, value]))

const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16) / 255).map(value => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (first, second) => {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

describe('NFR-UI-1 one accessible palette', () => {
  it('meets WCAG AA for every text and background pair in use', () => {
    const pairs = [
      ['ink', 'parchment'], ['ink', 'surface'], ['ink', 'surface-sunken'], ['ink-muted', 'parchment'], ['ink-muted', 'surface'], ['ink-muted', 'surface-sunken'],
      ['on-forest', 'forest'], ['on-forest', 'forest-deep'], ['on-ember', 'ember-strong'], ['on-ember', 'ember-deep'], ['on-ember', 'blood'],
      ['ember-strong', 'surface'], ['ember-strong', 'surface-sunken'], ['moss', 'surface'], ['gold', 'surface'], ['blood', 'surface'], ['blood', 'surface-sunken'],
    ]
    for (const [text, background] of pairs) assert.ok(contrast(tokens[text], tokens[background]) >= 4.5, `${text} on ${background}: ${contrast(tokens[text], tokens[background]).toFixed(2)}`)
  })
  it('is the only source of colours of the Director and resources styles', () => {
    for (const file of ['packages/theme/base.css', 'apps/director/director.css', 'apps/player/player.css', 'apps/resources/resources.css']) {
      assert.deepEqual(read(file).match(/#[0-9a-f]{3,6}\b/gi) ?? [], [], file)
    }
  })
  it('is shared by the Monster Manual', () => {
    const manual = read('apps/monster-manual/src/assets/design-tokens.css')
    for (const name of ['ember', 'ember-strong', 'ember-deep', 'forest', 'forest-deep']) assert.ok(manual.includes(tokens[name]), name)
    assert.doesNotMatch(manual + read('apps/monster-manual/src/assets/base.css'), /prefers-color-scheme/)
  })
})

describe('NFR-UI-2 two complete languages', () => {
  it('has a Spanish and an English text for every key, with the same placeholders', () => {
    const placeholders = text => (text.match(/\{\w+\}/g) ?? []).sort()
    for (const [key, texts] of Object.entries(messages)) {
      assert.equal(texts.length, 2, key)
      assert.ok(texts.every(text => text.length > 0), key)
      assert.deepEqual(placeholders(texts[0]), placeholders(texts[1]), key)
    }
  })
  it('fails loudly for an unknown key', () => assert.throws(() => createTranslator(messages, 'es')('nope'), /Missing translation/))
})
