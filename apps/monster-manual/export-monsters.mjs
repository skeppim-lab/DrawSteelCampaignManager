import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(root, '..', '..')
const monsterDir = path.resolve(process.env.DRAWSTEEL_MONSTER_DIR || path.join(projectRoot, 'knowledge', 'monsters'))
const maliceDir = path.resolve(process.env.DRAWSTEEL_MALICE_DIR || path.join(projectRoot, 'knowledge', 'malice'))
const outputDir = path.resolve(process.env.DRAWSTEEL_PDF_OUTPUT || path.join(projectRoot, 'pdfs'))
const sourceUrl = 'https://steelcauldron.com/monsters'
const legal = 'Steel Cauldron is an independent product published under the DRAW STEEL Creator License and is not affiliated with MCDM Productions, LLC. DRAW STEEL © 2026 MCDM Productions, LLC.'

const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const htmlBlock = value => {
  if (!value) return ''
  // The source data contains some authored HTML (for example bold potency markers).
  // Only plain formatting is kept: the page is opened as a local file, where a script could run.
  return String(value).replace(/<(?!\/?(?:strong|b|em|i|br)(?: class="[\w -]*")?\s*\/?>)/g, '&lt;').replaceAll('\n', '<br>')
}
const formatMap = (value) => {
  if (!value || typeof value !== 'object') return '—'
  const entries = Object.entries(value)
  return entries.length ? entries.map(([key, amount]) => `${esc(key)} ${esc(amount)}`).join(', ') : '—'
}

function renderMonster(monster, index) {
  const ch = monster.characteristics || {}
  const items = (monster.items || []).map(item => {
    const meta = [item.ability_type, item.usage, item.distance && `Alcance: ${item.distance}`, item.target && `Objetivo: ${item.target}`, item.trigger && `Disparador: ${item.trigger}`, item.cost].filter(Boolean).map(esc).join(' · ')
    const keywords = Array.isArray(item.keywords) && item.keywords.length ? `<p class="keywords">${item.keywords.map(esc).join(' · ')}</p>` : ''
    const effects = (item.effects || []).map(effect => {
      const label = effect.name ? `<b>${esc(effect.name)}:</b> ` : ''
      const tiers = ['tier1', 'tier2', 'tier3'].filter(key => effect[key]).map(key => `<div><b>${key === 'tier1' ? 'Banda 1' : key === 'tier2' ? 'Banda 2' : 'Banda 3'}:</b> ${htmlBlock(effect[key])}</div>`).join('')
      const roll = effect.roll ? `<b>Tirada ${esc(effect.roll)}.</b> ` : ''
      return `<div class="effect">${label}${roll}${htmlBlock(effect.effect || '')}${tiers}</div>`
    }).join('')
    return `<section class="ability"><h3>${esc(item.name || item.type || 'Capacidad')}</h3>${meta ? `<p class="meta">${meta}</p>` : ''}${keywords}${effects}</section>`
  }).join('')
  const moves = (monster.movementTypes || []).join(', ')
  const stats = [
    ['Tamaño', monster.size], ['Velocidad', monster.speed], ['Aguante', monster.stamina], ['Estabilidad', monster.stability],
    ['Golpe gratuito', monster.freeStrike], ['Movimiento', moves],
    ['Potencia', ch.might], ['Agilidad', ch.agility], ['Razón', ch.reason], ['Intuición', ch.intuition], ['Presencia', ch.presence],
    ['Inmunidades', formatMap(monster.immunities)], ['Vulnerabilidades', formatMap(monster.weaknesses)],
    ['Con capitán', monster.withCaptain], ['Experiencia (EV)', monster.ev]
  ].filter(([, value]) => value !== undefined && value !== null && value !== '')
  const statsHtml = stats.map(([label, value]) => `<div class="stat"><b>${esc(label)}</b><span>${esc(value)}</span></div>`).join('')
  const description = monster.description ? `<p>${htmlBlock(monster.description)}</p>` : ''
  return `<article class="monster ${index ? 'new-page' : ''}"><header><p class="eyebrow">Draw Steel · Compendio local</p><h2>${esc(monster.name)}</h2><p class="summary">Nivel ${esc(monster.level)} · ${esc(monster.organization || '—')} ${esc(monster.role || '')} · EV ${esc(monster.ev ?? '—')}</p><p class="tags">${(monster.keywords || []).map(esc).join(' · ')}</p></header>${description}<div class="stats">${statsHtml}</div>${items || '<p>La ficha fuente no contiene capacidades registradas.</p>'}<p class="source">Fuente indicada: ${esc(monster.source?.book || 'Monsters')}${monster.source?.page ? `, p. ${esc(monster.source.page)}` : ''}. Los textos mecánicos se mantienen en inglés como en el catálogo fuente.</p></article>`
}

