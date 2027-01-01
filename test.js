const assert = require('node:assert/strict')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('./test_setup')

const version = /^version = '([^']+)'/m.exec(fs.readFileSync('package.py', 'utf8'))[1]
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
    assert.equal(await page.evaluate(() => publicGames.length), 97)
    assert(!requested.some(f => f.startsWith('games/') || f.includes('world')))
    await page.touchscreen.tap(835, 48)
    await page.waitForFunction(() => mode === 'settings')
    await page.waitForTimeout(100)
    await page.touchscreen.tap(740, 433)
    await page.waitForFunction(() => mode === 'tour' && buttons.length===2)
    for(let i=0;i<5;i++) {
      await page.touchscreen.tap(637, 626)
      await page.waitForFunction(step => step<5 ? tourPage === step : mode === 'home',i+1)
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
    const hard = await page.evaluate(() => {
      return crates.slice(20).map(puzzle => {
        var key = state => state.map(block=>block[block[2]]).join('')
        var pending=[puzzle], visited=new Set([key(puzzle)])
        // There must be no solution that always moves the red block rightward.
        for(let i=0;i<pending.length;i++){
          const state=pending[i]
          if(state[0][0]===4)throw Error('Missing red block retreat')
          for(const move of moves(state)){
            if(!move[0]&&move[1]<0)continue
            const next=shifted(state,move), id=key(next)
            if(!visited.has(id)){visited.add(id);pending.push(next)}
          }
        }
        let state=puzzle,count=0
        while(state[0][0]!==4&&count<60){
          const move=solve(state)
          if(!move)throw Error('Unsolvable board')
          state=shifted(state,move)
          count++
        }
        if(state[0][0]!==4||count<22)throw Error('Unexpected hard board length')
        return count
      })
    })
    console.log('Unblock hard levels, forced red retreat:',hard.join(', '))
    await page.screenshot({path:'unblock-review.png'})
    await page.evaluate(() => go('home'))
    assert(await page.evaluate(() => !g.draw && !background))
    for(let i=0;i<100;i++){
      await page.evaluate(game => {choose(game);start()},i)
      await page.waitForFunction(game => mode === 'play' && id === game,i)
      await page.evaluate(() => paint())
    }
    // Search: diacritics, several words, no match, clearing, and opening the only result by touch.
    await page.evaluate(() => go('home'))
    const field=page.locator('#game-search input')
    await page.waitForFunction(() => !dirty)
    const query=async text=>{await field.fill(text);await page.waitForFunction(() => !dirty);return page.evaluate(() => listedGames().map(i => names[i]))}
    assert.equal((await query('')).length,97)
    assert.deepEqual(await query('wąż'),await query('WAZ'))
    assert.equal((await query('waz'))[0],'Wąż liczb')
    assert((await query('szach')).includes('Szachy'))
    assert.deepEqual(await query('xyzq'),[])
    await page.screenshot({path:'search-none-review.png'})
    assert.deepEqual(await query('łazik'),['Szalony łazik'])
    await page.screenshot({path:'search-review.png'})
    await page.touchscreen.tap(180,215)
    await page.waitForFunction(() => mode==='select' && id===39)
    await field.waitFor({state:'hidden'})
    await page.evaluate(() => go('home'))
    await page.locator('#game-search button').click()
    assert.equal(await page.evaluate(() => searchText+listedGames().length),'97')
    assert.equal(await page.evaluate(() => save.recent[0]),39)
    await page.evaluate(() => {category=4;paint()})
    assert.equal(await page.evaluate(() => listedGames()[0]),39)
    await page.evaluate(() => {category=0})
    // Two people on one device: both sides are moved by input and nobody answers for them.
    const pairs = await page.evaluate(() => {
      const wait=()=>{for(let i=0;i<60;i++){tick++;g.step()}},wins=save[`best21-16-0`]||0
      const out=[]
      for(const game of [15,16,33])save['boardMode'+game]='local'
      choose(16);paint();startRound()
      const t=board(3,3,200,212,117)
      for(const i of [0,3,1,4,2]){g.input(0,t.x(i),t.y(i));wait()}
      out.push(mode,g.result)
      if((save['best21-16-0']||0)!==wins)throw Error('A shared game counted as a win over the bot')
      paint()
      choose(33);startRound()
      for(const col of [0,1,0,1,0,1,0]){g.input(0,171+94*col+40,300);wait()}
      out.push(mode,g.result)
      choose(15);startRound()
      const k=board(8,8,79,196,102)
      for(const i of [40,33,17,26]){g.input(0,k.x(i),k.y(i))}
      wait()
      paint();out.push(g.info)
      g.input(0,k.x(33),k.y(33));g.input(0,k.x(19),k.y(19))
      paint();out.push(g.info)
      for(const game of [15,16,33])delete save['boardMode'+game]
      return out
    })
    assert.deepEqual(pairs.slice(0,4),['won','Wygrywa kółko!','won','Wygrywa zielony!'])
    assert(pairs[4].includes('jasne')||pairs[4].includes('Kontynuuj'))
    console.log('Search, recent games and two people on one device OK',pairs.slice(4).join(' | '))
    for(const mode2 of ['bot','local','online'])await page.evaluate(m => {save.boardMode15=m;choose(15);paint()},mode2),await page.screenshot({path:'mode-'+mode2+'-review.png'})
    await page.evaluate(() => {delete save.boardMode15;go('home')})
    // The 3.5 games offer one level, old results move to it, and longer games continue into the next pack.
    const levels = await page.evaluate(() => {
      const kept=JSON.stringify(save)
      for(const i of [35,36,37,38,40,41,42,44,45,46]){
        choose(i);paint()
        if(D!==1||levelPacks(i).length!==1)throw Error('Difficulty left in '+i)
      }
      id=43;D=0;L=9
      if(!hasNextStage()||stageLabel()!=='Etap 10')throw Error('Pack end')
      D=3;if(hasNextStage()||stageLabel()!=='Etap 40')throw Error('Last pack')
      id=9;D=0;L=9;if(hasNextStage())throw Error('Old games changed')
      save=JSON.parse(kept);go('home')
      localStorage.orbit2=JSON.stringify({'s35-2-3':3,'best21-36-0':77})
      return 1
    })
    await page.reload()
    await page.waitForFunction(() => window.loaded===1)
    assert.deepEqual(await page.evaluate(() => [save[key(35,1,3)],save['best21-36-1'],total(35)]),[3,77,3])
    for(let i=0;i<100;i++)await page.evaluate(i => new Promise(done => loadGame(i,done)),i)
    const vials = await page.evaluate(() => {
      const report=[]
      for(let level=0;level<30;level++){
        id=32;D=Math.floor(level/10);L=level%10
        const began=performance.now()
        startRound()
        const setup=performance.now()-began, path=g.solution()
        if(!path)throw Error('Unsolvable vials '+level)
        path.forEach(move=>{if(!g.pour(move[0],move[1]))throw Error('Illegal pour '+level)})
        if(mode!=='won'||stars!==3)throw Error('Vials not finished '+level)
        report.push(path.length+'/'+setup.toFixed(1)+'ms')
      }
      return report
    })
    console.log('Vials, moves and setup time:',vials.join(' '))
    const four = await page.evaluate(() => {
      const results={won:0,lost:0,draw:0}
      let slowest=0
      for(let level=0;level<30;level++){
        id=33;D=Math.floor(level/10);L=level%10;save.stages33=true
        startRound()
        for(let i=0;i<9000&&mode==='play';i++){
          g.play(g.best(1,3))
          const began=performance.now()
          g.step()
          slowest=Math.max(slowest,performance.now()-began)
          const sum=g.cells().reduce((a,b)=>a+b,0)
          if(Math.abs(sum)>1)throw Error('Turn order broken')
          if(i%25===0)paint()
        }
        if(mode==='play')throw Error('Four in a row did not finish')
        results[g.penalty===2?'draw':mode]++
      }
      delete save.stages33
      return {results,slowest}
    })
    console.log('Four in a row, 30 stages:',JSON.stringify(four))
    for(const [game,file] of [[32,'vials'],[33,'four']]){
      await page.evaluate(game=>{D=2;L=6;id=game;startRound();if(game===33)for(let i=0;i<900&&mode==='play'&&g.cells().filter(Boolean).length<18;i++){g.play(g.best(1,2));g.step()};gameHelp();paint()},game)
      await page.screenshot({path:file+'-review.png'})
      await page.evaluate(()=>go('home'))
    }
    await page.setViewportSize({width:768,height:1024})
    await page.waitForFunction(() => portrait)
    for(const [game,file] of [[32,'vials'],[33,'four']]){
      await page.evaluate(game=>{D=1;L=6;id=game;startRound();paint()},game)
      await page.screenshot({path:file+'-portrait-review.png'})
    }
    await page.evaluate(() => {choose(18);save.chessMode='online';paint()})
    await page.evaluate(() => {
      const b=buttons.find(b=>b[0]>370&&b[1]===653)
      if(!b)throw Error('Missing InkDeck join button')
      b[4]()
    })
    assert(await page.locator('.orbit-dialog input').isVisible())
    await page.getByText('Anuluj').click()
    const onlineChecks = await page.evaluate(() => {
      const original=inkRequest, sent=[]
      let currentType, opening
      const code='ABCD2345'
      inkRequest=(payload,done)=>{
        sent.push(payload)
        done(null,{ok:true,game:currentType,code,side:0,joined:true,revision:sent.length,
          token:'a'.repeat(64),state:{board:opening,turn:0,seconds:0,over:false},
          legal: currentType==='ttt'?[{to:0}]:[{from:40,to:33}]})
      }
      choose(16)
      currentType='ttt'
      opening=Array(9).fill('')
      hacketAdmin=true
      openInkGame('ttt','create')
      g.input(0,300,200)
      if(hacketAdmin||sent[1].move.to!==0||'from' in sent[1].move)throw Error('Incorrect online tic-tac-toe payload')
      choose(15)
      currentType='checkers'
      opening=Array(64).fill(0)
      opening[40]=1
      openInkGame('checkers','join',code)
      const boardUi=board(8,8,79,196,103)
      g.input(0,boardUi.x(40),boardUi.y(40))
      g.input(0,boardUi.x(33),boardUi.y(33))
      if(sent[3].move.from!==40||sent[3].move.to!==33)throw Error('Incorrect online checkers payload')
      if(readInkRoom('ttt').code!==code||readInkRoom('checkers').code!==code)throw Error('Room saves are not independent')
      inkRequest=original
      storeInkRoom('ttt',null);storeInkRoom('checkers',null)
      go('hacket')
      return sent.map(x=>x.action)
    })
    assert.deepEqual(onlineChecks,['create','move','join','move'])
    await page.waitForFunction(()=>mode==='hacket'&&buttons.length===6)
    for(let i=0;i<3;i++)await page.touchscreen.tap(512,112)
    assert(!(await page.locator('.orbit-dialog').count()))
    await page.waitForTimeout(1000)
    await page.touchscreen.tap(512,112)
    await page.locator('.orbit-dialog input').waitFor({state:'visible'})
    assert(await page.locator('.orbit-dialog input').evaluate(field=>field===document.activeElement))
    await page.locator('.orbit-dialog input').fill('CaRlson56')
    await page.getByRole('button',{name:'OK',exact:true}).click()
    // The first use of a code is explained in a window with its own OK.
    await page.waitForFunction(()=>orbitaDialog&&!orbitaDialog.querySelector('input'))
    await page.getByRole('button',{name:'OK',exact:true}).click()
    assert.equal(await page.evaluate(()=>orbitaDialog),null)
    await page.evaluate(()=>{choose(18);startRound()})
    assert(await page.evaluate(()=>g.freeHints&&save.arrows))
    await page.evaluate(()=>{save.arrows=false;startRound()})
    assert.equal(await page.evaluate(()=>g.freeHints),false)
    await page.setViewportSize({width:390,height:844})
    await page.evaluate(()=>go('hacket'))
    await page.waitForFunction(()=>portrait&&buttons.length===6)
    const title=await page.locator('canvas').evaluate(canvas=>{
      const rect=canvas.getBoundingClientRect()
      return {x:rect.left+rect.width/2,y:rect.top+112*rect.height/canvas.height}
    })
    for(let i=0;i<4;i++)await page.touchscreen.tap(title.x,title.y)
    await page.locator('.orbit-dialog input').fill('589(&&Admin')
    await page.getByRole('button',{name:'OK',exact:true}).click()
    // The first use of a code is explained in a window with its own OK.
    await page.waitForFunction(()=>orbitaDialog&&!orbitaDialog.querySelector('input'))
    await page.getByRole('button',{name:'OK',exact:true}).click()
    assert.equal(await page.evaluate(()=>orbitaDialog),null)
    const hidden=await page.evaluate(()=>{
      choose(18);startRound()
      const cells=board(8,8,79,196,103)
      g.input(0,cells.x(52),cells.y(52))
      g.input(0,cells.x(27),cells.y(27))
      paint()
      const moved=g.info.indexOf('Białe')!==0
      for(let i=0;i<3;i++)gameHelp()
      return moved&&!hacketAdmin
    })
    assert(hidden,'Admin cheat and triple-tap disable')
    await page.evaluate(()=>{save['v32s9-2-4']=3;persist()})
    await page.reload()
    await page.waitForFunction(()=>loaded===1)
    assert.equal(await page.evaluate(()=>save[key(9,2,4)]),3)
    console.log('Online moves, separate rooms, offline Hacket, one-round hints and saved levels OK')
    await page.setViewportSize({width:1024,height:768})
    await page.goto('file://'+path.resolve('Orbita-'+version+'.html'))
    await page.waitForFunction(() => window.loaded===1 && window.buttons.length>10)
    assert.equal(await page.evaluate(() => games.filter(Boolean).length),0)
    await page.evaluate(() => {choose(0);start()})
    await page.waitForFunction(() => mode==='play' && backgroundReady)
    assert.equal(await page.evaluate(() => games.filter(Boolean).length),1)
    const phone = await browser.newPage({ viewport: {width:393,height:852}, isMobile:true, hasTouch:true, deviceScaleFactor:3 })
    phone.setDefaultTimeout(7500)
    phone.on('pageerror', error => errors.push(error.message))
    await phone.goto(base)
    await phone.waitForFunction(() => loaded===1 && buttons.length>8)
    await phone.evaluate(() => {
      Object.assign(document.getElementById('orbita-stage').style,{top:'59px',bottom:'34px'})
      resize()
    })
    await phone.waitForFunction(() => phoneLayout && portrait && cv.height>1024 && buttons.length>8)
    const dimensions = await phone.evaluate(() => {
      const area = cv.getBoundingClientRect()
      return {y:area.top,bottom:area.bottom,stretch:Math.abs(area.width/area.height-cv.width/cv.height)}
    })
    assert(dimensions.y>=59 && dimensions.bottom<=819 && dimensions.stretch<0.001)
    const touch = async (x,y) => {
      const location=await phone.evaluate(([x,y])=>{
        const area=cv.getBoundingClientRect()
        return [area.left+x*area.width/cv.width,area.top+y*area.height/cv.height]
      },[x,y])
      await phone.touchscreen.tap(...location)
    }
    await phone.waitForFunction(() => !dirty)
    await phone.screenshot({path:'iphone-menu-review.png'})
    // The list of all games lies below the strips of chosen games: scroll to the card of the first game and tap it.
    const card = await phone.evaluate(() => {
      const real=tileCard;let found=null
      tileCard=function(i,x,y,w,h,isNew){if(i===0&&w>300)found=[x+w/2,y+150];return real(i,x,y,w,h,isNew)}
      for(pan=0;pan<=maxPan&&!(found&&found[1]<cv.height-60);pan+=200){found=null;paint()}
      tileCard=real;speedY=0;dirty=true;return found&&[found[0],found[1]]
    })
    assert(card,'the card of the first game');await phone.evaluate(()=>{pan-=200;paint()})
    await touch(...card)
    await phone.waitForFunction(() => mode==='select' && buttons.length>=7)
    await touch(384,885+await phone.evaluate(() => phoneGameInset))
    await phone.waitForFunction(() => mode==='play' && id===0 && buttons.length>0)
    await touch(380,705+await phone.evaluate(() => phoneGameInset))
    assert(await phone.evaluate(() => g.run))
    await phone.evaluate(()=>{choose(4);start()})
    await phone.waitForFunction(()=>mode==='play'&&id===4&&!dirty)
    const inset=await phone.evaluate(()=>phoneGameInset)
    await touch(423,754+inset)
    const stick = await phone.evaluate(()=>!!g.run)
    assert(stick,'The portrait joystick has to reach the game input handler')
    await phone.setViewportSize({width:852,height:393})
    await phone.evaluate(() => {
      Object.assign(document.getElementById('orbita-stage').style,{top:'0px',bottom:'21px',left:'59px',right:'59px'})
      resize()
    })
    await phone.waitForFunction(() => !portrait && mode==='pause' && buttons.length>=3)
    const landscape = await phone.evaluate(() => {
      const area=cv.getBoundingClientRect()
      return {width:area.width,height:area.height}
    })
    assert(Math.abs(landscape.width/landscape.height-4/3)<0.001)
    await touch(512,405)
    await phone.waitForFunction(() => mode==='play')
    await phone.screenshot({path:'iphone-landscape-review.png'})
    console.log('iPhone portrait safe area, real touches and landscape rotation OK')
    assert.deepEqual(errors,[])
    console.log('Startup, 100 game modules, Hacket, tour, animation and standalone HTML OK')
  } finally { await browser.close() }
}
run().catch(error => { console.error(error);process.exitCode=1 }).finally(() => server.close())
