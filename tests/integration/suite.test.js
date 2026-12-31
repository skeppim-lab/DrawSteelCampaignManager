/** Director application, Monster Manual, storage and server working together in a real browser. */
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { after, before, beforeEach, describe, it } from 'node:test'
import { createCampaign, createHero, parseCampaign, serializeCampaign } from '../../packages/data/index.js'
import { startServer } from '../support/app-server.js'
import { launchBrowser } from '../support/browser.js'
import { HOSTILE_TEXT, LEGACY_CAMPAIGN } from '../support/campaigns.js'
import { directorPage } from '../support/director-page.js'

let server, browser, page, director, folder, downloads
before(async () => {
  folder = await fs.mkdtemp(path.join(os.tmpdir(), 'drawsteel-files-'));
  [server, browser] = await Promise.all([startServer(), launchBrowser()])
})
after(async () => {
  await browser?.close()
  await server?.close()
  await fs.rm(folder, { recursive: true, force: true })
})
beforeEach(async () => {
  downloads = await fs.mkdtemp(path.join(folder, 'downloads-'))
  page = await browser.openPage(downloads)
  director = directorPage(page, server.url)
})

/** Opens the origin on a page without scripts, to prepare the storage before the application starts. */
const store = async entries => {
  await page.goto(`${server.url}/health`)
  for (const [key, value] of Object.entries(entries)) await page.evaluate(`localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(value)})`)
}
const importFile = async (name, content) => {
  const file = path.join(folder, name)
  await fs.writeFile(file, content)
  await director.tab('campaign')
  await page.upload('#import-file', file)
}
/** Path of the file this test downloaded. While a download runs, the browser keeps an empty file with its name. */
const downloaded = async extension => {
  for (let attempt = 0; attempt < 400; attempt++) {
    for (const name of await fs.readdir(downloads)) {
      const file = path.join(downloads, name)
      if (name.endsWith(extension) && (await fs.stat(file)).size > 0) return file
    }
    await new Promise(resolve => setTimeout(resolve, 25))
  }
  throw new Error(`No ${extension} file was downloaded. ${page.log.errors.join('\n')}`)
}

describe('NFR-PRV no connection to the internet', () => {
  it('requests nothing outside this computer on any page, and links nowhere else', async () => {
    for (const pathname of ['/', '/monsters', '/monster/goblin-warrior', '/malice/goblin-malice', '/encounter-builder', '/my-monsters', '/my-encounters', '/monster/create', '/about', '/apps/director/', '/apps/player/', '/apps/resources/']) {
      await page.goto(server.url + pathname)
      await page.waitFor("document.body.innerText.length > 100")
      assert.deepEqual(await page.evaluate("[...document.querySelectorAll('a[href]')].map(link => link.href).filter(href => new URL(href).origin !== location.origin)"), [], pathname)
      assert.match(await page.evaluate('document.body.innerText'), /independent product published under the DRAW STEEL Creator License|producto independiente publicado bajo la licencia/, pathname)
    }
    const external = page.log.requests.filter(url => !url.startsWith(server.url) && !/^(data|blob):/.test(url))
    assert.deepEqual(external, [])
    assert.deepEqual(page.log.errors, [])
  })
  it('makes the browser block a request to another host even if some code tried it', async () => {
    await director.open()
    assert.equal(await page.evaluate("fetch('https://example.com/').then(() => 'sent', () => 'blocked')"), 'blocked')
  })
  it('shows the authorship notice next to the PDFs', async () => {
    await page.goto(`${server.url}/apps/resources/`)
    assert.match(await page.text('#pdf-notice'), /no son obra del responsable/)
  })
})

describe('FR-DAT-2 upgrade of an existing campaign', () => {
  it('opens a version 1 campaign, saves it as version 2 and keeps the original', async () => {
    await store({ dsdir: JSON.stringify(LEGACY_CAMPAIGN) })
    await director.open()
    await page.waitFor("document.querySelector('.notice')?.textContent.includes('actualizado')")
    assert.deepEqual(await director.stored('[campaign.schemaVersion, campaign.heroes[0].name]'), [4, 'Kaela'])
    assert.equal(await page.evaluate("JSON.parse(localStorage.getItem('dsdir')).h[0].name"), 'Kaela')
  })
  it('moves the single campaign of version 3.0.0 into the library', async () => {
    const { updatedAt, retainers, houseRules, playerScreen, ...version2 } = createCampaign({ name: 'Vasloria', heroes: [createHero({ name: 'Kaela' })], schemaVersion: 2 })
    await store({ 'drawsteel.campaign': JSON.stringify(version2) })
    await director.open()
    await director.addHero('Thorne')
    assert.deepEqual(await director.stored('[campaign.name, campaign.schemaVersion, campaign.heroes.length]'), ['Vasloria', 4, 2])
    assert.equal(await page.evaluate("localStorage.getItem('drawsteel.campaign')"), null)
  })
  for (const [title, content] of [['damaged', '{broken'], ['newer', JSON.stringify({ ...createCampaign(), schemaVersion: 99 })]]) {
    it(`never overwrites a ${title} campaign and lets the Director rescue it`, async () => {
      await store({ 'drawsteel.campaign.x': content, 'drawsteel.active-campaign': 'x' })
      await director.open()
      await director.addHero('New')
      assert.equal(await page.evaluate("localStorage.getItem('drawsteel.campaign.x')"), content)
      await director.tab('campaign')
      await page.click('[data-card=x] [data-action=rescue]')
      assert.equal(await fs.readFile(await downloaded('.campaign.json'), 'utf8'), content)
    })
  }
})