function renderMalice(featureBlock, index) {
  const features = (featureBlock.features || []).map(feature => {
    const effects = (feature.effects || []).map(effect => `<div class="effect">${effect.name ? `<b>${esc(effect.name)}:</b> ` : ''}${effect.cost ? `<b>${esc(effect.cost)}.</b> ` : ''}${htmlBlock(effect.effect || '')}${['tier1', 'tier2', 'tier3'].filter(key => effect[key]).map(key => `<div><b>${key}:</b> ${htmlBlock(effect[key])}</div>`).join('')}</div>`).join('')
    return `<section class="ability"><h3>${esc(feature.name || feature.type || 'Rasgo')}</h3>${effects}</section>`
  }).join('')
  return `<article class="monster ${index ? 'new-page' : ''}"><header><p class="eyebrow">Draw Steel · Malice</p><h2>${esc(featureBlock.name)}</h2><p class="summary">${featureBlock.level !== undefined ? `Nivel ${esc(featureBlock.level)}` : ''} · ${esc(featureBlock.featureblockType || 'Bloque de rasgos')}</p></header>${featureBlock.flavor ? `<p class="flavor">${htmlBlock(featureBlock.flavor)}</p>` : ''}${features}<p class="source">Fuente indicada: ${esc(featureBlock.source?.book || 'Monsters')}${featureBlock.source?.page ? `, p. ${esc(featureBlock.source.page)}` : ''}.</p></article>`
}

