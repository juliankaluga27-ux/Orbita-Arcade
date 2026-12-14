const assert = require('node:assert/strict')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')

const requested = []
const server = http.createServer((request, response) => {
  const relative = new URL(request.url, 'http://127.0.0.1').pathname.slice(1) || 'index.html'
  const extension = path.extname(relative)
  requested.push(relative)
  fs.readFile(relative, (error, data) => {
    if (error) { response.writeHead(404); response.end(); return }
    response.setHeader('Content-Type', ({
      '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
      '.jpg': 'image/jpeg', '.png': 'image/png'
    })[extension] || 'application/octet-stream')
    response.end(data)
  })
})

async function run() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const browser = await chromium.launch({
    ...(process.env.ORBITA_CHROMIUM ? { executablePath: process.env.ORBITA_CHROMIUM } : {}),
    args: ['--no-sandbox']
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, hasTouch: true })
    page.setDefaultTimeout(7500)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const base = 'http://127.0.0.1:' + server.address().port
    await page.goto(base)
    await page.waitForFunction(() => window.loaded === 1 && window.buttons.length > 10)
    assert.equal(await page.evaluate(() => games.filter(Boolean).length), 0)
    assert.equal(await page.evaluate(() => publicGameCount), 29)
    assert(!requested.some(f => f.startsWith('games/') || f.includes('world')))
    await page.touchscreen.tap(835, 48)
    await page.waitForFunction(() => mode === 'tour' && buttons.length===2)
    for(let i=0;i<4;i++) {
      await page.touchscreen.tap(637, 626)
      await page.waitForFunction(step => step<4 ? tourPage === step : mode === 'home',i+1)
      await page.waitForTimeout(100)
    }
    await page.waitForFunction(() => mode === 'home')
    for(let i=0;i<7;i++) await page.touchscreen.tap(110, 47)
    await page.waitForFunction(() => mode === 'hacket' && buttons.length===6)
    assert(!requested.some(f => f.startsWith('games/') || f==='stories.js'))
    await page.screenshot({path:'hacket-review.png'})
    await page.touchscreen.tap(153, 222)
    await page.waitForFunction(() => mode === 'play' && id === 29)
    assert.deepEqual(requested.filter(f => f.startsWith('games/')), ['games/29.js'])
    await page.evaluate(() => go('hacket'))
    await page.waitForTimeout(90)
    await page.touchscreen.tap(693, 365)
    await page.waitForFunction(() => mode === 'episode' && episodeIndex === 0)
    assert(requested.includes('stories.js'))
    await page.evaluate(() => { episodeTime = 92; episodeStarted = Date.now(); paint() })
    await page.screenshot({path:'fox-review.png'})
    await page.evaluate(() => {episodeTime = 120; paint() })
    assert.equal(await page.evaluate(() => episodePlaying), false)
    await page.evaluate(() => {go('hacket');openEpisode(1)})
    await page.waitForFunction(() => episodeIndex === 1 && mode === 'episode')
    await page.evaluate(() => choose(9))
    await page.evaluate(() => start())
    await page.waitForFunction(() => mode === 'play' && id === 9)
    const result = await page.evaluate(() => {
      const field = crates[0]
      const move = solve(field)
      const block = field[move[0]]
      const x = 262 + block[0]*100, y = 169 + block[1]*100
      const draw = c.drawImage, bezier = c.bezierCurveTo
      let imageCalls = 0, curves = 0
      c.drawImage = function(){imageCalls++;draw.apply(c,arguments)}
      c.bezierCurveTo = function(){curves++;bezier.apply(c,arguments)}
      const t0 = performance.now()
      input(0,x,y,0)
      for(let i=1;i<=200;i++){
        const d=move[1]*100*i/200
        input(1,x+(block[2]?0:d),y+(block[2]?d:0),0)
        paint()
      }
      input(2,x+(block[2]?0:move[1]*100),y+(block[2]?move[1]*100:0),0)
      paint()
      c.drawImage = draw
      c.bezierCurveTo = bezier
      return {elapsed: performance.now()-t0,imageCalls,curves,moves:g.info}
    })
    assert.equal(result.curves,0)
    assert(result.imageCalls>200&&result.moves==='Ruchy  1',JSON.stringify(result))
    console.log('Unblock, 200 drag frames', result)
    await page.screenshot({path:'unblock-review.png'})
    await page.evaluate(() => go('home'))
    assert(await page.evaluate(() => !g.draw && !background))
    for(let i=0;i<32;i++){
      await page.evaluate(game => {choose(game);start()},i)
      await page.waitForFunction(game => mode === 'play' && id === game,i)
      await page.evaluate(() => paint())
    }
    await page.setViewportSize({width:768,height:1024})
    await page.waitForFunction(() => portrait)
    await page.evaluate(() => {choose(18);save.chessMode='online';paint()})
    await page.evaluate(() => {
      const b=buttons.find(b=>b[0]>370&&b[1]===608)
      if(!b)throw Error('Missing InkDeck join button')
      b[4]()
    })
    assert(await page.locator('.orbit-dialog input').isVisible())
    await page.getByText('Anuluj').click()
    await page.goto('file://'+path.resolve('Orbita-3.0.html'))
    await page.waitForFunction(() => window.loaded===1 && window.buttons.length>10)
    assert.equal(await page.evaluate(() => games.filter(Boolean).length),0)
    await page.evaluate(() => {choose(0);start()})
    await page.waitForFunction(() => mode==='play' && backgroundReady)
    assert.equal(await page.evaluate(() => games.filter(Boolean).length),1)
    assert.deepEqual(errors,[])
    console.log('Startup, 32 game modules, Hacket, tour, animation and standalone HTML OK')
  } finally { await browser.close() }
}
run().catch(error => { console.error(error);process.exitCode=1 }).finally(() => server.close())
