// English version, settings, economy mode, new version notice, hidden engine settings, both Stockfish versions, the advantage bar and the game review.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium,live}=require('./test_setup')
const version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1],html='file://'+path.resolve('Orbita-'+version+'.html')
;(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[]
  const open=async(o={},init)=>{const context=await browser.newContext({viewport:{width:1024,height:768},...o}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));if(init)await init(page)
    await page.goto(html);await page.waitForFunction(()=>window.loaded===1);return page}
  const press=(page,label)=>page.evaluate(label=>{const real=btn;let hitIt=null;btn=function(x,y,w,h,s,fn,q){if(s===label&&!hitIt)hitIt=fn;real(x,y,w,h,s,fn,q)};paint();btn=real;if(!hitIt)throw Error('No button '+label+' in '+mode);hitIt();dirty=true;paint()},label)
  const shot=(page,name)=>page.screenshot({path:name+'-review.png'})
  const english=async(from,step)=>{
    // Every game in English: whatever is drawn must not contain Polish words.
    const page=await open({locale:'en-US'});await page.waitForFunction(()=>mode==='language'&&englishWords);await page.evaluate(()=>paint())
    if(!from)await shot(page,'language')
    await press(page,'English');assert.deepEqual(await page.evaluate(()=>[mode,save.lang,searchField.placeholder,document.documentElement.lang]),['home','en','Search 84 games','en'])
    if(!from){await page.evaluate(()=>paint());await shot(page,'english-home')}
    const left=await page.evaluate(async([from,step])=>{
      const words=s=>s.match(/[A-Za-ząćęłńóśźżĄĆĘŁŃÓŚŹŻ]{2,}/g)||[],pl={},en={};for(const k in englishWords){words(k).forEach(w=>pl[w]=1);words(englishWords[k]).forEach(w=>en[w]=1)}
      const bad={};let where='';const real=c.fillText
      const listen=q=>{q.fillText=function(s){words(''+s).forEach(w=>{if(s!=='Język  /  Language'&&(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(w)||pl[w]&&!en[w]))bad[where+': '+s]=1});return CanvasRenderingContext2D.prototype.fillText.apply(this,arguments)}}
      listen(c)
      const wait=n=>new Promise(r=>setTimeout(r,n))
      for(const m of ['home','settings','tour','hacket']){where=m;go(m);paint()}
      for(let i=0;i<tour.length;i++){go('tour');tourPage=i;paint()}
      save.lab={};labFrom='home';go('lab');paint();save.kidStages=1
      for(let k=from;k<publicGames.length;k+=step){const i=publicGames[k]
        for(const kind of boardModes[i]?boardModes[i].map(q=>q[1]):['']){
          if(kind==='online')continue
          where=names[i]+' '+kind
          if(kind){save['boardMode'+i]=kind;save['stages'+i]=kind==='stages'}
          if(i===18){await new Promise(r=>loadGame(18,r))}
          choose(i);paint();await new Promise(r=>loadGame(i,r));start();for(let n=0;n<200&&mode!=='play';n++)await wait(20)
          if(mode!=='play'){bad[where+' did not start']=1;continue}
          paint();try{g.hint()}catch(e){}dirty=true;if(mode==='play')paint()
          for(let n=0;n<40&&mode==='play';n++){if(!g.probe||n<3||![15,18].includes(i))g.step();if(n%13===0){g.input(0,300+n*9,400,[300+n*9,400],0);g.input(2,300+n*9,400,[300+n*9,400],0);if(mode==='play')paint()}}
          if(mode==='play'){end(true);paint()}
          go('home')
        }}
      return Object.keys(bad)},[from,step])
    assert.deepEqual(left,[]);await page.close()
  }
  const settings=async()=>{
    const page=await open();assert.equal(await page.evaluate(()=>mode+save.lang),'homeundefined')
    await press(page,'Ustawienia');await shot(page,'settings');await press(page,'Automatycznie');assert.equal(await page.evaluate(()=>save.eco+economy()),'ontrue')
    await press(page,'Włączony');assert.equal(await page.evaluate(()=>save.mute),true)
    await press(page,'Polski');await page.waitForFunction(()=>save.lang==='en');await page.evaluate(()=>paint());await shot(page,'settings-english');await press(page,'English');assert.equal(await page.evaluate(()=>save.lang),'pl')
    // Slow drawing switches economy mode on by itself, but never against the player's choice.
    assert.deepEqual(await page.evaluate(()=>{save.eco='auto';g={live:true};for(let i=0;i<120;i++)measurePaint(30);const a=economy();save.eco='off';const b=economy();save.eco='auto';for(let i=0;i<120;i++)measurePaint(3);return [a,b,economy()]}),[true,false,false])
    // Cards of the menu take turns and then come from the cache. A slow computer needs more frames.
    await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:6})
    assert.ok(await page.evaluate(()=>{go('home');let frames=0;do paint();while(dirty&&++frames<200);const n=Object.keys(cardCache).length;let made=0;const real=document.createElement.bind(document);document.createElement=t=>{if(t==='canvas')made++;return real(t)};paint();return n>8&&made===0}))
    await page.close()
  }
  const update=async()=>{
    const list=v=>JSON.stringify({apps:[{bundleIdentifier:'pl.other',versions:[{version:'99.0'}]},{bundleIdentifier:'pl.orbita.arcade',versions:[{version:v,localizedDescription:'Nowości: Same dobre rzeczy.\n\nReszta'}]}]})
    const fake=(answer,api)=>async page=>{await page.context().unroute(live);await page.context().route(live,r=>{const mine=/api\/v1/.test(r.request().url());if(mine)return api?r.fulfill({json:api}):r.fulfill({status:404,json:{ok:false}});return r.fulfill({body:answer,contentType:'application/json'})})}
    let page=await open({},fake(list('10.2')));await page.waitForSelector('.orbit-dialog',{timeout:9000});const text=await page.textContent('.orbit-dialog label')
    assert(text.includes('Masz: '+version)&&text.includes('Najnowsza: 10.2')&&text.includes('Same dobre rzeczy.')&&!text.includes('Reszta'));await shot(page,'update')
    await page.click('.orbit-dialog button[type=submit]');await page.evaluate(()=>{save.updateAt=0;checkUpdate(false)});await page.waitForTimeout(500);assert.equal(await page.$('.orbit-dialog'),null)
    await page.evaluate(()=>{go('settings');checkUpdate(true)});await page.waitForSelector('.orbit-dialog');await page.close()
    page=await open({},fake(list(version)));await page.waitForFunction(()=>save.updateAt>0,null,{timeout:9000});assert.equal(await page.$('.orbit-dialog'),null)
    assert.deepEqual(await page.evaluate(()=>[newer('4.10','4.9'),newer('4.9','4.10'),newer('4.6','4.6'),newer('5','4.9.9')]),[true,false,false,true]);await page.close()
    page=await open({},fake(list('1.0'),{ok:true,latest:'77.1',notes:{pl:'Z API',en:null}}));await page.waitForSelector('.orbit-dialog',{timeout:9000});assert((await page.textContent('.orbit-dialog label')).includes('Z API'));await page.close()
    page=await open({},fake('<b>',{ok:true,latest:'<img src=x>'}));await page.waitForTimeout(3200);assert.equal(await page.$('.orbit-dialog'),null);await page.close()
  }
  const code=async(page,text)=>{await page.evaluate(()=>{go('hacket');for(let i=0;i<4;i++)hitHacket()});await page.fill('.orbit-dialog input',text);await page.click('.orbit-dialog button[type=submit]')}
  const begin=async(page,game,level)=>{await page.evaluate(([game,level])=>{save.chessMode='bot';save.localChess=false;choose(game);D=level;start()},[game,level]);await page.waitForFunction(()=>mode==='play'&&g.probe)}
  const mine=(page,game)=>page.waitForFunction(game=>mode!=='play'||(game===18?g.probe().z.turn>0:g.probe().side>0)&&!g.probe().thinking,game,{timeout:25000})
  const engines=async()=>{
    const page=await open();await code(page,';SILNIK&ust ');await page.waitForSelector('.orbit-dialog');await page.click('.orbit-dialog button[type=submit]');assert.equal(await page.evaluate(()=>mode),'lab');await page.evaluate(()=>paint());await shot(page,'lab')
    assert.deepEqual(await page.evaluate(async()=>{await new Promise(r=>loadGame(18,r));id=18;const out=[];for(const e of ['auto','sf19','sf10','orbita']){save.lab.engine=e;out.push(stockfishPick(),!!stockfishLevel(4),eloTop())}save.lab.engine='auto';save.lab.chessTime=.5;save.lab.depth=6;save.lab.draughtsTime=2;out.push(engineLimits(2,18),engineLimits(4,15),engineLimits(0,18));return out}),
      [19,true,3150,19,true,3150,10,true,2850,0,false,2200,{depth:6,ms:500},{depth:6,ms:2000,master:true},{depth:1,ms:200}])
    // Stockfish 10 plays, and the bar and the arrow follow the position.
    await page.evaluate(()=>{save.lab={engine:'sf10',chessTime:.2,best:true,style:2}});await begin(page,18,4);await page.waitForFunction(()=>g.probe().view.move,null,{timeout:15000})
    await page.evaluate(()=>g.play([52,36,0]));await mine(page,18);assert.deepEqual(await page.evaluate(()=>[stockfishState,stockfishKind]),[2,10]);await page.waitForFunction(()=>g.probe().view.z===g.probe().z,null,{timeout:9000});await page.evaluate(()=>paint());await shot(page,'bar-chess')
    // 10 against the Orbita engine with equal time.
    const duel=await page.evaluate(async()=>{let out=0;for(const side of [1,-1]){let z=chessStart(),past=[],line=[]
      for(let n=0;n<160;n++){const legal=chessMoves(z);if(!legal.length){if(checked(z))out+=-z.turn*side;break}if(z.half>=100)break
        const q={game:'chess',position:z,past:z.half?past.slice(-z.half):[],line:z.half?line.slice(-z.half):[],depth:40,ms:60,style:1},a=z.turn===side?await new Promise(r=>askChess(q,{elo:0,ms:60},r)):localEngine.think(q)
        if(z.turn===side&&a.stockfish!==10)throw Error('Wrong engine '+a.stockfish);past.push(z);line.push(a.move);z=chessNext(z,a.move)}}return out});console.log('Stockfish 10 against the Orbita engine, two games:',duel);assert(duel>=1)
    await page.evaluate(()=>go('home'));assert.equal(await page.evaluate(()=>stockfishState+''+!!stockfishWorker),'0false')
    // The same code switches everything off.
    await code(page,';silnik&ust');await page.waitForSelector('.orbit-dialog');await page.click('.orbit-dialog button[type=submit]');assert.deepEqual(await page.evaluate(()=>[save.lab,lab('engine'),lab('style')]),[undefined,'auto',1]);await page.close()
  }
  const older=async()=>{ // no SIMD, as on iOS 11 to 16.3
    const page=await open({},page=>page.addInitScript(()=>{const real=WebAssembly.validate;WebAssembly.validate=b=>b.length>8&&b.length<40?false:real(b)}))
    await begin(page,18,2);assert.deepEqual(await page.evaluate(()=>[stockfishFits,stockfishPick()]),[false,10]);await page.evaluate(()=>g.play([52,36,0]));await mine(page,18);assert.deepEqual(await page.evaluate(()=>[stockfishState,stockfishKind]),[2,10]);await page.close()
  }
  const reviews=async(game,size,name)=>{
    const page=await open({viewport:size});await page.evaluate(()=>{save.lab={chessTime:.2,draughtsTime:.2}});await begin(page,game,game===18?4:4)
    if(game===15)assert.equal(await page.evaluate(()=>!!endgameBytes),true)
    for(let n=0;n<7;n++){await page.evaluate(game=>{if(mode!=='play')return
      if(game===18){const l=g.probe().legal;g.play(l[(n=>n%l.length)(tick)])}
      else{const p=g.probe(),m=p.legal[tick%p.legal.length];m.p.forEach(i=>g.input(0,p.board.x(i),p.board.y(i)))}},game);await mine(page,game)}
    if(game===15){await page.waitForFunction(()=>g.probe().view.move,null,{timeout:9000});await page.evaluate(()=>paint());await shot(page,'bar-draughts')}
    await page.evaluate(()=>{if(mode==='play'){g.result='Koniec partii';end(false)}});await page.evaluate(()=>paint());await press(page,'Analiza partii')
    await page.waitForFunction(()=>review.next===review.data.all.length,null,{timeout:30000})
    const facts=await page.evaluate(()=>{const out=[];for(let i=0;i<review.data.moves.length;i++){const v=verdict(review,i);out.push([review.data.name(review.data.moves[i]),v.grade,Math.round(v.lost)]);review.at=i;paint()}return out});console.log(name,JSON.stringify(facts));assert(facts.length>5)
    await press(page,'Następny błąd').catch(()=>{});await shot(page,'review-'+name);await press(page,'‹ Wróć');assert.ok(['won','lost'].includes(await page.evaluate(()=>mode)));await page.evaluate(()=>paint());await press(page,'Zagraj ponownie');await page.waitForFunction(()=>mode==='play');await page.close()
  }
  const parts={english:()=>Promise.all([0,1,2].map(k=>english(k,3))),settings,update,engines,older,reviews:async()=>{await reviews(18,{width:1024,height:768},'chess');await reviews(15,{width:768,height:1024},'draughts')}}
  const wanted=process.argv.slice(2);let failed=0
  await Promise.all(Object.keys(parts).filter(k=>!wanted.length||wanted.includes(k)).map(k=>parts[k]().then(()=>console.log(k,'OK'),e=>{failed++;console.log('FAIL',k,e.message.slice(0,3500))})))
  await browser.close();if(errors.length){failed++;console.log(errors.slice(0,8))}
  process.exitCode=failed?1:0;if(!failed)console.log('Settings OK')
})()
