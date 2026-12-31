/** User journeys of the Director application in a real browser. */
import assert from 'node:assert/strict'
import { after, afterEach, before, beforeEach, describe, it } from 'node:test'
import { startServer } from '../support/app-server.js'
import { launchBrowser } from '../support/browser.js'
import { directorPage } from '../support/director-page.js'

let server, browser, page, director
before(async () => { [server, browser] = await Promise.all([startServer(), launchBrowser()]) })
after(async () => { await browser?.close(); await server?.close() })
beforeEach(async () => {
  page = await browser.openPage()
  director = directorPage(page, server.url)
  await director.open()
})
afterEach(() => assert.deepEqual(page.log.errors, []))

describe('FR-CMP and FR-HRL Director application', () => {
  it('runs a whole battle: prepare, fight, next round, end', async () => {
    await director.addHero('Kaela', 'Fury', 30)
    await director.addHero('Thorne', 'Conduit', 24)
    await director.addMonster('goblin-warrior', 'goblin warrior', 2)
    await director.tab('battle')
    assert.equal(await page.text('#difficulty'), 'Fácil')
    await page.click('#start-battle')
    await page.waitFor("document.querySelector('#malice').textContent === '3'")

    await page.click('.foe [data-action=damage]')
    await page.waitFor("document.querySelector('.foe .figure').textContent === '10/15'")
    await page.click('.hero .chip', 'Dazed')
    await page.waitFor("document.querySelector('.hero .chip[aria-pressed=true]')?.textContent === 'Dazed'")
    await page.click('#next-round')
    await page.waitFor("document.querySelector('#malice').textContent === '7'")

    await page.click('#end-battle')
    await director.submit()
    assert.deepEqual(await director.stored('[campaign.encounter.creatures.length, campaign.heroes[0].victories, campaign.heroes[0].conditions.length]'), [0, 1, 0])
  })

  it('does not lose the click when a field is still being edited', async () => {
    await director.addHero('Kaela')
    await director.addMonster('goblin-warrior', 'goblin warrior')
    await director.tab('party')
    await page.type('.hero [data-field=name]', 'Renamed')
    await page.click('.hero .chip', 'Prone')
    await page.waitFor("document.querySelector('.hero .chip[aria-pressed=true]')")
    assert.deepEqual(await director.stored('[campaign.heroes[0].name, campaign.heroes[0].conditions]'), ['Renamed', ['Prone']])
  })

  it('does not lose the second of two quick clicks', async () => {
    // The second press starts before the page has finished with the first one, as on a busy computer.
    const [duringPress, afterRelease] = await page.evaluate(`(async () => {
      const control = document.querySelector('#add-hero')
      const send = type => control.dispatchEvent(new PointerEvent(type, { bubbles: true }))
      const pause = () => new Promise(resolve => setTimeout(resolve, 50))
      send('pointerdown'); send('pointerup'); document.querySelector('[data-tab=party]').click(); send('pointerdown')
      await pause(); const duringPress = control.isConnected
      send('pointerup'); await pause(); return [duringPress, control.isConnected] })()`)
    assert.equal(duringPress, true, 'the pressed button was replaced')
    assert.equal(afterRelease, false, 'the pending drawing was not done')
  })

  it('keeps the keyboard focus while the search results change', async () => {
    await director.tab('monsters')
    await page.type('#monster-search', 'dragon')
    await page.waitFor("document.querySelector('.grid h3')?.textContent.includes('Dragon')")
    assert.equal(await page.evaluate('document.activeElement.id'), 'monster-search')
  })

  it('shows Malice features of the monsters in play and pays for them', async () => {
    await director.addHero('Kaela')
    await director.addMonster('goblin-warrior', 'goblin warrior')
    await director.tab('battle')
    await page.click('#start-battle')
    await page.click('summary', 'Rasgos de Malicia')
    await page.click('[aria-label="Aumentar Malicia"]')
    await page.click('.ability button', 'Gastar 3')
    await page.waitFor("document.querySelector('#malice').textContent === '0'")
  })

  it('sends the monsters linked to a place to the battle', async () => {
    await director.tab('world')
    await page.click('#add-entry')
    await page.type('dialog [name=name]', 'Goblin camp')
    await page.type('dialog [name=secrets]', 'The chief is a spy')
    await director.submit()
    assert.equal(await page.evaluate("document.querySelector('.world details').open"), false)
    await page.click('[data-action=link-monster]')
    await page.choose('dialog [name=id]', 'goblin-monarch')
    await director.submit()
    await page.click('[data-action=prepare-battle]')
    await page.waitFor("document.querySelector('.foe h3')?.textContent === 'Goblin Monarch'")
  })

  it('rolls dice, tracks a montage and resolves an argument', async () => {
    await director.tab('scenes')
    await page.click('#roll')
    assert.match(await page.text('#roll-result'), /Nivel [123]/)
    await page.click('[data-card=montage] [aria-label^="Aumentar Éxitos"]')
    assert.match(await page.text('#montage-outcome'), /En curso/)
    await page.click('#apply-argument')
    await page.waitFor("document.querySelector('[data-track=interest]').textContent === '3'")
  })

  it('undoes a removal', async () => {
    await director.addHero('Kaela')
    await page.click('.hero button', 'Eliminar')
    await director.submit()
    await page.waitFor("!document.querySelector('.card.hero')")
    await page.click('#undo')
    await page.waitFor("document.querySelector('.card.hero')")
  })

  it('manages several campaigns without mixing them', async () => {
    const row = name => `[data-campaign="${name}"]`
    await director.addHero('Kaela')
    await director.tab('campaign')
    await page.type('#campaign-name', 'Vasloria')
    await page.click('#new-campaign')
    await page.type('dialog [name=name]', 'Capital')
    await director.submit()
    assert.deepEqual(await director.stored('[campaign.name, campaign.heroes.length]'), ['Capital', 0])
    assert.equal(await page.evaluate("document.querySelector('#undo').disabled"), true, 'undo must not cross campaigns')

    await page.click(`${row('Vasloria')} [data-action=duplicate]`)
    await page.waitFor(`document.querySelector('${row('Vasloria (copia)')}.current')`)
    await director.addHero('Thorne')
    await director.tab('campaign')
    await page.click(`${row('Vasloria')} [data-action=open-campaign]`)
    assert.deepEqual(await director.stored('campaign.heroes.map(hero => hero.name)'), ['Kaela'])
    await director.open()
    assert.equal(await page.text('h1'), 'Vasloria')

    await director.tab('campaign')
    await page.click(`${row('Vasloria')} [data-action=delete-campaign]`)
    await director.submit()
    await page.waitFor("document.querySelectorAll('.library li').length === 2")
    assert.equal(await page.text('h1'), 'Vasloria (copia)')
  })

  it('brings a retainer into the party and the battle, beside their mentor', async () => {
    await director.tab('monsters')
    await page.choose('[data-filter=organization]', 'Retainer')
    await page.waitFor("document.querySelector('#monster-count').textContent.includes('21')")
    assert.equal(await page.evaluate("document.querySelector('[data-action=add-retainer]').disabled"), true, 'there is no hero yet')
    await director.addHero('Kaela')
    await director.tab('monsters')
    await page.click('[data-card=goblin-guide] [data-action=add-retainer]')
    await director.submit()
    await director.tab('party')
    await page.choose('.hero [data-field=level]', 4)
    await page.waitFor("document.querySelector('.retainer .figure')?.textContent === '48/48'")
    await director.tab('battle')
    await page.click('.retainer [data-action=damage]')
    await page.waitFor("document.querySelector('.retainer .figure').textContent === '43/48'")
    await page.click('.retainer summary')
    await page.waitFor("document.querySelector('.retainer').textContent.includes('Weaving Knives')")
    assert.equal(await page.evaluate("document.querySelector('.retainer').textContent.includes('Poison Blade')"), false, 'level 10 is not reached')
    await director.tab('party')
    await page.click('.retainer [data-action=dismiss-retainer]')
    await page.click('[data-action=choose-retainer]')
    await page.choose('dialog [name=id]', 'human-warrior')
    await director.submit()
    await page.waitFor("document.querySelector('.retainer h4')?.textContent === 'Human Warrior'")
  })

  it('keeps house rules and turns them on and off', async () => {
    await director.tab('rules')
    await page.click('#add-rule')
    await page.type('dialog [name=title]', 'Heroic last stand')
    await page.type('dialog [name=text]', 'A dying hero gains an edge.')
    await director.submit()
    await page.click('[data-action=toggle-rule]')
    await page.waitFor("document.querySelector('.card.rule.off')")
    assert.deepEqual(await director.stored('campaign.houseRules.map(({ title, active, shared }) => [title, active, shared])'), [['Heroic last stand', false, false]])
  })

  it('switches the whole interface to English and remembers it', async () => {
    await page.click('#language-switch')
    assert.equal(await page.text('[data-tab=battle]'), 'Battle')
    await director.open()
    assert.equal(await page.text('[data-tab=party]'), 'Party')
    assert.equal(await page.evaluate('document.documentElement.lang'), 'en')
  })

  it('fits a phone-sized window without horizontal scrolling', async () => {
    await director.addHero('Kaela')
    await director.addMonster('goblin-warrior', 'goblin warrior')
    await page.resize(390, 800)
    for (const tab of ['battle', 'party', 'monsters', 'world', 'scenes', 'rules', 'campaign']) {
      await director.tab(tab)
      await page.waitFor(`document.querySelector('[data-tab=${tab}]').getAttribute('aria-selected') === 'true'`)
      assert.ok(await page.evaluate('document.documentElement.scrollWidth <= innerWidth'), tab)
    }
  })
})
