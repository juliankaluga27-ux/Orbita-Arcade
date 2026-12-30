// Rules (known move counts), strength and responsiveness of the chess and draughts engine.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('./test_setup')
const E=new Function(fs.readFileSync('engine.js','utf8').split('\nvar localEngine')[0]+';return orbitaEngine()')()
const P={p:1,n:2,b:3,r:4,q:5,k:6}
const fen=f=>{const [b,t,c,e]=f.split(' '),a=[];for(const h of b)if(h==='/')continue;else if(+h)for(let i=0;i<+h;i++)a.push(0);else a.push((h===h.toLowerCase()?-1:1)*P[h.toLowerCase()])
  return {a,turn:t==='w'?1:-1,castle:(c.includes('Q')?4:0)|(c.includes('K')?8:0)|(c.includes('q')?1:0)|(c.includes('k')?2:0),ep:e==='-'?-1:(8-+e[1])*8+e.charCodeAt(0)-97,half:0}}
const positions=[['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -',[20,400,8902]],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -',[48,2039,97862]],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -',[14,191,2812]],['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -',[6,264,9467]],['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -',[44,1486,62379]]]
const start=(N,r)=>Array.from({length:N*N},(_,i)=>(i%N+(i/N|0))%2?(i<N*r?-1:i>=N*(N-r)?1:0):0)
const rules=(size,long=true,most=true)=>({size,long,most})
;(async()=>{
  for(const [f,counts] of positions)counts.forEach((n,i)=>assert.equal(E.chess.perft(fen(f),i+1),n,f))
  ;[[8,3,[7,49,302,1469,7473]],[10,4,[9,81,658,4265,27117]]].forEach(([N,r,counts])=>counts.forEach((n,i)=>assert.equal(E.draughts.perft(start(N,r),1,rules(N),i+1),n)))
  // Flying king, obligatory largest capture, men capture backwards, passing the last row does not crown.
  let a=Array(64).fill(0);a[56]=2;assert.equal(E.draughts.moves(a,1,rules(8)).length,7);assert.equal(E.draughts.moves(a,1,rules(8,false,false)).length,1)
  a[35]=-1;let m=E.draughts.moves(a,1,rules(8));assert(m.length===4&&m.every(q=>q.c[0]===35))
  a=Array(64).fill(0);a[28]=1;a[37]=-1;m=E.draughts.moves(a,1,rules(8));assert.deepEqual(m[0].p,[28,46])
  a=Array(64).fill(0);a[42]=1;a[33]=-1;a[35]=-1;a[21]=-1;m=E.draughts.moves(a,1,rules(8));assert(m.length===1&&m[0].c.length===2,'largest capture')
  a=Array(64).fill(0);a[19]=1;a[10]=-1;a[12]=-1;a[26]=0;m=E.draughts.moves(a,1,rules(8));assert.equal(E.draughts.play(a,m[0],rules(8)).filter(v=>v===2).length,1)
  a=Array(64).fill(0);a[17]=1;a[10]=-1;a[12]=-1;m=E.draughts.moves(a,1,rules(8));assert(m.length===1&&m[0].c.length===2);assert.equal(E.draughts.play(a,m[0],rules(8))[m[0].p[2]],1)
  const mate=E.think({game:'chess',position:fen('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq -'),depth:40,ms:500});assert.deepEqual(mate.move.slice(0,2),[45,13])
  // The full strength must beat the easy one, as either side.
  const draughts=(strong,N)=>{let q=start(N,N/2-1),side=1;const past=[];for(let n=0;n<160;n++){const list=E.draughts.moves(q,side,rules(N));if(!list.length)return -side
    const x=E.think({game:'draughts',position:q,side,rules:rules(N),past:past.slice(-20),depth:side===strong?40:1,ms:side===strong?60:50});past.push([q,side]);q=E.draughts.play(q,x.move,rules(N));side=-side}
    return Math.sign(q.reduce((s,v)=>s+(Math.abs(v)===2?3*Math.sign(v):v),0))}
  for(const [strong,N] of [[1,8],[-1,8],[1,10]])assert.equal(draughts(strong,N),strong,'strong side '+strong+' on '+N)
  // A chosen rating: legal moves, less work than the full engine, and a higher rating beats a lower one.
  const from=start(8,3);for(const elo of [400,1000,1600,2200]){const x=E.think({game:'draughts',position:from,side:1,rules:rules(8),past:[],depth:40,ms:400,elo});assert(E.draughts.moves(from,1,rules(8)).some(m=>m.p.join()===x.move.p.join()))
    const y=E.think({game:'chess',position:fen(positions[0][0]),past:[],depth:40,ms:400,elo});assert(y.move.length===3&&(elo>1000||y.nodes<8000))}
  let points=0;for(let n=0;n<12;n++){let q=start(8,3),side=1,won=0;const strong=n%2?1:-1;for(let i=0;i<120;i++){const list=E.draughts.moves(q,side,rules(8));if(!list.length){won=-side;break}
    q=E.draughts.play(q,E.think({game:'draughts',position:q,side,rules:rules(8),past:[],depth:40,ms:500,elo:side===strong?1100:400}).move,rules(8));side=-side}
    points+=won===strong?1:won?0:.5}
  assert(points>=8,'Elo 1100 against 400: '+points+' of 12')
  console.log('Elo 1100 against 400: '+points+' of 12')
  console.log('Rules, mate in one and draughts strength OK')

  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[]
  const visit=async noWorker=>{
    const page=await browser.newPage({viewport:{width:1024,height:768}});page.on('pageerror',e=>errors.push(e.message))
    if(noWorker)await page.addInitScript(()=>{window.Worker=function(){throw Error('no workers')}})
    const version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1]
    await page.goto('file://'+path.resolve('Orbita-'+version+'.html'));await page.waitForFunction(()=>window.loaded===1)
    const open=async(game,level,extra)=>{await page.evaluate(([game,level,extra])=>{Object.assign(save,extra);choose(game);D=level;start()},[game,level,extra||{}]);await page.waitForFunction(i=>mode==='play'&&id===i&&g.probe,game);await page.evaluate(()=>{stockfishFits=stockfishBasic=false})}
    // While the engine thinks, frames must keep coming.
    const reply=(play,turn)=>page.evaluate(([play,turn])=>new Promise(done=>{
      const back=new Function('return '+turn);new Function(play)()
      let worst=0,prev=performance.now(),began=prev
      ;(function tickFrame(){const now=performance.now();worst=Math.max(worst,now-prev);prev=now
        if(back()&&now-began>600||now-began>9000)done({worst:Math.round(worst),took:Math.round(now-began),back:back(),worker:!!engineWorker,broken:engineBroken})
        else requestAnimationFrame(tickFrame)})()
    }),[play,turn])
    await open(18,2);const chess=await reply('g.play([52,36,0])','g.probe().z.turn>0&&!g.probe().thinking')
    await page.evaluate(()=>paint());if(!noWorker)await page.screenshot({path:'chess-review.png'})
    const tap='const q=g.probe(),m=q.legal[0];g.input(0,q.board.x(m.p[0]),q.board.y(m.p[0]));m.p.slice(1).forEach(i=>g.input(0,q.board.x(i),q.board.y(i)))'
    await open(15,2);const polish=await reply(tap,'g.probe().side>0&&!g.probe().thinking')
    assert.equal(await page.evaluate(()=>g.probe().rules.name),'Polskie 8×8')
    if(!noWorker){
      await page.evaluate(()=>paint());await page.screenshot({path:'draughts-review.png'})
      await open(15,2,{draughts:1});const big=await reply(tap,'g.probe().side>0&&!g.probe().thinking');assert(big.back)
      await page.evaluate(()=>paint());await page.screenshot({path:'draughts10-review.png'})
      await page.evaluate(()=>{save.draughts=0;choose(15);paint()});await page.screenshot({path:'draughts-select-review.png'})
      await page.setViewportSize({width:768,height:1024});await page.waitForTimeout(400)
      await page.evaluate(()=>{choose(15);paint()});await page.screenshot({path:'draughts-select-portrait-review.png'})
      for(const [size,name] of [[[768,1024],'portrait'],[[1024,768],'landscape']]){
        await page.setViewportSize({width:size[0],height:size[1]});await page.waitForTimeout(400)
        for(const game of [15,18]){await page.evaluate(game=>{save.chessMode='bot';choose(game);D=3;save['d'+game]=3;paint()},game);await page.waitForFunction(()=>mode==='select');await page.evaluate(()=>paint());await page.screenshot({path:'elo'+game+'-'+name+'-review.png'})}
      }
      const rating=await page.evaluate(()=>{setElo(1437);const a=eloOf(18);setElo(9999);const b=eloOf(18);setElo(700);choose(18);return [a,b,D,engineLimits(3,18).elo]});assert.deepEqual(rating,[1450,2200,3,700])
      await open(18,3);const custom=await reply('g.play([52,36,0])','g.probe().z.turn>0&&!g.probe().thinking');assert(custom.back)
      // Leaving during the search must cancel it.
      await open(18,2);await page.evaluate(()=>{g.play([52,36,0]);for(let i=0;i<20;i++)g.step();go('home')});await page.waitForTimeout(2600);assert.equal(await page.evaluate(()=>mode),'home')
    }
    await page.close();return {chess,polish}
  }
  // A processor 12 times slower: moves still arrive and the limit switches on.
  const crawl=await browser.newPage({viewport:{width:1024,height:768}});crawl.on('pageerror',e=>errors.push(e.message))
  await crawl.addInitScript(()=>{window.Worker=function(){throw Error('no workers')}})
  await crawl.goto('file://'+path.resolve('Orbita-'+/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1]+'.html'));await crawl.waitForFunction(()=>window.loaded===1)
  await crawl.evaluate(()=>{choose(18);D=2;start()});await crawl.waitForFunction(()=>mode==='play'&&g.probe)
  await (await crawl.context().newCDPSession(crawl)).send('Emulation.setCPUThrottlingRate',{rate:12})
  const slow=await crawl.evaluate(()=>new Promise(done=>{const z=g.probe().z,t=performance.now();askEngine({game:'chess',position:z,past:[],depth:40,ms:2200},a=>done({took:Math.round(performance.now()-t),depth:a.depth,legal:g.probe().legal.some(m=>m.join()===a.move.join()),speed:Math.round(engineSpeed)}))}))
  console.log('slow processor',JSON.stringify(slow));assert(slow.legal&&slow.took<1200);await crawl.close()
  const [normal,plain]=await Promise.all([visit(false),visit(true)])
  console.log('worker',JSON.stringify(normal));console.log('no worker',JSON.stringify(plain))
  for(const r of [normal,plain])assert(r.chess.back&&r.polish.back)
  assert(normal.chess.worker&&normal.chess.worst<200&&normal.polish.worst<200,'the screen stays responsive')
  assert(plain.chess.broken&&plain.chess.worst<450,'the fallback is short')
  assert.deepEqual(errors,[]);await browser.close();console.log('Engine in the background and the limited fallback OK')
})().catch(e=>{console.error(e);process.exit(1)})
