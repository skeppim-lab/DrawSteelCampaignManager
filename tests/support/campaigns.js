/** Sample documents. LEGACY_CAMPAIGN is a real version 1 document as "EspacioDM" stored it. */
export const LEGACY_CAMPAIGN = {
  tab: 'party',
  h: [{
    id: 'ab12cd', name: 'Kaela', player: 'Alias', cls: 'Fury', kit: 'Guardián', anc: 'Orco', lvl: 2, ch: [2, 2, -1, 0, 0], max: 30, st: 12, rmax: 10, rec: 4,
    spd: 5, stab: 2, vict: 3, xp: 7, res: 1, conds: ['Prone', 'NotACondition'], ab: [{ n: 'Golpe brutal', t: 'Action', c: '—', x: 'Daño' }, { n: 'Reacción', t: 'Triggered', c: '1 Ferocidad', x: '' }],
    notes: 'Busca a su hermana', acted: true, ren: 1, we: 2, sk: 'Climb', lg: 'Caelian',
  }],
  enc: { round: 2, malice: 6, mons: [{ id: 'zz99', mon: true, name: 'Soldado 1', st: 8, max: 20, conds: [], acted: false, lvl: '?', role: 'Brute', ev: 3, fs: 2, spd: 5, ab: [] }], bpp: 6 },
  ml: { ok: 2, ko: 1, int: 4, pat: 9 },
  lib: [{ n: 'Ejemplo: Soldado', lvl: 1, role: 'Brute', ev: 3, st: 20, spd: 5, fs: 2, ab: [{ n: 'Golpe', t: 'Action', c: '—', x: 'Plantilla' }] }],
  notes: 'Notas de campaña',
}

/** Text that would run script if any view treated data as HTML. */
export const HOSTILE_TEXT = '<img src=x onerror="window.pwned=1"><script>window.pwned=1</script>'
