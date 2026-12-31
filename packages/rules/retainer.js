/** Retainers: allies that fight beside one hero, their mentor, and advance with them. */

export const RETAINER = 'Retainer'
export const RETAINER_RECOVERIES = 6
const STAMINA_PER_LEVEL = 9

/** A retainer keeps a higher starting level until the mentor passes it. */
export const retainerLevel = (baseLevel, mentorLevel) => Math.max(baseLevel, mentorLevel)
export const retainerStamina = (baseStamina, baseLevel, level) => baseStamina + STAMINA_PER_LEVEL * (level - baseLevel)

/** Levels gained after the starting one: benefits of earlier levels are already in the stat block. */
const gained = (baseLevel, level) => Array.from({ length: Math.max(0, level - baseLevel) }, (_, index) => baseLevel + 1 + index)

export function retainerBenefits(baseLevel, level) {
  const levels = gained(baseLevel, level)
  const count = test => levels.filter(test).length
  return {
    freeStrike: 2 * count(item => item % 3 === 0),
    /** Extra damage of the signature ability by tier. */
    signature: [count(item => item % 2 === 0), levels.length, levels.length],
    /** Characteristic increases; the player chooses which one, except at level 5. */
    characteristics: [[2, 'one', 2], [5, 'all', 3], [8, 'one', 4]].filter(([item]) => levels.includes(item)).map(([item, which, maximum]) => ({ level: item, which, maximum })),
  }
}

/** Stat block of a catalogue retainer at a level. Characteristics are not changed because the player chooses them. */
export function retainerAtLevel(monster, level) {
  const { freeStrike, signature } = retainerBenefits(monster.level, level)
  const improve = (text, bonus) => text?.replace(/^\d+/, damage => String(Number(damage) + bonus))
  return {
    ...monster, level, stamina: retainerStamina(monster.stamina, monster.level, level), freeStrike: monster.freeStrike + freeStrike,
    items: monster.items.map(item => (item.ability_type !== 'Signature Ability' ? item : {
      ...item, effects: item.effects.map(effect => (effect.roll
        ? { ...effect, tier1: improve(effect.tier1, signature[0]), tier2: improve(effect.tier2, signature[1]), tier3: improve(effect.tier3, signature[2]) } : effect)),
    })),
    advancement: monster.advancement.filter(ability => ability.level <= level),
  }
}