function documentHtml(title, subtitle, entriesHtml, count) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
@page{size:A4;margin:16mm 15mm 18mm;@bottom-center{content:"Steel Cauldron · Catálogo local · Página " counter(page);font:8pt Arial;color:#64748b}}
*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#17212b;font-size:9.5pt;line-height:1.42;margin:0}h1,h2,h3{font-family:Georgia,serif;color:#143954}h1{font-size:27pt;margin:14mm 0 4mm}h2{font-size:19pt;margin:0 0 2mm}h3{font-size:12pt;margin:4mm 0 1mm}.cover{min-height:250mm;display:flex;flex-direction:column;justify-content:center;page-break-after:always}.cover .mark{font-size:10pt;letter-spacing:2px;text-transform:uppercase;color:#b45309}.cover p{font-size:12pt;color:#475569}.legal{font-size:8pt;line-height:1.3;border-top:1px solid #cbd5e1;padding-top:5mm;margin-top:auto}.monster{page-break-inside:avoid}.monster.new-page{break-before:page}.monster header{border-bottom:2px solid #174a68;margin-bottom:3mm;padding-bottom:2mm}.eyebrow{font-size:8pt;text-transform:uppercase;letter-spacing:1.3px;color:#b45309;margin:0 0 1mm}.summary{font-weight:bold;margin:0;color:#334155}.tags{color:#475569;font-size:8.5pt;margin:1mm 0}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:1mm;margin:3mm 0 4mm}.stat{border:1px solid #d5dee7;padding:1.5mm 2mm;display:flex;justify-content:space-between;gap:2mm}.stat b{color:#334155}.ability{border-left:3px solid #c27a2c;padding:1mm 2.5mm;margin:3mm 0;page-break-inside:avoid}.ability h3{margin:0 0 1mm}.meta,.keywords{color:#475569;font-size:8pt;margin:0 0 1mm}.effect{margin:1.5mm 0}.source{font-size:7.5pt;color:#64748b;border-top:1px solid #e2e8f0;padding-top:1.5mm;margin-top:3mm}.flavor{font-style:italic;color:#475569}.endnote{font-size:8pt;color:#475569;border-top:2px solid #174a68;margin-top:10mm;padding-top:4mm}.index{page-break-after:always}.index li{margin:1mm 0}.small{font-size:8pt;color:#64748b}
</style></head><body><section class="cover"><div class="mark">Guía de consulta local</div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p><p>${count} fichas · Basado en el catálogo de Steel Cauldron</p><div class="legal"><b>Aviso:</b> ${esc(legal)}<br>Contenido para consulta local, no es un producto oficial ni cuenta con el patrocinio de MCDM. Datos de monstruos basados en la base indicada como Draw Steel Creator License.<br>Catálogo original: <a href="${sourceUrl}">${sourceUrl}</a>. Código fuente del sitio: <a href="https://github.com/erik-meier/monster-library">GitHub: erik-meier/monster-library</a>.</div></section>${entriesHtml}<section class="endnote"><b>Créditos y licencia</b><p>${esc(legal)}</p><p>La licencia Draw Steel Creator License autoriza reutilizar texto y mecánicas de los productos cubiertos según sus condiciones. Consulta el texto vigente: <a href="https://www.mcdmproductions.com/draw-steel-creator-license">MCDM Creator License</a>. La edición y disponibilidad del catálogo puede cambiar con sus fuentes.</p></section></body></html>`
}

const files = (await fs.readdir(monsterDir)).filter(file => file.endsWith('.json')).sort()
const monsters = await Promise.all(files.map(async file => JSON.parse(await fs.readFile(path.join(monsterDir, file), 'utf8'))))
const groups = [
  { slug: '01_niveles_1-2', title: 'Monstruos, niveles 1–2', filter: m => m.level >= 1 && m.level <= 2 },
  { slug: '02_niveles_3-4', title: 'Monstruos, niveles 3–4', filter: m => m.level >= 3 && m.level <= 4 },
  { slug: '03_niveles_5-6', title: 'Monstruos, niveles 5–6', filter: m => m.level >= 5 && m.level <= 6 },
  { slug: '04_niveles_7-8', title: 'Monstruos, niveles 7–8', filter: m => m.level >= 7 && m.level <= 8 },
  { slug: '05_niveles_9-11', title: 'Monstruos, niveles 9–11', filter: m => m.level >= 9 && m.level <= 11 },
]
await fs.mkdir(outputDir, { recursive: true })
const output = []
for (const group of groups) {
  const selected = monsters.filter(group.filter).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
  const content = selected.map(renderMonster).join('')
  const file = `${group.slug}.html`
  await fs.writeFile(path.join(outputDir, file), documentHtml(group.title, 'Fichas completas con estadísticas, rasgos y capacidades', content, selected.length), 'utf8')
  output.push({ html: file, pdf: `${group.slug}.pdf`, count: selected.length })
}

const maliceFiles = (await fs.readdir(maliceDir)).filter(file => file.endsWith('.json')).sort()
const malice = await Promise.all(maliceFiles.map(async file => JSON.parse(await fs.readFile(path.join(maliceDir, file), 'utf8'))))
const maliceHtml = malice.map(renderMalice).join('')
const maliceName = '06_bloques_de_malice'
await fs.writeFile(path.join(outputDir, `${maliceName}.html`), documentHtml('Bloques de Malice', 'Rasgos y capacidades de Director asociados a las fichas del catálogo', maliceHtml, malice.length), 'utf8')
output.push({ html: `${maliceName}.html`, pdf: `${maliceName}.pdf`, count: malice.length })

const index = monsters.slice().sort((a, b) => a.name.localeCompare(b.name)).map(m => `<tr><td>${esc(m.name)}</td><td>${esc(m.level)}</td><td>${esc(m.role || '—')}</td><td>${esc(m.organization || '—')}</td><td>${esc(m.ev ?? '—')}</td><td>${(m.keywords || []).map(esc).join(', ')}</td></tr>`).join('')
const indexHtml = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:12mm}body{font:9pt Arial;color:#17212b}h1{font:24pt Georgia;color:#143954}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #d5dee7;padding:4px;text-align:left}th{background:#174a68;color:white}tr{break-inside:avoid}.legal{font-size:8pt;margin-top:6mm}</style></head><body><h1>Índice del bestiario local</h1><p>${monsters.length} monstruos, ordenados alfabéticamente. La ficha completa aparece en los volúmenes por nivel. Ver también los bloques de Malice.</p><table><thead><tr><th>Nombre</th><th>Nivel</th><th>Rol</th><th>Organización</th><th>EV</th><th>Palabras clave</th></tr></thead><tbody>${index}</tbody></table><p class="legal">${esc(legal)} Fuente: <a href="${sourceUrl}">${sourceUrl}</a>.</p></body></html>`
await fs.writeFile(path.join(outputDir, '00_indice.html'), indexHtml, 'utf8')
output.unshift({ html: '00_indice.html', pdf: '00_indice_del_bestiario.pdf', count: monsters.length })
await fs.writeFile(path.join(outputDir, 'pdf-manifest.json'), JSON.stringify(output, null, 2), 'utf8')
console.log(`Prepared ${monsters.length} monsters and ${malice.length} malice blocks in ${outputDir}`)
