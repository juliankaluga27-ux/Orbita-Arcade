// Bots finish every stage of the games added in 4.0, and duels measure the levels of their rivals.
// Usage: node test_new.js [game ids]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('./test_setup')
const wanted=process.argv.slice(2).map(Number),version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1]
const bots={
  47:`(()=>{const p=g.probe(),m=p.me,near=(a,b)=>Math.abs(a[0]-m.x)-Math.abs(b[0]-m.x)
    const t=p.gems.slice().sort(near)[0]||[p.pad[0],p.pad[1]-16],land=!p.gems.length,dx=t[0]-m.x
    let ty=t[1];if(Math.abs(dx)>(land?26:34))ty=Math.min(t[1],p.peak(m.x,t[0])-70)
    const vx=Math.max(-3,Math.min(3,dx*.025)),side=Math.abs(vx-m.u)<.12?0:vx>m.u?1:-1
    const dy=ty-m.y,vy=Math.max(-3.4,Math.min(land?1.7:2.6,dy*.035));g.fly(side,m.v>(land&&Math.abs(dx)<=26?Math.max(.9,vy):vy))})()`,
  48:`(()=>{const p=g.probe();g.run=true;if(p.shot||p.arrows<=0)return;const s=g.solve();if(s[0]<14)g.shoot(s[1],s[2])})()`,
  49:`(()=>{const p=g.probe(),m=p.me;const home=(m.y/5.2)*(.12+L*.002)+14,want=p.bag===3||!p.chests.length||p.air<home
    let t=want?{x:m.x,y:0}:p.chests.slice().sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0]
    if(m.y<46&&p.air<99)t={x:m.x,y:20}
    let x=t.x-m.x,y=t.y-m.y,d=Math.hypot(x,y)||1;x/=d;y/=d
    p.jelly.forEach(j=>{const a=m.x-j.x-j.v*8,b=m.y-j.y,e=Math.hypot(a,b);if(e<120){x+=a/e*(120-e)/45;y+=b/e*(120-e)/70}});g.swim(Math.atan2(y,x))})()`,
  50:`(()=>{const p=g.probe();g.run=true;p.notes.filter(n=>!n.done&&n.at-p.time<=1).forEach(n=>g.tap(n.lane))})()`,
  51:`(()=>{const p=g.probe();if(p.busy)return;if(!g.way||!g.way.length)g.way=g.solve(20000);if(!g.way||!g.way.length)throw Error('Unsolvable room '+(L+D*10));const [i,e]=g.way[0],w=robotRooms[L+D*10][0],d=[1,w,-1,-w][e]
    if(p.me!==i-d){if(!g.walkTo(i-d))throw Error('No way');return}g.way.shift();g.move(e)})()`,
  52:`(()=>{const p=g.probe(),q=Object.keys(p.right).find(i=>p.right[i]!==p.mirrors[i]);if(q===undefined)throw Error('Mirrors right, stage open');g.turn(+q)})()`,
  53:`(()=>{const p=g.probe(),i=p.links.findIndex((v,i)=>v!==p.good[i]);if(i<0)throw Error('Pipes right, stage open');g.turn(i)})()`,
  54:`(()=>{g.instant=true;const p=g.probe();let left=0;p.picture.forEach((v,i)=>{if(v&&p.a[i]!==1&&mode==='play'){const q=p.cell(i);g.input(0,q[0],q[1]);g.input(2,q[0],q[1]);left++}});if(!left&&!g.finished)throw Error('Picture right, stage open')})()`,
  57:`(()=>{const p=g.probe();if(tick%8)return;const n=p.plants.length,k=[0,2,1,0,2,0,2,2,1][n%9]
    if(n>=5&&n>=2*Math.min(...p.plants.map(q=>q.level))*3){const q=p.plants.slice().sort((a,b)=>a.level-b.level)[0];if(q.level<4){g.grow(q);if(!p.running&&p.coins<130)g.next();return}}
    if(p.coins>=p.kinds[k].cost)g.plant(g.place(k),k);else if(!p.running)g.next()})()`
}
;(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[];let failed=0
  const open=async game=>{const page=await browser.newPage({viewport:{width:1024,height:768}});page.on('pageerror',e=>errors.push(game+': '+e.message))
    await page.goto('file://'+path.resolve('Orbita-'+version+'.html'));await page.waitForFunction(()=>window.loaded===1);await page.evaluate(i=>new Promise(r=>loadGame(i,r)),game)
    await page.evaluate(()=>{frame=function(){};window.onblur=null});return page}
  const shots=async(page,game)=>{for(const [w,h,name] of [[1024,768,''],[768,1024,'-portrait']]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(350)
    await page.evaluate(([game,bot])=>{resize();id=game;D=levelPacks(game).slice(-1)[0];if(D===4)D=1;L=5;save['boardMode'+game]='bot';save['stages'+game]=!roundGames.includes(game);startRound()
      const run=new Function(bot||'');for(let t=0;t<({47:90,48:40,49:240,50:160,51:30,52:1,53:9,54:0,57:900}[game]||0)&&mode==='play';t++){tick++;run();if(mode==='play')g.step()}
      if(game===54){const p=g.probe();p.picture.forEach((v,i)=>{if(i<45&&v)p.a[i]=1})}
      if(game===55){g.begin();g.fire(44);for(let i=0;i<300;i++)g.step();for(const i of [12,57,83,26,71])if(mode==='play'){g.fire(i);for(let k=0;k<400;k++)g.step()}}
      if(game===56)for(let i=0;i<6&&mode==='play';i++){const o=g.probe().options;g.play(o[0]);for(let k=0;k<200&&g.probe().busy;k++)g.step()}
      if(game===58){g.auto(1);for(let i=0;i<150;i++)g.step()}
      notice='';paint()},[game,bots[game]]);await page.screenshot({path:'g'+game+name+'-review.png'})}}
  const jobs=[...Object.keys(bots).map(Number),55,56,58].filter(i=>!wanted.length||wanted.includes(i))
  await Promise.all(jobs.map(async game=>{const page=await open(game);const began=Date.now();let note=''
    if(bots[game]){
      note=await page.evaluate(([game,bot])=>{const run=new Function(bot),out=[];id=game;save['stages'+game]=true
        for(const pack of levelPacks(game))for(let l=0;l<10;l++){let ok=false,n=0,s=0
          for(;n<5&&!ok;n++){D=pack;L=l;id=game;startRound();seed+=n*7919;for(let t=0;t<26000&&mode==='play';t++){tick++;run();if(mode==='play')g.step();if(t%500===0&&mode==='play')paint()}ok=mode==='won';s=stars}
          out.push(ok?n>1?String(n):'+':'X')}
        let end='';if(scoreGames.includes(game)){save['stages'+game]=false;D=1;L=0;id=game;startRound();let t=0;for(;t<20000&&mode==='play';t++){tick++;run();if(mode==='play')g.step()}end=' endless '+g.score+' '+mode+(g.probe().wave?' wave '+g.probe().wave:'')}
        return out.join('')+end},[game,bots[game]])
      if(note.includes('X'))failed++
    }else if(game===55){
      // How many shots each level needs to sink a random fleet.
      const shots55=await page.evaluate(()=>[0,45,80,100].map(skill=>{let sum=0;const games=500;for(let n=0;n<games;n++){save.boardMode55='local';id=55;D=1;startRound();seed+=n*7919;g.begin();g.input(0,500,400);g.begin();g.input(0,500,400)
        let t=0;while(mode==='play'&&t<101){t++;const q=g.probe();const i=g.aim(q.sides[1].shots,skill);if(q.phase!=='play'||q.who!==0){for(let k=0;k<40;k++)g.step();g.input(0,500,400);for(;g.probe().who!==0&&mode==='play';){const s=g.probe().sides[0].shots.indexOf(0);g.fire(s);for(let k=0;k<40;k++)g.step();g.input(0,500,400)}t--;continue}g.fire(i)}
        sum+=g.probe().sides[1].shots.filter(Boolean).length?t:0}return Math.round(sum/games*10)/10}))
      note='shots to win, easy to master: '+shots55.join(' ');console.log(note);// Fleets are random and neighbouring levels are close, so only gaps wider than chance count.
      assert(shots55[0]>shots55[1]-1&&shots55[1]>shots55[2]&&shots55[2]>shots55[3]-1.5&&shots55[0]-shots55[2]>2.5&&shots55[1]-shots55[3]>1.5)
      const whole=await page.evaluate(()=>{const out=[];for(const level of [0,1,2,4]){save.boardMode55='bot';id=55;D=level;startRound();g.begin();let t=0;while(mode==='play'&&t++<20000){const q=g.probe();if(q.who===0)g.fire(g.aim(q.sides[1].shots,60));g.step();if(t%50===0)paint()}out.push(mode)}return out});assert(whole.every(m=>m==='won'||m==='lost'));note+=' | '+whole.join()
    }else if(game===56){
      const duel=await page.evaluate(()=>{const fight=(a,b,games)=>{let w=0;for(let n=0;n<games;n++){save.boardMode56='local';id=56;D=1;startRound();for(let i=0;i<4;i++){const o=g.probe().options;g.play(o[(n*5+i*3)%o.length])}
        while(mode==='play'){const q=g.probe(),strong=(q.turn>0)===(n%2===0),k=strong?a:b;g.play(g.solve(q.turn,k[0],k[1]))}
        const s=g.probe().a.reduce((x,y)=>x+y,0)*(n%2?-1:1);w+=s>0?1:s?0:.5}return w+'/'+games};return [fight([3,400],[1,200],10),fight([30,60],[3,400],6)]})
      note='normal-easy '+duel[0]+', deep-normal '+duel[1];assert(parseFloat(duel[0])>=6&&parseFloat(duel[1])>=4)
      const frame56=await page.evaluate(()=>{save.boardMode56='bot';id=56;D=4;startRound();g.play(g.probe().options[0]);let worst=0;while(mode==='play'&&g.probe().busy){const t=performance.now();g.step();worst=Math.max(worst,performance.now()-t)}return Math.round(worst)});note+=', worst frame '+frame56+' ms';assert(frame56<220)
    }else{
      const duel=await page.evaluate(()=>[0,1,2,4].map(level=>{let won=0,time=0;const games=24;for(let n=0;n<games;n++){save.boardMode58='bot';id=58;D=level;startRound();seed+=n*7919;g.auto(1);let t=0;for(;t<60000&&mode==='play';t++){tick++;g.step()}if(mode==='play')throw Error('Endless table match');won+=mode==='won';time+=t}return [Math.round(won/games*100),Math.round(time/games/30)]}))
      note='a normal player wins % and seconds, easy to master: '+JSON.stringify(duel);assert(duel[0][0]>duel[1][0]&&duel[1][0]>duel[2][0]&&duel[2][0]>=duel[3][0])
      await page.evaluate(()=>{save.boardMode58='local';id=58;startRound();g.input(0,200,300,[200,300],1);g.input(0,800,500,[800,500],2);g.input(1,240,300,[200,300],1);g.input(1,760,500,[800,500],2);for(let i=0;i<9;i++)g.step();const s=g.probe().sides;if(Math.round(s[0].x)!==216||Math.round(s[1].x)!==808)throw Error('Two mallets '+s[0].x+' '+s[1].x)})
    }
    const work=Date.now()-began;await shots(page,game);console.log(game,note,Math.round(work/1000)+'s');await page.close()}).map(p=>p.catch(e=>{failed++;console.log('FAIL',e.message.split('\n').slice(0,3).join(' '))})))
  await browser.close();if(errors.length){console.log(errors.slice(0,12));failed++}
  process.exitCode=failed?1:0;if(!failed)console.log('New games OK')
})()
