// Games, favourites, the game of the day, saved rounds, puzzles and vibrations added in 4.7.
// Usage: node test_offline.js [part ...] with parts keep, menu, cards, logic, sport, puzzles
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('./test_setup')
const version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1],html='file://'+path.resolve('Orbita-'+version+'.html')
;(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[]
  const open=async(o={},init)=>{const context=await browser.newContext({viewport:{width:1024,height:768},...o}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));if(init)await page.addInitScript(init)
    await page.goto(html);await page.waitForFunction(()=>window.loaded===1&&menuReady);await page.evaluate(()=>{window.onblur=null});return page}
  const still=page=>page.evaluate(()=>{frame=function(){}})
  const load=(page,i)=>page.evaluate(i=>new Promise(r=>loadGame(i,r)),i)
  const shots=async(page,game,set)=>{for(const [w,h,name] of [[1024,768,''],[768,1024,'-portrait']]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(350)
    await page.evaluate(([game,set])=>{resize();daily=0;id=game;save['boardMode'+game]='bot';save['stages'+game]=!roundGames.includes(game)&&!scoreGames.includes(game);D=levelPacks(game).slice(-1)[0];if(D===4)D=1;L=5;startRound();new Function(set||'')();notice='';particles=[];paint()},[game,set]);await page.screenshot({path:'g'+game+name+'-review.png'})}}
  const press=(page,label)=>page.evaluate(label=>{const real=btn;let hitIt=null;btn=function(x,y,w,h,s,fn,q){if(s===label&&!hitIt)hitIt=fn;real(x,y,w,h,s,fn,q)};paint();btn=real;if(!hitIt)throw Error('No button '+label+' in '+mode);hitIt();dirty=true;paint()},label)
  const parts={
    // Every game that saves rounds draws the same picture after leaving and coming back through stored text.
    async keep(){
      const page=await open();await still(page)
      const list=[7,8,9,13,14,15,18,19,20,22,25,32,51,52,53,54,59,60,61,62,63,64,65,66,67,68,69,70,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86]
      for(const i of list)await load(page,i)
      const bad=await page.evaluate(list=>{const out=[];for(const i of list)for(const stages of hasModes(i)?[true,false]:[true]){
        id=i;daily=0;save['stages'+i]=stages&&i!==18;save['boardMode'+i]='bot';D=levelPacks(i)[Math.min(1,levelPacks(i).length-1)];L=3;startRound();const name=i+(stages?' stage':' round')
        if(!g.keep||!g.restore){out.push(name+' cannot keep');continue}
        for(let n=0;n<([13,62,76].includes(i)?1:6)&&mode==='play';n++){for(let t=0;t<40&&mode==='play';t++){tick++;g.step()}
          if(mode!=='play')break
          if(i===13)g.input(0,512,420,[512,420]);else if(i===18){const p=g.probe();if(!p.thinking&&p.z.turn>0&&n<1)g.play(p.legal[3])}else if(i===15){}else if([72,73].includes(i)){const m=g.moves();if(m.length)g.play(m[n%m.length])}else if(i===77)g.drop(400+n*40);else if(i===80){const m=g.best();if(m)g.play(m[0],m[1])}else if(i===81)g.go(g.probe().cars.findIndex((q,k)=>g.probe().free(k)===-1));else if(i===84){}else if(i!==79&&i!==78){try{g.hint()}catch(e){out.push(name+' hint '+e.message)}}
          for(const p of [[300,300],[420,460],[600,380],[850,232]]){if(mode!=='play'||[13,15,18,62,78,79,81,84].includes(i))continue;g.input(0,p[0],p[1],[p[0],p[1]],0);if(mode==='play')g.input(2,p[0],p[1],[p[0],p[1]],0)}}
        for(let t=0;t<900&&mode==='play'&&!g.keep();t++){tick++;g.step()}
        if(mode!=='play'){out.push(name+' ended '+mode);continue}
        if([15,18].includes(i)&&!g.keep())continue
        roundTouched=true;const before=JSON.stringify(g.keep());go('pause');go('home')
        keptRounds=JSON.parse(localStorage.orbitaKept);if(!keptFor(i)){out.push(name+' not stored');continue}
        const q=keptFor(i);id=i;D=q.D;L=q.L;resumeRound=q;startRound()
        const after=JSON.stringify(g.keep());if(before!==after)out.push(name+' differs '+before.slice(0,120)+' <> '+after.slice(0,120))
        notice='';particles=[];paint();for(let t=0;t<30&&mode==='play';t++){tick++;g.step()}
        if(mode==='play'){try{g.hint()}catch(e){out.push(name+' hint after '+e.message)}notice='';paint();end(true)}
        if(keptFor(i))out.push(name+' stays after the end')
      }return out},list)
      assert.deepEqual(bad,[]);await page.close();console.log('Saved rounds of',list.length,'games OK')
    },
    async menu(){
      const page=await open();await page.evaluate(()=>paint());await page.screenshot({path:'home-new-review.png'})
      // Favourites come first and stay after a restart.
      await page.evaluate(()=>{const w=(1024-52)/3;toggleFavourite(83);paint()});assert.equal(await page.evaluate(()=>listedGames()[0]),83)
      const star=await page.evaluate(()=>{pan=600;speedY=0;paint();const b=buttons.filter(q=>Math.abs(q[2]-54)<1&&Math.abs(q[3]-50)<1)[1];return [b[0]+20,b[1]+20]});await page.mouse.click(star[0],star[1]);await page.waitForTimeout(80)
      assert.equal(await page.evaluate(()=>save.fav.length+mode),'2home');await page.reload();await page.waitForFunction(()=>menuReady&&window.loaded===1);assert.equal(await page.evaluate(()=>save.fav.length),2)
      await page.evaluate(()=>{window.onblur=null;paint()});await page.screenshot({path:'home-favourites-review.png'})
      // The game of the day: the same board twice, stars, days in a row, and the next day another game.
      const day=await page.evaluate(async()=>{const wait=n=>new Promise(r=>setTimeout(r,n)),out=[];const real=today;let now=20000;today=()=>now
        for(let d=0;d<8;d++){now=20000+d;let boards=[];for(let n=0;n<2;n++){playDaily();for(let k=0;k<200&&mode!=='play';k++)await wait(10);if(mode!=='play')throw Error('Daily did not start');g.step();boards.push(JSON.stringify(g.keep()));if(n)end(true);else go('home')}
          out.push([id,boards[0]===boards[1],mode,save.daily.row,stageLabel(),g.result]);dirty=true;paint();if(d===7)document.title='ok';go('select');out[out.length-1].push(daily,D===(save['d'+id]||levelPacks(id)[0]));go('home')}
        today=real;return out})
      assert.deepEqual(day.map(q=>q[3]),[1,2,3,4,5,6,7,8]);assert(day.every(q=>q[1]&&q[2]==='won'&&q[4]==='Gra dnia'&&q[6]===0),JSON.stringify(day));assert.equal(new Set(day.map(q=>q[0])).size,8)
      // Leaving the application in the middle of a round.
      await page.evaluate(()=>{id=81;choose(81);start()});await page.waitForFunction(()=>mode==='play');await page.evaluate(()=>{const p=g.probe();g.go(p.cars.findIndex((q,i)=>p.free(i)===-1));for(let i=0;i<60;i++)g.step();roundTouched=true;pause()});const cars=await page.evaluate(()=>JSON.stringify(g.keep()))
      await page.reload();await page.waitForFunction(()=>menuReady&&window.loaded===1);await page.evaluate(()=>{window.onblur=null;paint()});await page.screenshot({path:'home-kept-review.png'})
      await page.evaluate(()=>{choose(81);paint()});await page.screenshot({path:'select-kept-review.png'});await press(page,'Wróć do gry');await page.waitForFunction(()=>mode==='play');assert.equal(await page.evaluate(()=>JSON.stringify(g.keep())),cars)
      await page.evaluate(()=>{go('home');choose(81)});await press(page,'Nowa gra');await page.waitForFunction(()=>mode==='play');assert.equal(await page.evaluate(()=>keptFor(81)),null)
      // Vibrations: only with the handler of the Modern application, on an iPhone, unless switched off.
      const phone=await open({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',viewport:{width:390,height:844}},()=>{window.sent=[];window.webkit={messageHandlers:{haptic:{postMessage:k=>window.sent.push(k)}}}})
      await load(phone,82);const sent=await phone.evaluate(()=>{id=82;D=1;startRound();sound('point');end(true);const a=sent.slice();save.calm=true;startRound();end(false);return [a,sent.length]});assert.deepEqual(sent,[[1,2],2])
      await phone.evaluate(()=>{save.calm=false;go('settings');paint()});await phone.screenshot({path:'settings-phone-review.png'});await press(phone,'Włączone');assert.equal(await phone.evaluate(()=>save.calm),true);await phone.evaluate(()=>{go('home');paint()});await phone.screenshot({path:'home-phone-review.png'})
      assert.equal(await page.evaluate(()=>{go('settings');let has=false;const real=txt;txt=function(s){if(s==='Wibracje')has=true;real.apply(null,arguments)};paint();txt=real;return has||!!buzzer()}),false)
      await page.close();await phone.close();console.log('Menu, game of the day and vibrations OK')
    },
    async cards(){
      const page=await open();await still(page)
      for(const i of [72,73,83])await load(page,i)
      // The first deal is won with real moves on the screen: pressing a card moves it to the best place.
      const out=await page.evaluate(()=>{const res=[];for(const [i,d] of [[72,0],[72,1],[73,0]]){let won=0;for(let l=0;l<10&&!won;l++){id=i;D=d;L=l;save['stages'+i]=true
        for(let t=0;t<14&&!won;t++){startRound();const seen={};let idle=0;for(let n=0;n<1100&&mode==='play';n++){const list=g.moves();let best=null,top=-1e9;for(const m of list){const w=g.worth(m);if(w<=(t%3?-4:0)&&m[0]!=='deal')continue;const v=w+Math.random()*(t?18:2);if(v>top){top=v;best=m}}if(!best)break
          const k=JSON.stringify(g.keep().s);if(best[0]!=='deal'&&seen[k]&&++idle>25)break;seen[k]=1;if(best[0]==='deal'){if(++idle>70)break}else if(best[1]===0||best[best.length-1]===7&&i===72)idle=0;g.play(best);if(n%40===0&&mode==='play')paint()}
          if(mode==='won')won=l+1}}res.push([i,d,won])}return res});assert(out.every(q=>q[2]),JSON.stringify(out))
      // Touch: a drag from the first column to a legal place, then undo.
      const touch=await page.evaluate(()=>{id=72;D=0;L=0;save.stages72=true;startRound();const before=JSON.stringify(g.keep().s);g.input(0,180,150);g.input(2,180,150);const one=g.keep().s.waste.length;g.undo();return [one,before===JSON.stringify(g.keep().s)]});assert.deepEqual(touch,[1,true])
      const wins=await page.evaluate(()=>{const fight=(a,b,n)=>{let w=0;for(let k=0;k<n;k++){save.boardMode83='local';id=83;D=1;startRound();seed+=k*7919;while(mode==='play'){const p=g.probe();if(p.busy){g.step();continue}const m=g.choose((p.turn>0)===(k%2===0)?a:b);if(m)g.play(m);else g.draws()}const s=g.probe().points;if(s[1]>s[-1]===(k%2===0))w++}return w};
        const bot=[];for(const level of [0,1,2,4]){save.boardMode83='bot';id=83;D=level;startRound();for(let t=0;t<60000&&mode==='play';t++){tick++;g.step();const p=g.probe();if(mode==='play'&&!p.busy&&p.turn>0){const m=g.choose(1);if(m)g.play(m);else g.draws()}}bot.push(mode)}return [fight(2,0,200),fight(4,1,200),bot]});assert(wins[0]>120&&wins[1]>130&&wins[2].every(m=>m!=='play'),JSON.stringify(wins))
      for(const i of [72,73])await shots(page,i,'for(let n=0;n<14;n++){const m=g.moves().sort((a,b)=>g.worth(b)-g.worth(a))[0];if(m)g.play(m)};g.hint()')
      await shots(page,83,'for(let t=0;t<900&&mode==="play"&&g.probe().chain.length<9;t++){g.step();const p=g.probe();if(!p.busy&&p.turn>0){const m=g.choose(1);if(m)g.play(m);else g.draws()}}')
      await page.close();console.log('Cards OK, dominoes won',wins.join(' '))
    },
    async logic(){
      const page=await open();await still(page);for(const i of [74,75,80,81,82,85,86])await load(page,i)
      const out=await page.evaluate(()=>{const bad=[],lab=['pl','en'],res={gems:0};const real=english
        for(const lang of lab){english=()=>lang==='en'
          for(let d=0;d<3;d++)for(let l=0;l<10;l++){id=74;D=d;L=l;save.stages74=true;startRound();const p=g.probe();if(new Set(p.words.map(w=>w.w)).size!==p.words.length)bad.push('twins');p.words.forEach(w=>{if(w.cells.map(i=>p.grid[i]).join('')!==w.w)bad.push('word '+w.w);if(mode==='play')g.mark(w.cells[0],w.cells[w.cells.length-1])});if(mode!=='won')bad.push('search '+lang+d+l)}
          for(let d=0;d<3;d++)for(let n=0;n<20;n++){id=85;D=d;L=n%10;save.stages85=n<10;startRound();const p=g.probe();if(p.words.some(w=>w.w.length<3))bad.push('short');p.words.forEach(w=>g.mark(w.cells[0],w.cells[w.cells.length-1]));const rest=p.grid.filter((q,i)=>!g.probe().crossed[i]).join('');if(rest!==p.phrase.replace(/ /g,''))bad.push('phrase '+lang+d+n+rest);paint();for(let t=0;t<99&&mode==='play';t++)g.step();if(mode!=='won')bad.push('crossing out '+lang+d+n)}
          for(let d=0;d<3;d++)for(let n=0;n<20;n++){id=86;D=d;L=n%10;save.stages86=n<10;const at=performance.now();startRound();res.slowest=Math.max(res.slowest||0,Math.round(performance.now()-at));const p=g.probe(),name='crossword '+lang+d+n
            // Every run of two or more letters is a word with a clue, and all words hang together.
            const runs=[];for(const [step,back] of [[1,-1],[100,-100]])for(const k of Object.keys(p.cells).map(Number))if(!p.cells[k+back]&&p.cells[k+step]){let s='',i=k;while(p.cells[i]){s+=p.cells[i];i+=step}runs.push(s)}
            if(runs.sort().join()!==p.words.map(w=>w.w).sort().join())bad.push(name+' runs');const seen=[0];for(const i of seen)p.words.forEach((w,j)=>{if(!seen.includes(j)&&w.at.some(k=>p.words[i].at.includes(k)))seen.push(j)});if(seen.length!==p.words.length)bad.push(name+' apart')
            p.words.forEach(w=>{if(!w.clue)bad.push(name+' clue');w.at.forEach((k,j)=>{if(mode==='play'&&g.probe().typed[k]!==w.w[j]){const q=g.probe().cell(k);g.input(0,q[0],q[1]);g.type(w.w[j])}})});if(mode!=='won')bad.push(name+' '+mode)}
          for(let l=0;l<10;l++){id=75;D=1;L=l;save.stages75=true;startRound();for(let t=0;t<9000&&mode==='play';t++){tick++;const p=g.probe();if(!p.wait){const q=p.word.split('').find(q=>!p.tried.includes(q));if(q)g.guess(q)}g.step()}if(mode!=='won')bad.push('balloons '+lang+l)}
          // Every letter of every word has a key.
          const keys=lang==='pl'?'QWERTYUIOPASDFGHJKLZXCVBNMĄĆĘŁŃÓŚŹŻ':'QWERTYUIOPASDFGHJKLZXCVBNM';crosswordClues[lang].split('|').forEach((q,i,all)=>{const [w,clue]=q.split(':');if(!clue||[...w].some(k=>!keys.includes(k))||all.filter(r=>r.startsWith(w+':')).length>1)bad.push('clue '+q)});wordLists[lang].forEach(s=>s[1].split(' ').forEach(w=>{if([...w].some(q=>!keys.includes(q)))bad.push('key '+w)}))
          save.stages75=false;id=75;startRound();for(let t=0;t<900&&mode==='play';t++){const q=g.probe();if(!q.wait)g.guess([...'XQVJZYWKHF'].find(k=>!q.word.includes(k)&&!q.tried.includes(k))||'B');g.step()}if(mode!=='lost')bad.push('balloons cannot lose')}
        english=real
        for(let l=0;l<10;l++){let ok=false;for(let n=0;n<5&&!ok;n++){id=80;D=1;L=l;save.stages80=true;startRound();seed+=n*991;for(let t=0;t<20000&&mode==='play';t++){tick++;const p=g.probe();if(!p.busy){const m=g.best();g.play(m[0],m[1])}g.step();if(t%60===0&&mode==='play')paint()}ok=mode==='won'}if(!ok)bad.push('gems '+l)}
        for(let d=0;d<3;d++)for(let l=0;l<10;l++){id=81;D=d;L=l;startRound();for(let t=0;t<20000&&mode==='play';t++){tick++;const p=g.probe();if(!p.busy)g.go(p.cars.findIndex((q,i)=>p.free(i)===-1));g.step()}if(mode!=='won'||stars!==3)bad.push('cars '+d+l)}
        const fight=(a,b,n)=>{let w=0;for(let k=0;k<n;k++){save.boardMode82='local';id=82;D=1;startRound();seed+=k*7919;while(mode==='play'){const p=g.probe();g.play(g.choose((p.turn>0)===(k%2===0)?a:b))}const s=g.probe().count;w+=s[1]===s[-1]?.5:s[1]>s[-1]===(k%2===0)?1:0}return w}
        // The strongest bot wins about 69 of 100 against the one below, so this pair needs many games.
        res.dots=[fight(1,0,30),fight(2,1,30),fight(4,2,200)]
        for(const level of [0,1,2,4]){save.boardMode82='bot';id=82;D=level;startRound();let worst=0;for(let t=0;t<9000&&mode==='play';t++){const p=g.probe(),at=performance.now();if(p.turn>0)g.play(g.choose(1));else g.step();worst=Math.max(worst,performance.now()-at)}if(mode==='play'||worst>400)bad.push('dots bot '+level+' '+worst)}
        return [bad,res]});assert.deepEqual(out[0],[]);const d=out[1].dots;assert(d[0]>=24&&d[1]>=17&&d[2]>=114,JSON.stringify(d))
      await shots(page,74,'const p=g.probe();p.words.slice(0,4).forEach(w=>g.mark(w.cells[0],w.cells[w.cells.length-1]))');await shots(page,85,'const p=g.probe();p.words.slice(0,5).forEach(w=>g.mark(w.cells[0],w.cells[w.cells.length-1]))');await shots(page,86,'const p=g.probe();p.words.slice(0,4).forEach(w=>w.at.forEach((k,j)=>{p.typed[k]=w.w[j]}))');await shots(page,75,"['A','E','X','Q','O'].forEach(q=>g.guess(q))");await shots(page,80,'g.hint()');await shots(page,81,'g.hint()');await shots(page,82,'for(let n=0;n<34&&mode==="play";n++){const p=g.probe();if(p.turn>0)g.play(g.choose(1));else for(let k=0;k<30&&g.probe().wait;k++)g.step()}')
      await page.close();console.log('Words, gems, cars and dots OK',JSON.stringify(out[1]))
    },
    async sport(){
      const page=await open();await still(page);for(const i of [76,77,78,79])await load(page,i)
      const out=await page.evaluate(()=>{const bad=[],res={}
        for(let l=0;l<10;l++){let ok=false;for(let n=0;n<6&&!ok;n++){id=76;D=1;L=l;save.stages76=true;startRound();seed+=n*991;for(let t=0;t<20000&&mode==='play';t++){tick++;if(!g.probe().shot)g.shoot(g.best());g.step();if(t%90===0&&mode==='play')paint()}ok=mode==='won'}if(!ok)bad.push('bubbles '+l)}
        save.stages76=false;id=76;startRound();let t=0;for(;t<30000&&mode==='play';t++){if(!g.probe().shot)g.shoot(-1.2-t%5*.1);g.step()}if(mode==='play')bad.push('bubbles endless');res.bubbles=g.score
        const drop=()=>{const p=g.probe();if(p.wait)return;const same=p.balls.filter(q=>q.k===p.now&&!p.balls.some(r=>r!==q&&r.y<q.y&&Math.abs(r.x-q.x)<r.r+q.r*.7)).sort((a,b)=>a.y-b.y)[0];if(same)return g.drop(same.x);let x=0,best=1e9;for(let u=p.X+30;u<p.X+p.W-20;u+=15){const h=p.balls.reduce((m,q)=>Math.abs(q.x-u)<q.r+20?Math.max(m,900-q.y+q.r+(q.k<p.now?60:0)):m,0)+(u-p.X)*.12;if(h<best){best=h;x=u}}g.drop(x)}
        res.fruit=[];for(let l=0;l<10;l++){let n=0,ok=false;for(;n<8&&!ok;n++){id=77;D=1;L=l;save.stages77=true;startRound();seed+=n*991;for(let t=0;t<14000&&mode==='play';t++){tick++;drop();g.step()}ok=mode==='won'}res.fruit.push(ok?n:'X');if(!ok)bad.push('fruit '+l)}
        save.stages77=false;id=77;startRound();for(t=0;t<40000&&mode==='play';t++){drop();g.step()}if(mode==='play')bad.push('fruit endless');res.fruitScore=g.score
        save.boardMode79='bot';res.pool=[];for(const level of [0,1,2,4]){id=79;D=level;startRound();let worst=0,shots=0;for(t=0;t<200000&&mode==='play';t++){const at=performance.now();g.step();worst=Math.max(worst,performance.now()-at);const p=g.probe();if(mode==='play'&&!p.busy&&p.turn>0){if(p.phase==='place'){const c=p.balls.find(q=>!q.n);g.input(0,c.x,c.y);g.input(2,c.x,c.y);g.input(0,600,500);g.input(2,600,500);const k=g.keep();k.phase='aim';g.restore(k)}const b=g.choose(1);g.shoot(b.a,b.p);if(++shots>150)break}}res.pool.push(mode+' '+Math.round(worst)+'ms');if(mode==='play'||worst>500)bad.push('pool '+level)}
        return [bad,res]});assert.deepEqual(out[0],[],JSON.stringify(out));console.log(JSON.stringify(out[1]))
      // Golf in two pages at once: the hint reaches every hole.
      const golf=async pages=>{const p=await open();await still(p);await load(p,78);const r=await p.evaluate(list=>list.map(([d,l])=>{id=78;D=d;L=l;startRound();for(let t=0;t<9000&&mode==='play';t++){tick++;const q=g.probe();if(q.still){const b=g.advice(q.ball,q.clock);g.shoot(b[1],b[2])}g.step()}return d*10+l+1+' '+mode+' '+stars}),pages);await p.close();return r}
      const holes=Array.from({length:20},(_,i)=>[Math.floor(i/10),i%10]),all=(await Promise.all([0,1].map(k=>golf(holes.filter((_,i)=>i%2===k))))).flat();console.log(all.join(', '));assert(all.every(q=>q.includes('won')))
      await shots(page,76,'g.shoot(-1);for(let i=0;i<90;i++)g.step();g.hint()');await shots(page,77,'for(let i=0;i<700&&mode==="play";i++){if(!g.probe().wait)g.drop(300+i*37%420);g.step()}');await shots(page,78,'g.hint()');await shots(page,79,'g.input(0,700,400);g.input(2,700,400)')
      await page.close();console.log('Bubbles, fruit, golf and pool OK')
    },
    async puzzles(){
      const page=await open();await still(page);await load(page,84);assert.equal(await page.evaluate(()=>gameReady(18)),false)
      const out=await page.evaluate(()=>{const bad=[],n=[];chessPuzzles.forEach((list,theme)=>{n.push(list.length);if(list.length<puzzlePages*10)bad.push('few in '+theme);if(new Set(list.map(q=>q.split(' ')[0])).size!==list.length)bad.push('twins')
          list.forEach((q,k)=>{const at=theme+'/'+k;daily=0;id=84;save.stages84=true;D=theme*puzzlePages;L=0;startRound();const s=g.keep();s.number=k;s.theme=theme;s.at=0;const real=chessPuzzles[theme][0];chessPuzzles[theme][0]=q;startRound();chessPuzzles[theme][0]=real
            const p=g.probe();if(!checked({a:p.z.a,turn:-1})===false)bad.push(at+' black in check')
            // Other first moves are refused.
            const legal=chessMoves(p.z),key=q.split(' ')[1],name=m=>'abcdefgh'[m[0]%8]+(8-F(m[0]/8))+'abcdefgh'[m[1]%8]+(8-F(m[1]/8))+(m[2]?' pnbrq'[m[2]]:'');let accepted=0;legal.forEach(m=>{const t=chessNext(p.z,m);if(checked(t)&&!chessMoves(t).length&&name(m)!==key)accepted++});if(accepted)bad.push(at+' other mate')
            const other=legal.find(m=>name(m)!==key);if(other&&g.play(other))bad.push(at+' wrong move accepted');mode='play'
            for(let t=0;t<900&&mode==='play';t++){const p=g.probe();if(!p.busy){const want=p.line[p.at],m=chessMoves(p.z).find(m=>name(m)===want);if(!m||!g.play(m)){bad.push(at+' stuck');break}}g.step()}
            if(mode!=='won')bad.push(at+' not solved')})})
        // The record mode ends after three mistakes and counts solved puzzles.
        save.stages84=false;id=84;D=puzzlePages*2;startRound();if(g.lives!==3)bad.push('lives');for(let t=0;t<9000&&mode==='play';t++){const p=g.probe();if(!p.busy){const ms=chessMoves(p.z);if(g.score<8)g.hint();const want=p.line[p.at],m=ms.find(m=>'abcdefgh'[m[0]%8]+(8-F(m[0]/8))+'abcdefgh'[m[1]%8]+(8-F(m[1]/8))===want.slice(0,4)&&(m[2]||0)===(want[4]?' pnbrq'.indexOf(want[4]):0));g.play(g.score<8?m:ms.find(q=>q!==m))}g.step()}
        return [bad,n,g.score,mode]});assert.deepEqual(out[0].slice(0,12),[]);assert(out[2]>=8&&out[3]==='lost',JSON.stringify(out))
      await shots(page,84,'g.hint();g.hint()');for(const [w,h,name] of [[1024,768,''],[768,1024,'-portrait']]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(350);await page.evaluate(()=>{resize();save.stages84=true;choose(84);paint()});await page.screenshot({path:'select84'+name+'-review.png'})}
      await load(page,18);await page.evaluate(()=>{choose(18);paint()});await page.screenshot({path:'chess-menu-review.png'});await press(page,'Zagadki');assert.equal(await page.evaluate(()=>id+mode),'84select')
      await page.close();console.log('Chess puzzles OK',out[1].join(' '))
    }
  }
  const wanted=process.argv.slice(2),names=Object.keys(parts).filter(q=>!wanted.length||wanted.includes(q));let failed=0
  await Promise.all(names.map(n=>parts[n]().catch(e=>{failed++;console.log('FAIL',n,e.message.slice(0,1800))})))
  await browser.close();if(errors.length){console.log(errors.slice(0,12));failed++}
  process.exitCode=failed?1:0;if(!failed)console.log('Offline games OK')
})()
