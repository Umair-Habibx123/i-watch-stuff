{
  const D = window.WATCHING
  const $ = id => document.getElementById(id)
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
  const link = id => `https://www.imdb.com/title/tt${id}/`
  const titles = D.titles.map(([id, name, year, kind, rating, genres, mins]) => ({ id, name, year, kind, rating, genres, mins }))
  const byId = Object.fromEntries(titles.map(t => [t.id, t]))
  const list = name => D.lists.find(l => l.name.startsWith(name))
  const KIND = { S: 'Series', M: 'Movies', A: 'Animated series', F: 'Animated films', U: 'Not watched yet' }
  const GENRE = { a: 'Action', v: 'Adventure', n: 'Animation', b: 'Biography', c: 'Comedy', r: 'Crime', d: 'Drama', f: 'Family', y: 'Fantasy', h: 'History', o: 'Horror', m: 'Music', t: 'Mystery', l: 'Romance', s: 'Sci-fi', z: 'Short', p: 'Sport', i: 'Thriller', w: 'War', e: 'Western' }
  const rand = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) }

  // ---- Cover. The letters and the eyes are drawn from the IMDb bio text itself. ----
  const bio = D.bio.split('\n')
  const top = bio[0].trim().split(' '), low = bio[1].trim().split(' ')
  const sheets = [['#fffaf0', '#120f0e'], ['#120f0e', '#fffaf0'], ['#f6d98a', '#120f0e'], ['#fffaf0', '#d8241b'], ['#120f0e', '#f6d98a']]
  const letter = i => {
    const [bg, fg] = sheets[(i * 3) % sheets.length]
    const w = Math.max(top[i].length, low[i].length)
    let px = ''
    ;[top[i], low[i]].forEach((row, r) => [...row].forEach((c, x) => {
      if (c === '█') px += `<path d="M${x} ${r * 2}h1.08v2.08h-1.08z"/>`
      if (c === '▀') px += `<path d="M${x} ${r * 2}h1.08v1.08h-1.08z"/>`
      if (c === '▄') px += `<path d="M${x} ${r * 2 + 1}h1.08v1.08h-1.08z"/>`
    }))
    const j = k => (rand(i * 9 + k) * .34).toFixed(2)
    const W = w + 1.1, H = 5.1
    return `<svg viewBox="-.75 -.75 ${W + .4} ${H + .4}" aria-hidden="true" style="transform:rotate(${((rand(i + 2) - .5) * 7).toFixed(1)}deg)"><path fill="${bg}" d="M${-.55 + +j(1)} ${-.55 + +j(2)}L${W - .55 - j(3)} ${-.55 + +j(4)}L${W - .55 - j(5)} ${H - .55 - j(6)}L${-.55 + +j(7)} ${H - .55 - j(8)}z"/><g fill="${fg}">${px}</g></svg>`
  }
  const words = [[0], [1, 2, 3, 4, 5], [6, 7, 8, 9, 10]]
  $('banner').innerHTML = words.map(w => `<span class="word">${w.map(letter).join('')}</span>`).join('')

  const DOT = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [0, 3], [1, 3]]
  let dots = '', wide = 0
  const NEARER = 14 // the gap between the eyes is a little narrower here than in the bio
  bio.slice(3).forEach((row, r) => [...row].forEach((c, x) => {
    const bits = c.codePointAt(0) - 0x2800
    if (bits <= 0 || bits > 255) return
    DOT.forEach(([dx, dy], b) => {
      if (!(bits >> b & 1)) return
      const X = x * 2 + dx - (x > 25 ? NEARER : 0), Y = r * 4 + dy
      const tear = Y >= 18 && X < 24
      wide = Math.max(wide, X + 1)
      dots += `<circle${tear ? ' class="tear"' : ''} cx="${X + .5}" cy="${Y + .5}" r="${tear ? .42 : .53}"/>`
    })
  }))
  $('eyes').setAttribute('viewBox', `0 0 ${wide} 53`)
  $('eyes').innerHTML = `<g fill="#120f0e">${dots}</g>` + [[14.5, 0], [12.5, 1.3], [13.5, 2.2]].map(([x, d]) => `<circle class="drop" cx="${x}" cy="20" r=".62" style="animation-delay:${d}s"/>`).join('')

  const seen = titles.filter(t => t.kind !== 'U'), drawn = seen.filter(t => 'AF'.includes(t.kind))
  $('tally').textContent = `${seen.length} titles watched, ${drawn.length} of them animated.`

  // ---- Top 10 posters: original drawings, no studio art. f = poster ink, k = second colour ----
  const R = '#d8241b', K = '#120f0e', C = '#f4ead8', Y = '#f2b632'
  const spin = (n, s) => Array.from({ length: n }, (_, i) => s(i * 360 / n)).join('')
  const ART = { // IMDb number: [paper, ink, drawing]
    '0903747': [Y, K, `<path fill="${K}" d="M82 22h36v8h-6v48l48 82a14 14 0 0 1-12 21H52a14 14 0 0 1-12-21l48-82V30h-6z"/><path fill="${C}" d="M70 126h60l20 35a6 6 0 0 1-5 9H55a6 6 0 0 1-5-9z"/><g fill="${R}"><circle cx="88" cy="150" r="9"/><circle cx="112" cy="140" r="6"/><circle cx="118" cy="159" r="4"/></g><g fill="${K}"><circle cx="128" cy="52" r="5"/><circle cx="141" cy="34" r="8"/></g>`],
    '0111161': [K, C, `<g stroke="${C}" stroke-width="2" opacity=".55"><path d="M0 30h200M0 62h200M0 94h200M0 126h200M0 158h200M40 30v32M110 30v32M170 30v32M20 62v32M186 62v32M14 94v32M190 94v32M30 126v32M176 126v32"/></g><path fill="${Y}" d="M60 58l22-16 30 6 28 4 14 32-4 34-18 34-34 10-32-12-16-30 2-34z"/><path fill="${K}" d="M100 76a9 9 0 1 1 .1 0zM66 62l6-5 20 24h16l20-24 6 5-20 32v24l8 34h-10l-12-28-12 28H78l8-34V94z"/>`],
    '7366338': [C, K, `<path fill="${Y}" d="M92 92L66 0h72l-26 92z"/><path fill="${K}" d="M92 60h18v60H92zM20 120h160v60H20z"/><path fill="${R}" d="M92 72h18v10H92zM92 94h18v10H92z"/><path fill="${C}" d="M34 134h14v12H34zM60 134h14v12H60zM126 134h14v12h-14zM152 134h14v12h-14zM34 156h14v12H34zM126 156h14v12h-14zM152 156h14v12h-14z"/><path fill="${K}" d="M70 120l12-16 12 8 14-12 20 20z"/>`],
    '0417299': [R, C, `<g fill="none" stroke="${C}" stroke-width="9" stroke-linecap="round"><path d="M22 52c22-28 60-20 58 4-2 18-28 16-24 2M22 72h40"/></g><path fill="${Y}" d="M146 20c24 22 34 36 24 58-8 16-40 16-48-2-6-14 4-22 8-34 6 6 8 10 8 16 8-10 12-22 8-38z"/><path fill="${K}" d="M56 100c19 26 28 38 28 52a28 28 0 0 1-56 0c0-14 9-26 28-52z"/><path fill="${C}" d="M112 184l26-60 14 20 12-16 26 56z"/>`],
    '0944947': [K, C, `<g transform="translate(100 176)">${[-60, -40, -20, 0, 20, 40, 60].map((a, i) => `<g transform="rotate(${a})"><path fill="${i % 2 ? C : '#b9ad99'}" d="M-6 -40L-6 -142L0 -158L6 -142L6 -40z"/><path fill="${i % 2 ? '#8d8272' : C}" d="M0 -40V-158L6 -142V-40z"/></g>`).join('')}</g><path fill="${R}" d="M46 184v-38h20v-18h68v18h20v38z"/>`],
    '0068646': [C, K, `<path fill="${K}" d="M0 186V74l62-34 38 50 38-50 62 34v112z"/><path fill="#fffaf0" d="M70 44l30 40 30-40-8 142H78z"/><path fill="${K}" d="M100 84L72 68v32zM100 84l28-16v32z"/><g transform="translate(46 112)" fill="${R}">${spin(6, a => `<ellipse cx="0" cy="-13" rx="11" ry="13" transform="rotate(${a})"/>`)}<circle r="9" fill="#8f120c"/></g>`],
    '2560140': [R, C, `<path fill="${K}" d="M0 104h200v82H0z"/><path stroke="${R}" stroke-width="2" d="M0 128h200M0 152h200M50 104v24M150 104v24M24 128v24M176 128v24"/><path fill="${R}" d="M76 186v-28a24 24 0 0 1 48 0v28z"/><path fill="${C}" d="M26 126V72a11 11 0 0 1 22 0V44a12 12 0 0 1 24 0v-6a12 12 0 0 1 24 0v8a12 12 0 0 1 24 0v80h-15V88h-8v40H74V88h-7v38H52V92h-7v34z"/><path fill="none" stroke="${K}" stroke-width="3" d="M52 62h14M76 58h15M100 64h15"/>`],
    '0468569': [K, C, `<path fill="${Y}" opacity=".9" d="M150 186L24 62 76 24z"/><circle cx="48" cy="42" r="33" fill="${Y}"/><path fill="#2e2825" d="M0 186v-60h26v-20h26v34h20V92h30v40h18V76h30v44h22v-18h28v84z"/><g fill="${Y}"><path d="M80 104h6v8h-6zM90 120h6v8h-6zM128 92h6v8h-6zM138 110h6v8h-6zM34 120h6v8h-6zM182 116h6v8h-6z"/></g>`],
    '1355642': [Y, K, `<g fill="none" stroke="${K}" stroke-width="5"><circle cx="100" cy="102" r="82"/><circle cx="100" cy="102" r="70"/><path d="M100 32l60.600 105H39.400zM100 172L39.400 67h121.200z"/><circle cx="100" cy="102" r="26"/></g><g fill="${R}">${spin(6, a => `<circle cx="100" cy="32" r="9" transform="rotate(${a} 100 102)"/>`)}</g><path fill="${K}" d="M100 84l6 12 12 6-12 6-6 12-6-12-12-6 12-6z"/>`],
    '0167260': [R, C, `<path fill="${K}" d="M24 186l54-96 12 8 12-10 12 8 62 90z"/><path fill="${Y}" d="M78 90l12 8 12-10 12 8-9 20-7 34-9-30z"/><ellipse cx="100" cy="92" rx="84" ry="72" fill="none" stroke="${Y}" stroke-width="15"/><ellipse cx="100" cy="92" rx="88" ry="76" fill="none" stroke="#fff3c9" stroke-width="3"/>`],
  }
  // Any title without its own drawing gets a sunburst.
  const PAPER = [[Y, K, R], [K, C, R], [C, K, R], [R, C, Y]]
  const burst = i => { const [b, f, s] = PAPER[i % 4]; return [b, f, `<g fill="${f}">${spin(14, a => `<path d="M94 0h12l-4 64h-4z" transform="rotate(${a} 100 93)"/>`)}</g><circle cx="100" cy="93" r="44" fill="${s}"/><path fill="${b}" d="M86 68l40 25-40 25z"/>`] }
  const size = n => n.length > 34 ? '12cqi' : n.length > 22 ? '14cqi' : n.length > 14 ? '17cqi' : n.length > 11 ? '19cqi' : '23cqi'
  $('posters').innerHTML = list('Top 10').ids.map((id, i) => {
    const t = byId[id], [b, f, art] = ART[id] || burst(i)
    return `<li><a class="poster" href="${link(id)}" style="--b:${b};--f:${f};--s:${size(t.name)}"><svg viewBox="0 0 200 186" aria-hidden="true">${art}</svg><b>${i + 1}</b><strong>${esc(t.name)}</strong><span>${t.year}, rated ${t.rating.toFixed(1)}</span></a></li>`
  }).join('')

  // ---- Lists ----
  const moods = D.lists.filter(l => !/^(Top 10|Up Next)/.test(l.name))
  const open = n => {
    const l = moods[n], tag = l.name === 'Watch in This Order' ? 'ol' : 'ul'
    ;[...$('labels').children].forEach((b, i) => b.setAttribute('aria-pressed', i === n))
    $('page').innerHTML = `<h3>${esc(l.name)}</h3><p class="hand">${esc(l.line)}</p><${tag} class="cuts">${l.ids.map((id, i) => `<li><a href="${link(id)}">${tag === 'ol' ? i + 1 + '. ' : ''}${esc(byId[id].name)}<small>${byId[id].year || ''}</small></a></li>`).join('')}</${tag}>`
  }
  $('labels').innerHTML = moods.map(l => `<button type="button">${esc(l.name)}</button>`).join('')
  $('labels').addEventListener('click', e => { const i = [...$('labels').children].indexOf(e.target.closest('button')); if (i >= 0) open(i) })
  open(0)

  // ---- Everything ----
  const opt = (v, s) => `<option value="${v}">${s}</option>`
  $('kind').innerHTML = opt('', 'All') + Object.entries(KIND).map(e => opt(...e)).join('')
  const used = new Set(titles.flatMap(t => [...t.genres]))
  $('genre').innerHTML = opt('', 'All') + Object.entries(GENRE).filter(([k]) => used.has(k)).map(e => opt(...e)).join('')
  $('decade').innerHTML = opt('', 'All') + [...new Set(titles.filter(t => t.year).map(t => Math.floor(t.year / 10) * 10))].sort((a, b) => b - a).map(d => opt(d, d + 's')).join('')
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s·:;,.'’!-]/g, '').toLowerCase()
  const SORT = { rating: (a, b) => b.rating - a.rating, new: (a, b) => b.year - a.year, old: (a, b) => a.year - b.year, az: (a, b) => a.name.localeCompare(b.name) }
  const draw = () => {
    const q = plain($('q').value.trim()), k = $('kind').value, g = $('genre').value, d = $('decade').value
    const hit = titles.filter(t => (!q || plain(t.name + ' ' + t.year).includes(q)) && (!k || t.kind === k) && (!g || t.genres.includes(g)) && (!d || Math.floor(t.year / 10) * 10 === +d)).sort(SORT[$('sort').value])
    $('count').textContent = hit.length === 1 ? '1 title' : `${hit.length} titles`
    $('clear').hidden = !(q || k || g || d)
    $('rows').innerHTML = hit.map(t => `<li><a href="${link(t.id)}"><strong>${esc(t.name)}</strong><span>${t.year || ''}</span><b>${t.rating ? t.rating.toFixed(1) : ''}</b></a></li>`).join('') || '<li class="none hand">Nothing here. Maybe I should watch it.</li>'
  }
  $('filters').addEventListener('input', draw)
  $('filters').addEventListener('submit', e => e.preventDefault())
  $('clear').addEventListener('click', () => { for (const i of ['q', 'kind', 'genre', 'decade']) $(i).value = ''; draw(); $('q').focus() })
  draw()

  // ---- Up next and the yearly log ----
  $('tickets').innerHTML = list('Up Next').ids.map(id => `<li><a href="${link(id)}"><strong>${esc(byId[id].name)}</strong><span>${byId[id].year || 'Soon'}</span></a></li>`).join('') || '<li class="hand">All caught up.</li>'
  $('log').innerHTML = D.watched2027.map(id => byId[id]).filter(Boolean).map(t => `<li><a href="${link(t.id)}">${esc(t.name)}</a></li>`).join('') || '<li class="hand">Nothing logged yet.</li>'
  $('imdb').href = D.profile
  const [y, m, d] = D.updated.split('-').map(Number)
  $('updated').textContent = ', as of ' + new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  // ---- Torn paper edges between sections ----
  document.querySelectorAll('[data-torn]').forEach((el, s) => {
    const n = 46, edge = Array.from({ length: n + 1 }, (_, i) => `${(i / n * 100).toFixed(2)}% ${(rand(i + s * 60) * 20 + (i % 3) * 3).toFixed(1)}px`)
    el.style.clipPath = `polygon(${edge.join(',')},100% 100%,0 100%)`
  })
}
