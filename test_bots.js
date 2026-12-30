// Strength of the arcade and board bots, two people on one device, and the discreet Hacket helper.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('./test_setup')
;(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[]
  const version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1]
  const open=async()=>{const page=await browser.newPage({viewport:{width:1024,height:768}});page.on('pageerror',e=>errors.push(e.message))
    await page.goto('file://'+path.resolve('Orbita-'+version+'.html'));await page.waitForFunction(()=>window.loaded===1)
    await page.evaluate(()=>{frame=function(){};window.onblur=null});for(const i of [1,15,16,18,23,24,33])await page.evaluate(i=>new Promise(r=>loadGame(i,r)),i);return page}
  const [pong,ball,rest]=await Promise.all([open(),open(),open()])
  await Promise.all([(async()=>{
    // A model of a decent player: limited speed, late reaction and misjudged landings.
    const wins=await pong.evaluate(()=>[0,1,2,3,4].map(level=>{let won=0,length=0;const games=60
      for(let n=0;n<games;n++){save.boardMode1='bot';save.stages1=false;id=1;D=level;startRound();seed+=n*7919;let want=414,wait=0,last=0
        for(let t=0;t<40000&&mode==='play';t++){tick++;const q=g.probe();if(q.u<0&&last>=0){wait=8;want=null}last=q.u
          if(q.u<0&&wait-->0);else if(q.u<0&&want===null)want=q.land+(Math.random()-.5)*2*(45+Math.abs(q.v)*3+Math.abs(q.u)*2)+(Math.random()-.5)*60;else if(q.u>0)want=414
          const to=want===null?q.p:q.p+Math.max(-13,Math.min(13,want-q.p));g.input(1,60,to);g.step();length++}
        if(mode==='play')throw Error('Endless pong');won+=mode==='won'}
      return [Math.round(won/games*100),Math.round(length/games/30)]}))
    console.log('Pong, player wins % and seconds per match, easy to master:',JSON.stringify(wins))
    assert(wins[0][0]>wins[1][0]&&wins[1][0]>wins[2][0]&&wins[2][0]>wins[3][0]&&wins[3][0]>wins[4][0]&&wins[4][0]>0&&wins[3][0]<40)
    await pong.evaluate(()=>{save.boardMode1='local';id=1;D=1;startRound();g.input(0,60,200);g.input(0,900,600);if(g.probe().p!==200||g.probe().b!==600)throw Error('Two paddles');for(let i=0;i<90;i++)g.step();paint()})
    await pong.screenshot({path:'pong-review.png'})
    const ends=await pong.evaluate(()=>{for(let t=0;t<40000&&mode==='play';t++)g.step();return g.result});assert(/Wygrywa/.test(ends))
  })(),(async()=>{
    const score=await ball.evaluate(()=>{const F=Math.floor
      const old=()=>{const q=g.probe(),rank=j=>{const z=12-F(j/9);return (z===12?1000:z===0?-1000:10*z)+(q.wall(j)||q.used[j]?6:0)-Math.abs(j%9-4)};return q.opts.slice().sort((a,b)=>rank(b)-rank(a))[0]}
      let wins=0;const games=16;for(let n=0;n<games;n++){save.boardMode24='local';id=24;D=1;startRound()
        for(let i=0;i<4&&mode==='play';i++){const o=g.probe().opts.filter(j=>j>26&&j<90);g.play(o[(n*7+i*3)%o.length])}
        while(mode==='play')g.play(g.probe().turn?g.solve(1,30,45):old());wins+=/czerwony/.test(g.result)}
      return wins+' / '+games})
    console.log('Paper football, new bot against the old one:',score);assert(parseInt(score)>=13)
    // The real turn of the hard bot, frame by frame.
    const frames=await ball.evaluate(()=>{save.boardMode24='bot';save.stages24=false;id=24;D=2;startRound();g.play(49);let worst=0,n=0;const t0=performance.now()
      while(mode==='play'&&g.probe().turn&&n++<3000){const t=performance.now();g.step();worst=Math.max(worst,performance.now()-t)}return {worst:Math.round(worst),total:Math.round(performance.now()-t0)}})
    console.log('Paper football, hard bot turn in ms:',JSON.stringify(frames));assert(frames.worst<200)
    await ball.evaluate(()=>{if(mode==='play')paint()});await ball.screenshot({path:'football-review.png'})
  })(),(async()=>{
    // Ludo with two people: only red and blue may roll by hand, and the game ends.
    const ludo=await rest.evaluate(()=>{save.boardMode23='local';id=23;D=1;startRound();let taps=0
      for(let t=0;t<400000&&mode==='play';t++){if(/^Ruch/.test((paint(),g.info))){const cells=board(11,11,57,198.5,102);const roll=buttons.find(b=>b[0]===842);roll[4]();for(let i=0;i<121;i++)g.input(0,cells.x(i),cells.y(i));taps++}g.step()}
      return g.result+' '+taps})
    console.log('Ludo for two:',ludo);assert(/Wygrywa/.test(ludo))
    const helper=await rest.evaluate(()=>{const out={};const real=whisper;let n=0;whisper=function(){n++;real.apply(this,arguments)}
      for(const game of [1,15,16,18,24,33]){save['boardMode'+game]='bot';save['stages'+game]=false;save.chessMode='bot';save.localChess=false;id=game;D=1;hacketAdmin=false;startRound();if(game===1){g.input(0,60,400);for(let i=0;i<30;i++)g.step()}
        n=0;paint();const off=n;hacketAdmin=true;n=0;paint();const on=n;g.online=true;n=0;paint();out[game]=[off,on>0,n];g.online=false;hints=0;gameHelp();if(hints)throw Error('Helper costs a star')}
      hacketAdmin=true;id=18;D=1;startRound();paint();whisper=real;return out})
    await rest.screenshot({path:'helper-review.png'})
    console.log('Hidden helper [off, on, online]:',JSON.stringify(helper));for(const k in helper)assert.deepEqual(helper[k],[0,true,0],'game '+k)
    for(const code of ['589(&&Admin','589&&(Admin']){await rest.evaluate(()=>{hacketAdmin=false;hacketTaps=0;go('hacket');for(let i=0;i<4;i++)hitHacket()});await rest.locator('.orbit-dialog input').fill(code);await rest.getByRole('button',{name:'OK',exact:true}).click();assert(await rest.evaluate(()=>hacketAdmin),code);if(await rest.evaluate(()=>!!orbitaDialog))await rest.getByRole('button',{name:'OK',exact:true}).click()}
    await rest.evaluate(()=>{save.stages1=false;save.boardMode1='bot';choose(1);D=3;paint()});await rest.screenshot({path:'pong-select-review.png'})
  })()])
  assert.deepEqual(errors,[]);await browser.close();console.log('Bots, two people and the helper OK')
})().catch(e=>{console.error(e);process.exit(1)})
