// Rebuilds watching.js from the CSV files in imdb-exports. Double-click update.bat to run it.
// Your own IMDb ratings are in those files too. This script never reads them.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const root = path.resolve(process.argv[2] || path.dirname(fileURLToPath(import.meta.url)))
const DATA = path.join(root, 'watching.js'), BACKUP = path.join(root, 'watching.backup.js'), DROP = path.join(root, 'imdb-exports')
const GENRE = { action: 'a', adventure: 'v', animation: 'n', biography: 'b', comedy: 'c', crime: 'r', drama: 'd', family: 'f', fantasy: 'y', history: 'h', horror: 'o', music: 'm', musical: 'm', mystery: 't', romance: 'l', 'sci-fi': 's', short: 'z', sport: 'p', thriller: 'i', war: 'w', western: 'e' }
const stop = msg => { console.log('\n' + msg + '\nNothing was changed.'); process.exit(1) }
const plain = s => s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '')

const parseCsv = text => {
  const rows = [[]]
  let cell = '', quoted = false
  const s = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (quoted) { if (c !== '"') cell += c; else if (s[i + 1] === '"') { cell += '"'; i++ } else quoted = false }
    else if (c === '"') quoted = true
    else if (c === ',') { rows.at(-1).push(cell); cell = '' }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]) }
    else if (c !== '\r') cell += c
  }
  rows.at(-1).push(cell)
  return rows.filter(r => r.length > 1)
}

const readExport = file => {
  const [head, ...rows] = parseCsv(fs.readFileSync(path.join(DROP, file), 'utf8'))
  const col = Object.fromEntries((head || []).map((h, i) => [h.trim().toLowerCase(), i]))
  const missing = ['const', 'title', 'title type', 'imdb rating', 'year', 'genres'].filter(k => !(k in col))
  if (missing.length) return { file, error: `not an IMDb title list (no ${missing.join(', ')} column)` }
  const get = (r, k) => (r[col[k]] ?? '').trim()
  const items = rows.filter(r => /^tt\d+$/.test(get(r, 'const'))).map((r, i) => ({
    id: get(r, 'const').slice(2), name: get(r, 'title'), type: get(r, 'title type'), year: +get(r, 'year') || 0,
    rating: +get(r, 'imdb rating') || 0, mins: +get(r, 'runtime (mins)') || 0, pos: +get(r, 'position') || i + 1,
    genres: [...new Set(get(r, 'genres').split(',').map(g => GENRE[g.trim().toLowerCase()]).filter(Boolean))].join('')
  })).sort((a, b) => a.pos - b.pos)
  return { file, items: [...new Map(items.map(t => [t.id, t])).values()], time: fs.statSync(path.join(DROP, file)).mtimeMs }
}

const source = fs.readFileSync(DATA, 'utf8')
const box = { window: {} }
vm.runInNewContext(source, box)
const D = JSON.parse(JSON.stringify(box.window.WATCHING))
const old = new Map(D.titles.map(t => [t[0], t]))

fs.mkdirSync(DROP, { recursive: true })
const files = fs.readdirSync(DROP).filter(f => /\.csv$/i.test(f))
if (!files.length) stop('No CSV files in the imdb-exports folder. Export your Watchlist or a list from IMDb and put the file there.')

// ---- Work out which list each file is: by its file name, or else by what's in it ----
const LOG = 'Watched in 2027', WATCHLIST = 'Watchlist'
const known = [...D.lists.map(l => ({ name: l.name, ids: l.ids })), { name: LOG, ids: D.watched2027 }]
const share = (a, b) => { const s = new Set(b), both = a.filter(x => s.has(x)).length; return both / (a.length + b.length - both || 1) }
const whichList = ({ file, items }) => {
  const f = plain(file.replace(/\.csv$/i, '')), ids = items.map(t => t.id)
  if (f.startsWith('watchlist')) return WATCHLIST
  const named = known.find(l => f.startsWith(plain(l.name)))
  if (named) return named.name
  const inFile = new Set(ids)
  if (old.size && [...old.keys()].filter(id => inFile.has(id)).length / old.size >= .7) return WATCHLIST
  const [best, next] = known.map(l => ({ name: l.name, score: share(ids, l.ids) })).sort((a, b) => b.score - a.score)
  return best.score >= .5 && best.score - next.score >= .15 ? best.name : null
}

const use = new Map(), notes = []
for (const e of files.map(readExport).sort((a, b) => (a.time || 0) - (b.time || 0))) {
  if (e.error) { notes.push(`Skipped ${e.file}: ${e.error}.`); continue }
  const name = whichList(e)
  if (!name) { notes.push(`Skipped ${e.file}: it doesn't match a list on the site. If it should, rename the file to the list's name.`); continue }
  if (use.has(name)) notes.push(`Two files for ${name}. Used the newer one, ${e.file}.`)
  use.set(name, e)
}
for (const [name, e] of use) if (!e.items.length) { use.delete(name); notes.push(`Skipped ${e.file}: it has no titles in it.`) }
if (!use.size) stop(['None of the files could be used.', ...notes].join('\n'))

// ---- Lists ----
const change = []
const diff = (name, before, after) => {
  const plus = after.filter(i => !before.includes(i)), minus = before.filter(i => !after.includes(i))
  if (plus.length || minus.length) change.push([name, plus, minus])
  else if (before.join() !== after.join()) change.push([name, [], [], 'new order'])
}
for (const l of D.lists) if (use.has(l.name)) { const ids = use.get(l.name).items.map(t => t.id); diff(l.name, l.ids, ids); l.ids = ids }
if (use.has(LOG)) { const ids = use.get(LOG).items.map(t => t.id); diff(LOG, D.watched2027, ids); D.watched2027 = ids }
const upNext = D.lists.find(l => l.name === 'Up Next')
const finished = upNext.ids.filter(i => D.watched2027.includes(i))
upNext.ids = upNext.ids.filter(i => !finished.includes(i))