describe('FR-PLS player screen', () => {
  const HIDDEN_TEXT = 'TOPSECRET'
  it('follows the battle live in a second window and never receives a secret', async () => {
    await director.open()
    const campaign = createCampaign({
      name: 'Vasloria', notes: HIDDEN_TEXT, heroes: [createHero({ name: 'Kaela', player: HIDDEN_TEXT, notes: HIDDEN_TEXT })],
      world: [
        { id: 'world-1', type: 'place', status: 'active', name: 'Old tower', description: 'Ruins by the river', secrets: HIDDEN_TEXT, monsterIds: ['goblin-monarch'], shared: true },
        { id: 'world-2', type: 'npc', status: 'active', name: HIDDEN_TEXT, description: HIDDEN_TEXT, secrets: HIDDEN_TEXT, monsterIds: [], shared: false },
      ],
      houseRules: [{ id: 'rule-1', title: 'Flanking', text: 'As published', active: true, shared: true }, { id: 'rule-2', title: HIDDEN_TEXT, text: HIDDEN_TEXT, active: true, shared: false }],
    })
    campaign.negotiation.motivations = HIDDEN_TEXT
    await importFile('player.json', serializeCampaign(campaign))
    await page.waitFor("document.querySelector('.notice')?.textContent.includes('importada')")
    await director.addMonster('goblin-warrior', 'goblin warrior', 2)

    const screen = await browser.openPage(null, page)
    await screen.goto(`${server.url}/apps/player/`)
    await screen.waitFor("document.querySelector('#world')?.textContent.includes('Old tower')")
    assert.equal(await screen.evaluate("document.querySelector('#foes')"), null, 'the battle is still being prepared')

    await director.tab('battle')
    await page.click('#start-battle')
    await screen.waitFor("document.querySelectorAll('#foes .card').length === 2")
    await page.click('.foe [data-action=hide]')
    await screen.waitFor("document.querySelectorAll('#foes .card').length === 1")
    await page.type('.hero .amount', 15)
    await page.click('.hero [data-action=damage]')
    await screen.waitFor("document.querySelector('#heroes .figure').textContent === '6/21'")
    assert.equal(await screen.evaluate("document.querySelector('#foes .figure')"), null, 'enemy numbers are private by default')
    assert.equal(await screen.evaluate("document.querySelector('#malice')"), null)
    await director.tab('campaign')
    await page.click('[data-option=malice]')
    await screen.waitFor("document.querySelector('#malice')?.textContent === '2'")

    const received = await screen.evaluate("document.documentElement.outerHTML + localStorage.getItem('drawsteel.player-screen')")
    assert.doesNotMatch(received, /TOPSECRET|goblin-monarch/)
    assert.equal(await screen.evaluate("document.querySelectorAll('a, button').length"), 0)
    assert.deepEqual([...page.log.errors, ...screen.log.errors], [])
  })
  it('opens from the Director application', async () => {
    await director.open()
    await page.evaluate("window.open = (...args) => { window.opened = args; return {} }")
    await page.click('#open-player-screen')
    assert.equal(await page.evaluate('window.opened[0]'), '/apps/player/')
  })
})

describe('FR-CMP backup and restore', () => {
  it('exports a file that restores the same campaign after erasing everything', async () => {
    await director.open()
    await director.addHero('Kaela')
    await director.tab('campaign')
    await page.type('#campaign-name', 'Vasloria')
    await page.click('#export')
    const file = await downloaded('.campaign.json')
    const content = await fs.readFile(file, 'utf8')
    assert.equal(parseCampaign(content).campaign.heroes[0].name, 'Kaela')

    await page.click('#erase')
    await director.submit()
    await page.waitFor('localStorage.length === 0')
    await importFile('restore.json', content)
    await page.waitFor("document.querySelector('.notice')?.textContent.includes('importada')")
    assert.deepEqual(await director.stored('[campaign.name, campaign.heroes[0].name]'), ['Vasloria', 'Kaela'])
  })
  it('refuses a damaged file and keeps the current campaign', async () => {
    await director.open()
    await director.addHero('Kaela')
    await importFile('bad.json', JSON.stringify({ ...createCampaign(), heroes: [{ id: 'x' }] }))
    await page.waitFor("document.querySelector('.notice')?.textContent.includes('no válidos')")
    assert.equal(await director.stored('campaign.heroes[0].name'), 'Kaela')
  })
})

