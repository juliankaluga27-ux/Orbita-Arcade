// Chess clock, arrows from the code, and the review of two-player and online games. Rooms are played against a stand-in.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('./test_setup')
const version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1]
;(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[],url='file://'+path.resolve('Orbita-'+version+'.html')
  const open=async(size,seed={})=>{const x=await browser.newContext({viewport:size,serviceWorkers:'block'});const page=await x.newPage();page.on('pageerror',e=>errors.push(e.stack));await page.addInitScript(s=>{localStorage.orbit2=JSON.stringify(Object.assign({lang:'pl',tour:1,seenTour:1},s))},seed);await page.goto(url);await page.waitForFunction(()=>window.loaded===1&&menuReady);await page.evaluate(()=>{window.press=t=>{paint();const b=buttons.concat().reverse().find(b=>b.t===t);if(!b)throw Error('No button '+t);b[4]()};const real=btn;btn=function(x,y,w,h,s,fn,col){const n=buttons.length;real(x,y,w,h,s,fn,col);if(buttons.length>n)buttons[buttons.length-1].t=s}});return page}
  const wide={width:1024,height:768},tall={width:768,height:1024}
  const local=async(page,time,add)=>{await page.evaluate(([t,a])=>{save.clockTime=t;save.clockAdd=a;save.chessMode='local';save.localChess=true;choose(18)},[time,add]);await page.waitForFunction(()=>gameReady(18));await page.evaluate(()=>{paint();start()});await page.waitForFunction(()=>mode==='play'&&id===18&&g.probe)}
  const clocks=async()=>{
    const page=await open(wide)
    await page.evaluate(()=>{save.chessMode='local';save.localChess=true;choose(18)});await page.waitForFunction(()=>gameReady(18));await page.evaluate(()=>{press('Bez zegara');press('Czas: 1 min');press('Bez dodawania');press('Dodawane: 1 s');paint()});assert.deepEqual(await page.evaluate(()=>[save.clockTime,save.clockAdd]),[120,2]);await page.screenshot({path:'clock-menu-review.png'})
    await local(page,60,3);const left=()=>page.evaluate(()=>g.keep()[4].left)
    await page.waitForTimeout(700);assert.deepEqual(await left(),[60,60],'waits for the first move')
    await page.evaluate(()=>g.play([52,36,0]));await page.waitForTimeout(1300);let q=await left();assert(q[0]===63&&q[1]<59&&q[1]>57.5,q.join());await page.evaluate(()=>paint());await page.screenshot({path:'clock-review.png'})
    await page.evaluate(()=>pause());await page.waitForTimeout(2200);await page.evaluate(()=>go('play'));await page.waitForTimeout(150);const after=await left();assert(q[1]-after[1]<.8,'pause stops the clock '+q[1]+' '+after[1])
    // Undo gives the time back, and a kept round keeps the clock.
    await page.evaluate(()=>{g.play([12,28,0]);press('Cofnij')});q=await left();assert(q[0]===63&&q[1]<60&&q[1]>57)
    const kept=await page.evaluate(()=>{const k=JSON.parse(JSON.stringify(g.keep()));startRound();g.restore(k);return g.keep()[4].add+g.keep()[1].length});assert.equal(kept,4)
    await page.evaluate(()=>{const k=g.keep();k[4].left[1]=.3;g.restore(k)});await page.waitForFunction(()=>mode==='won',null,{timeout:4000});assert.equal(await page.evaluate(()=>g.result),'Koniec czasu • wygrywają białe')
    // A bare king cannot win on time.
    await page.evaluate(()=>{startRound();g.play([52,36,0]);const k=g.keep();k[0]=Object.assign({},k[0],{a:k[0].a.map(v=>v>0&&v!==6?0:v)});k[4].left[1]=.2;g.restore(k)});await page.waitForFunction(()=>mode==='won',null,{timeout:4000});assert.equal(await page.evaluate(()=>g.result),'Koniec czasu • remis')
    assert.deepEqual(await page.evaluate(()=>[clockLabel(300),clockLabel(61.2),clockLabel(9.87),clockLabel(3600),clockLabel(0)]),['5:00','1:02','0:09,8','1:00:00','0:00'])
    await local(page,0,3);assert.equal(await page.evaluate(()=>g.keep()[4]),null);await page.close()
  }
  const arrows=async()=>{
    for(const [game,size] of [[18,wide],[15,tall]]){
      const page=await open(size,{arrows:true});await page.evaluate(()=>{window.drawn=0;const real=moveArrow;moveArrow=function(){drawn++;real.apply(null,arguments)}})
      for(const pair of [false,true]){
        if(game===18)await page.evaluate(p=>{save.chessMode=p?'local':'bot';save.localChess=p;save.d18=1;choose(18)},pair);else await page.evaluate(p=>{save.boardMode15=p?'local':'bot';save.stages15=false;choose(15);D=1},pair)
        await page.evaluate(i=>new Promise(r=>loadGame(i,r)),game);await page.evaluate(()=>{paint();start()});await page.waitForFunction(()=>mode==='play'&&g.probe)
        for(let n=0;n<2;n++){
          await page.waitForFunction(()=>{const p=g.probe();return p.view.move&&(p.view.z?p.view.z===p.z:p.view.a===p.a)},null,{timeout:15000})
          assert(await page.evaluate(()=>{drawn=0;paint();return drawn})>0,'arrow in '+game)
          if(n<1)await page.evaluate(game=>{const p=g.probe();if(game===18)g.play(p.view.move);else p.view.move.p.forEach(i=>g.input(0,p.board.x(i),p.board.y(i)))},game)
        }
        assert.equal(await page.evaluate(()=>{const n=hints;gameHelp();return hints-n}),0)
      }
      await page.evaluate(()=>paint());await page.screenshot({path:'arrows-'+game+'-review.png'})
      // Review from the pause of a two-player game.
      await page.evaluate(()=>{pause();press('Analiza partii')});await page.waitForFunction(()=>review.next===review.data.all.length,null,{timeout:15000});await page.evaluate(()=>{press('‹ Wróć')});assert.equal(await page.evaluate(()=>mode),'pause')
      await page.evaluate(()=>{save.arrows=false;go('play');startRound()});await page.waitForTimeout(900);assert.equal(await page.evaluate(()=>{drawn=0;paint();return drawn}),0);await page.close()
    }
  }
  // Plays a whole random game in a stand-in room, then opens the review.
  const room=async(kind,side,size,rules)=>{
    const page=await open(size,{lab:{online:true},arrows:true});await page.evaluate(k=>new Promise(r=>loadGame(k==='chess'?18:15,r)),kind)
    await page.evaluate(([kind,side,rules])=>{
      let revision=1,over=false,z=chessGame(),n=0;window.sent=[]
      function chessGame(){return kind==='chess'?chessStart():{a:draughtsStart(8),turn:1}}
      const R=kind==='chess'?null:roomRules(rules),all=()=>R?localEngine.draughts.moves(z.a,z.turn,R):chessMoves(z)
      const ends=m=>R?{from:m.p[0],to:m.p[m.p.length-1]}:{from:m[0],to:m[1]}
      function answer(){return {ok:true,game:kind,code:'ABCD2345',token:'a'.repeat(64),side,joined:true,revision,legal:over?[]:all().map(ends),
        state:{board:R?z.a:z.a.map(v=>v?(v>0?' PNBRQK':' pnbrqk')[Math.abs(v)]:''),turn:z.turn>0?0:1,over,winner:over?0:null,reason:over?'czas':'',rules:rules||'polish',forced:-1,seconds:R?0:300,increment:3,remaining:R?[0,0]:[254,over?0:18],clock_started:revision>1,draw_offer:null,rematch_offer:null}}}
      window.roomStep=()=>{const list=all();if(!list.length||n>=24)over=true;else{const m=list[(n*7+3)%list.length];n++;z=R?{a:localEngine.draughts.play(z.a,m,R),turn:-z.turn}:chessNext(z,m)}revision++}
      window.inkTurn=()=>z.turn>0?0:1
      window.roomNew=()=>{over=false;n=0;z=chessGame();revision++}
      inkRequest=(p,done)=>{sent.push(p);done(null,JSON.parse(JSON.stringify(answer())))}
      save.clockTime=300;save.clockAdd=3;id=kind==='chess'?18:15;openInkGame(kind,'create')
      window.poll=()=>{for(let i=0;i<1;i++){const real=Date.now;Date.now=()=>real()+9e3*(++window.skew);g.step();Date.now=real}};window.skew=0
    },[kind,side,rules])
    const first=await page.evaluate(()=>[sent[0].seconds,sent[0].increment]);assert.deepEqual(first,kind==='chess'?[300,3]:[0,0])
    const step=()=>page.evaluate(()=>{roomStep();skew++;poll();paint()})
    for(let n=0;n<8;n++)await step()
    // On the player's own turn the arrow shows, and without the code it does not.
    for(let n=0;n<2&&await page.evaluate(side=>inkTurn()!==side,side);n++)await step()
    await page.evaluate(()=>{window.drawn=0;for(const k of ['moveArrow','draughtsArrow'])if(typeof window[k]==='function'){const real=window[k];window[k]=function(){drawn++;real.apply(null,arguments)}}})
    await page.waitForFunction(()=>{g.step();drawn=0;paint();return drawn>0},null,{timeout:15000})
    assert.equal(await page.evaluate(()=>{save.arrows=false;drawn=0;paint();const n=drawn;save.arrows=true;return n}),0)
    assert(await page.evaluate(()=>{paint();return !buttons.some(b=>b.t==='Analiza partii')}),'no review while the game lasts');await page.screenshot({path:'room-'+kind+side+'-review.png'})
    for(let n=0;n<17;n++)await step()
    await page.evaluate(()=>{save.lab.online=false;paint();if(buttons.some(b=>b.t==='Analiza partii'))throw Error('Review without the setting');save.lab.online=true;press('Analiza partii')})
    const facts=await page.evaluate(()=>[review.data.all.length,review.data.moves.length]);assert(facts[1]>=15&&facts[0]===facts[1]+1,kind+facts)
    await page.waitForFunction(()=>review.next===review.data.all.length,null,{timeout:25000});await page.evaluate(()=>{review.at=5;review.hint=true;paint()});await page.screenshot({path:'room-'+kind+side+'-analysis-review.png'})
    await page.evaluate(()=>{press('‹ Wróć');if(mode!=='play'||!g.online)throw Error('Did not return to the room');roomNew();skew++;poll();roomStep();skew++;poll()})
    assert.equal(await page.evaluate(k=>JSON.parse(localStorage['orbitaInkLog-'+k]).list.length,kind),2,'a rematch starts a new record');await page.close()
  }
  const rules=async()=>{
    const page=await open(wide);await page.evaluate(()=>new Promise(r=>loadGame(15,r)))
    // Positions and legal moves that the InkDeck server gave in random games.
    const list=JSON.parse(fs.readFileSync(path.join(__dirname,'inkdeck-positions.json'),'utf8'))
    const bad=await page.evaluate(list=>list.filter(q=>{const got=[...new Set(localEngine.draughts.moves(q.b,q.t?-1:1,roomRules(q.r)).map(m=>m.p[0]+'-'+m.p[1]))].sort().join();return got!==q.m}).length,list);assert.equal(bad,0);console.log('InkDeck rules agree in',list.length,'positions');await page.close()
  }
  const parts={clocks,arrows,chess:()=>Promise.all([room('chess',0,wide),room('chess',1,tall)]),draughts:()=>Promise.all([room('checkers',0,tall,'english'),room('checkers',1,wide,'polish')]),rules}
  const wanted=process.argv.slice(2);let failed=0
  await Promise.all(Object.keys(parts).filter(k=>!wanted.length||wanted.includes(k)).map(k=>parts[k]().then(()=>console.log(k,'OK'),e=>{failed++;console.log('FAIL',k,e.stack.slice(0,900))})))
  await browser.close();if(errors.length){failed++;console.log(errors.slice(0,6))}
  process.exitCode=failed?1:0;if(!failed)console.log('Clock, arrows and online review OK')
})()
