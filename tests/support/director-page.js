/** Actions a Director performs on screen, shared by the browser tests. */
export function directorPage(page, url) {
  const submit = async () => {
    await page.click('dialog button[type=submit]')
    await page.waitFor("!document.querySelector('dialog')")
  }
  /** Evaluates an expression with the open campaign, as it is saved in the browser. */
  const stored = expression => page.evaluate(`(() => {
    const active = localStorage.getItem('drawsteel.active-campaign')
    const key = Object.keys(localStorage).find(item => item === 'drawsteel.campaign.' + active) ?? Object.keys(localStorage).find(item => item.startsWith('drawsteel.campaign.campaign-'))
    const campaign = JSON.parse(localStorage.getItem(key)); return ${expression} })()`)
  return {
    submit, stored,
    open: async () => { await page.goto(`${url}/apps/director/`); await page.waitFor("document.querySelector('.tabs')") },
    tab: name => page.click(`[data-tab=${name}]`),
    async addHero(name, className = 'Fury', staminaMax = 30) {
      await page.click('[data-tab=party]')
      await page.click('#add-hero')
      await page.type('dialog [name=name]', name)
      await page.choose('dialog [name=className]', className)
      await page.type('dialog [name=staminaMax]', staminaMax)
      await submit()
    },
    async addMonster(id, search, count) {
      await page.click('[data-tab=monsters]')
      await page.type('#monster-search', search)
      await page.click(`[data-card="${id}"] [data-action=add-to-battle]`)
      if (count) await page.type('dialog [name=count]', count)
      await submit()
    },
  }
}
