/** Closed vocabularies of the Draw Steel rules used across the application. */

/** Hero classes and the Heroic Resource each one uses. */
export const CLASS_RESOURCES = Object.freeze({
  Beastheart: 'Ferocity',
  Censor: 'Wrath',
  Conduit: 'Piety',
  Elementalist: 'Essence',
  Fury: 'Ferocity',
  Null: 'Discipline',
  Shadow: 'Insight',
  Summoner: 'Essence',
  Tactician: 'Focus',
  Talent: 'Clarity',
  Troubadour: 'Drama',
})
export const CLASSES = Object.freeze(Object.keys(CLASS_RESOURCES))

export const CHARACTERISTICS = Object.freeze(['might', 'agility', 'reason', 'intuition', 'presence'])

export const CONDITIONS = Object.freeze([
  'Bleeding', 'Dazed', 'Frightened', 'Grabbed', 'Prone', 'Restrained', 'Slowed', 'Taunted', 'Weakened',
])

export const ANCESTRIES = Object.freeze([
  'Devil', 'Dragon Knight', 'Dwarf', 'Hakaan', 'High Elf', 'Human', 'Memonek', 'Orc', 'Polder',
  'Revenant', 'Time Raider', 'Wode Elf',
])

export const KITS = Object.freeze([
  'Arcane Archer', 'Battlemind', 'Boren', 'Cloak and Dagger', 'Corven', 'Dual Wielder', 'Guisarmier', 'Martial Artist',
  'Mountain', 'Panther', 'Pugilist', 'Raden', 'Raider', 'Ranger', 'Rapid-Fire', 'Retiarius', 'Shining Armor',
  'Sniper', 'Spellsword', 'Stick and Robe', 'Swashbuckler', 'Sword and Board', 'Vuken', 'Warrior Priest', 'Whirlwind',
])

export const ORGANIZATIONS = Object.freeze(['Minion', 'Horde', 'Platoon', 'Elite', 'Leader', 'Solo'])

export const ROLES = Object.freeze([
  'Ambusher', 'Artillery', 'Brute', 'Controller', 'Defender', 'Harrier', 'Hexer', 'Mount', 'Support',
])

export const ABILITY_TYPES = Object.freeze([
  'Main action', 'Maneuver', 'Triggered action', 'Free triggered action', 'Villain action', 'Feature',
])