describe('NFR-SEC hostile content', () => {
  it('shows imported campaign text as text in every tab', async () => {
    const ability = { name: HOSTILE_TEXT.slice(0, 120), type: 'Maneuver', cost: '<b>1</b>', text: HOSTILE_TEXT }
    const campaign = createCampaign({
      name: HOSTILE_TEXT, notes: HOSTILE_TEXT, heroes: [createHero({ name: HOSTILE_TEXT.slice(0, 80), abilities: [ability] })],
      world: [{ id: 'world-1', type: 'npc', status: 'active', name: HOSTILE_TEXT, description: HOSTILE_TEXT, secrets: HOSTILE_TEXT, monsterIds: ['unknown-monster'], shared: true }],
      houseRules: [{ id: 'rule-1', title: HOSTILE_TEXT, text: HOSTILE_TEXT, active: true, shared: true }],
      customMonsters: [{ id: 'custom-1', name: HOSTILE_TEXT, level: 1, role: '', organization: '', ev: 1, stamina: 1, speed: 1, stability: 0, freeStrike: 0, abilities: [ability] }],
    })
    await director.open()
    await importFile('hostile.json', serializeCampaign(campaign))
    await page.waitFor("document.querySelector('.notice')?.textContent.includes('importada')")
    for (const tab of ['battle', 'party', 'monsters', 'world', 'scenes', 'rules', 'campaign']) {
      await director.tab(tab)
      await page.waitFor(`document.querySelector('[data-tab=${tab}]').getAttribute('aria-selected') === 'true'`)
      assert.equal(await page.evaluate("document.querySelectorAll('#app img, #app script').length"), 0, tab)
    }
    assert.equal(await page.evaluate('window.pwned'), undefined)
    await page.goto(`${server.url}/apps/player/`)
    await page.waitFor("document.querySelector('#house-rules')")
    assert.equal(await page.evaluate("document.querySelectorAll('body img, body script').length + (window.pwned ?? 0)"), 0)
    assert.deepEqual(page.log.errors, [])
  })
  it('removes active content from monsters stored in the Monster Manual', async () => {
    const monster = {
      id: 'custom-evil', name: 'Evil', level: 1, ev: 1, role: 'Brute', organization: 'Elite', keywords: [], size: '1M', speed: 5, stamina: 10, stability: 0, freeStrike: 1, isCustom: true, withCaptain: HOSTILE_TEXT,
      characteristics: { might: 0, agility: 0, reason: 0, intuition: 0, presence: 0 }, movementTypes: ['fly'],
      items: [{ type: 'ability', name: 'Bite', keywords: [], usage: 'Main action', distance: 'Melee 1', target: 'One creature', effects: [{ roll: '2d10', tier1: HOSTILE_TEXT, tier2: '<strong>Harmless</strong>', tier3: 'x' }, { effect: HOSTILE_TEXT }] }],
    }
    await store({ customMonsters: JSON.stringify({ 'custom-evil': monster }) })
    await page.goto(`${server.url}/monster/custom-evil`)
    await page.waitFor("document.body.innerText.includes('Bite')")
    assert.equal(await page.evaluate("document.querySelectorAll('[onerror]').length + (window.pwned ?? 0)"), 0)
    assert.equal(await page.evaluate("[...document.querySelectorAll('strong')].some(item => item.textContent === 'Harmless')"), true)

    // The same monster is offered by the Director's bestiary and can fight.
    await director.open()
    await director.addMonster('custom-evil', 'evil')
    await director.tab('battle')
    await page.waitFor("document.querySelector('.foe h3')?.textContent === 'Evil'")
    assert.deepEqual(page.log.errors, [])
  })
})

describe('Monster Manual under the security policy', () => {
  it('still exports a stat block as PDF', async () => {
    await page.goto(`${server.url}/monster/goblin-warrior`)
    await page.click('button', 'PDF')
    const file = await downloaded('.pdf')
    assert.equal((await fs.readFile(file)).subarray(0, 5).toString(), '%PDF-')
    assert.deepEqual(page.log.errors, [])
  })
  it('has a readable language switch that also changes the Director application', async () => {
    await page.goto(server.url)
    await page.click('#language-switch')
    const { color, background } = await page.evaluate("(() => { const style = getComputedStyle(document.querySelector('#language-switch')); return { color: style.color, background: style.backgroundColor } })()")
    assert.notEqual(color, background)
    await director.open()
    assert.equal(await page.text('[data-tab=battle]'), 'Battle')
  })
})
