import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { translateText } from '../public/locale.js'

describe('site language translations', () => {
  it('translates the main navigation in both directions', () => {
    expect(translateText('Guías y PDFs', 'en')).toBe('Guides & PDFs')
    expect(translateText('Guides & PDFs', 'es')).toBe('Guías y PDFs')
    expect(translateText('Monstruos', 'en')).toBe('Browse Monsters')
    expect(translateText('Encuentros', 'en')).toBe('Encounters')
    expect(translateText('Encounters', 'es')).toBe('Encuentros')
    expect(translateText('Accesos adicionales', 'en')).toBe('More tools')
    expect(translateText('Abrir espacio', 'en')).toBe('Open DM space')
    expect(translateText('Skip to main content', 'es')).toBe('Ir al contenido principal')
    expect(translateText('Agilidad', 'en')).toBe('Agility')
    expect(translateText('Niveles 1–2', 'en')).toBe('Levels 1–2')
    expect(translateText('Guías de Draw Steel', 'en')).toBe('Draw Steel Guides')
  })

  it('translates changing party counts and keeps surrounding whitespace', () => {
    expect(translateText('Grupo (4)', 'en')).toBe('Party (4)')
    expect(translateText('Party (2)', 'es')).toBe('Grupo (2)')
    expect(translateText('  Biblioteca  ', 'en')).toBe('  Library  ')
  })

  it('leaves monster names and unknown user content untouched', () => {
    expect(translateText('Goblin Hexer', 'es')).toBe('Goblin Hexer')
    expect(translateText('My custom ability', 'es')).toBe('My custom ability')
  })

  it('keeps correctly encoded Spanish interface text intact', () => {
    expect(translateText('EspacioDM · Draw Steel', 'es')).toBe('EspacioDM · Draw Steel')
    expect(translateText('Habilidades', 'en')).toBe('Abilities')
    expect(translateText('Activo', 'en')).toBe('Active')
    expect(translateText('Active', 'es')).toBe('Activo')
  })

  it('keeps the fixed static pages free of common mojibake markers', () => {
    for (const relativePath of ['../../../director-v1/index.html', '../../../recursos.html']) {
      const source = readFileSync(new URL(relativePath, import.meta.url), 'utf8')
      expect(source).not.toMatch(/[\u00c3\u00c2\u00e2]/u)
    }
  })
})
