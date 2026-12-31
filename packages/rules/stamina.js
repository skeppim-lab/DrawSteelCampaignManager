/** Stamina, winded/dying/dead thresholds, recoveries and damage. */

export const windedValue = staminaMax => Math.floor(staminaMax / 2)
export const recoveryValue = staminaMax => Math.floor(staminaMax / 3)

/** Heroes die at the negative of their winded value; Director creatures die at 0. */
export function staminaState({ stamina, staminaMax }, isHero) {
  if (isHero ? stamina <= -windedValue(staminaMax) : stamina <= 0) return 'dead'
  if (stamina <= 0) return 'dying'
  return stamina <= windedValue(staminaMax) ? 'winded' : 'healthy'
}

/** Temporary Stamina absorbs damage first. Returns the changed fields only. */
export function applyDamage({ stamina, staminaMax, tempStamina = 0 }, amount, isHero) {
  const damage = Math.max(0, Math.trunc(amount) || 0)
  const absorbed = Math.min(tempStamina, damage)
  const floor = isHero ? -windedValue(staminaMax) : 0
  return { tempStamina: tempStamina - absorbed, stamina: Math.max(floor, stamina - (damage - absorbed)) }
}

export function applyHealing({ stamina, staminaMax }, amount) {
  return { stamina: Math.min(staminaMax, stamina + Math.max(0, Math.trunc(amount) || 0)) }
}

/** Temporary Stamina does not stack: the greater amount is kept. */
export const gainTempStamina = (current, gained) => Math.max(current, Math.max(0, Math.trunc(gained) || 0))
