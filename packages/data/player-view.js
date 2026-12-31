/** What the players may see. The only bridge between a campaign and the player screen. */
import { minionsAlive, staminaState } from '../rules/index.js'

/**
 * Builds a new document field by field. Anything not named here stays with the Director, so a field
 * added to the campaign later is private until someone decides otherwise. Never copy whole objects.
 */
export function createPlayerView({ name, heroTokens, heroes, retainers, encounter, world, houseRules, playerScreen }) {
  const { active } = encounter
  const health = target => ({ stamina: target.stamina, staminaMax: target.staminaMax, tempStamina: target.tempStamina })
  const ally = target => ({ name: target.name, health: health(target), state: staminaState(target, true), conditions: [...target.conditions], recoveries: target.recoveries })
  const retainerOf = hero => retainers.find(retainer => retainer.mentorId === hero.id)
  return {
    name, heroTokens, active,
    round: active ? encounter.round : 0,
    firstSide: active ? encounter.firstSide : '',
    malice: active && playerScreen.malice ? encounter.malice : null,
    heroes: heroes.map(hero => ({
      ...ally(hero), className: hero.className, level: hero.level, resource: hero.resource, retainer: retainerOf(hero) ? ally(retainerOf(hero)) : null, recoveriesMax: hero.recoveriesMax, acted: hero.acted,
    })),
    // Before the battle starts the Director is still preparing it.
    foes: (active ? encounter.creatures : []).filter(creature => !creature.hidden).map(creature => ({
      name: creature.name, health: playerScreen.exactStamina ? health(creature) : null, state: staminaState(creature, false),
      minions: creature.squadSize ? minionsAlive(creature.stamina, creature.staminaMax / creature.squadSize) : 0,
      conditions: [...creature.conditions], acted: creature.acted,
    })),
    world: world.filter(entry => entry.shared).map(entry => ({ type: entry.type, name: entry.name, description: entry.description })),
    houseRules: houseRules.filter(rule => rule.active && rule.shared).map(rule => ({ title: rule.title, text: rule.text })),
  }
}