// ---- Titles ----
const fresh = new Map()
for (const e of use.values()) for (const t of e.items) fresh.set(t.id, t)
const watchlist = use.get(WATCHLIST)?.items.map(t => t.id)
const needed = [...D.lists.flatMap(l => l.ids), ...D.watched2027]
const order = [...new Set([...(watchlist || old.keys()), ...needed])]
if (watchlist) {
  const still = [...old.keys()].filter(i => watchlist.includes(i)).length
  if (still < old.size * .7) stop(`${use.get(WATCHLIST).file} has only ${still} of the ${old.size} titles on the site, so it may be incomplete. Export your Watchlist again.`)
  const extra = [...new Set(needed)].filter(i => !watchlist.includes(i))
  if (extra.length) notes.push(`Kept because a list still uses them, though they aren't in your Watchlist: ${extra.slice(0, 12).map(i => fresh.get(i)?.name || old.get(i)[1]).join(', ')}${extra.length > 12 ? ` and ${extra.length - 12} more` : ''}.`)
}
const kindOf = (t, was) => {
  if (upNext.ids.includes(t.id)) return 'U'
  if (was && was[3] !== 'U') return was[3]
  const drawn = t.genres.includes('n'), series = /series|episode/i.test(t.type)
  return series ? (drawn ? 'A' : 'S') : (drawn ? 'F' : 'M')
}
D.titles = order.map(id => {
  const was = old.get(id), t = fresh.get(id)
  if (!t) {
    if (was[3] === 'U' && !upNext.ids.includes(id)) stop(`${was[1]} left Up Next, but its details aren't in any file here. Export your Watchlist too, then run this again.`)
    return upNext.ids.includes(id) ? [...was.slice(0, 3), 'U', ...was.slice(4)] : was
  }
  const kind = kindOf(t, was), film = !/series|episode/i.test(t.type)
  return [id, t.name || was?.[1], t.year || was?.[2] || 0, kind, t.rating || was?.[4] || 0, t.genres || was?.[5] || '', film ? t.mins || was?.[6] || 0 : 0]
})
if (watchlist) { const n = new Date(); D.updated = [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, '0')).join('-') }

// ---- Save, keeping the previous version ----
const lines = a => a.length ? `[\n${a.map(x => '    ' + JSON.stringify(x)).join(',\n')}\n  ]` : '[]'
const out = source.slice(0, source.indexOf('window.WATCHING')) + `window.WATCHING = {
  updated: '${D.updated}',
  profile: '${D.profile}',
  bio: ${JSON.stringify(D.bio)},
  watched2027: ${JSON.stringify(D.watched2027)},
  lists: ${lines(D.lists)},
  titles: ${lines(D.titles)}
}
`
const check = { window: {} }
vm.runInNewContext(out, check)
const ids = new Set(check.window.WATCHING.titles.map(t => t[0]))
if (needed.some(i => !ids.has(i))) stop('A list points to a title that is missing.')

// ---- Report ----
const now = new Map(D.titles.map(t => [t[0], t])), name = i => (now.get(i) || old.get(i))[1]
const say = a => a.length > 12 ? a.slice(0, 12).map(name).join(', ') + ` and ${a.length - 12} more` : a.map(name).join(', ')
console.log('\nRead: ' + [...use].map(([n, e]) => `${n} (${e.items.length})`).join(', '))
const added = order.filter(i => !old.has(i)), gone = [...old.keys()].filter(i => !now.has(i))
const rated = order.filter(i => old.has(i) && old.get(i)[4] !== now.get(i)[4])
if (added.length) console.log('New titles: ' + say(added))
if (gone.length) console.log('Removed titles: ' + say(gone))
if (rated.length) console.log(`Ratings changed: ${rated.length}`)
const regenred = order.filter(i => old.has(i) && old.get(i)[5] !== now.get(i)[5]).length
if (regenred) console.log(`Genres updated: ${regenred}`)
for (const [n, p, m, o] of change) console.log(`${n}: ` + [p.length && 'added ' + say(p), m.length && 'removed ' + say(m), o].filter(Boolean).join('; '))
if (finished.length) console.log('Moved off Up Next because you watched them: ' + say(finished))
const ten = D.lists.find(l => l.name.startsWith('Top 10')), low = Math.min(...ten.ids.map(i => now.get(i)[4]))
const better = D.titles.filter(t => t[3] !== 'U' && t[4] > low && !ten.ids.includes(t[0]))
if (watchlist && better.length) console.log('Now rated higher than something in your Top 10: ' + better.map(t => `${t[1]} (${t[4]})`).join(', '))
for (const n of notes) console.log(n)
if (out === source) console.log('\nThe site was already up to date.')
else {
  fs.copyFileSync(DATA, BACKUP)
  fs.writeFileSync(DATA + '.tmp', out)
  fs.renameSync(DATA + '.tmp', DATA)
  console.log(`\nDone. ${D.titles.length} titles on the site. Refresh the page to see it.\nThe version before this is saved as watching.backup.js.`)
}

// ---- Mark the data file as new in index.html, so browsers don't keep showing the old copy ----
const PAGE = path.join(root, 'index.html')
if (fs.existsSync(PAGE)) {
  const html = fs.readFileSync(PAGE, 'utf8'), mark = createHash('sha1').update(out).digest('hex').slice(0, 8)
  const next = html.replace(/src="watching\.js(\?v=\w*)?"/, `src="watching.js?v=${mark}"`)
  if (next !== html) fs.writeFileSync(PAGE, next)
}
