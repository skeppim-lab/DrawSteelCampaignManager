/** Power rolls: 2d10 + modifier, resolved into tiers. */

/** Uniform d10 from the platform CSPRNG (rejection sampling avoids modulo bias). */
export function rollD10() {
  const byte = new Uint8Array(1)
  do { globalThis.crypto.getRandomValues(byte) } while (byte[0] >= 250)
  return (byte[0] % 10) + 1
}

/**
 * Resolve a power roll.
 * One net edge/bane is worth +2/-2. A double edge/bane adds nothing but shifts the tier.
 * A natural 19 or 20 is always tier 3.
 */
export function resolvePowerRoll({ dice, modifier = 0, edges = 0, banes = 0 }) {
  const net = Math.min(2, Math.max(0, edges)) - Math.min(2, Math.max(0, banes))
  const natural = dice[0] + dice[1]
  const total = natural + modifier + (Math.abs(net) === 1 ? net * 2 : 0)
  let tier = total <= 11 ? 1 : total <= 16 ? 2 : 3
  if (net === 2) tier = Math.min(3, tier + 1)
  if (net === -2) tier = Math.max(1, tier - 1)
  const naturalHigh = natural >= 19
  if (naturalHigh) tier = 3
  return { dice: [...dice], natural, total, tier, net, naturalHigh }
}
