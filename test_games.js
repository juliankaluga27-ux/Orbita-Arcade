// Bots play the 13 games added in 3.5. Usage: node test_games.js [game ids]
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('./test_setup')
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png'}
const server=http.createServer((q,r)=>fs.readFile(new URL(q.url,'http://x').pathname.slice(1)||'index.html',(e,d)=>{
  if(e){r.writeHead(404);return r.end()}
  r.setHeader('Content-Type',types[path.extname(new URL(q.url,'http://x').pathname)]||types['.html']);r.end(d)}))
const wanted=process.argv.slice(2).map(Number)
const bots={
  34:`(()=>{ // Breadth-first search through every room.
    const S=g.sim,moves=[[1,0],[-1,0],[0,0],[1,1],[-1,1],[0,1]];let start=S.fresh(),seen=new Set(),queue=[start],n=0
    const id=s=>[Math.round(s.x/9),Math.round(s.y/9),Math.round(s.v/4),s.door,s.d.map(t=>t?Math.min(8,t):0),s.s.map(t=>t?Math.min(10,t):0).map(t=>t>8?9:t),s.c.map(t=>t?Math.min(35,t):0),S.room.saw?Math.floor(s.t/10)%30:0].join('|')
    while(n<queue.length&&n<250000){const s=queue[n++];for(const m of moves){if(m[1]&&!s.on)continue
      const t=S.copy(s);for(let k=0;k<5&&!t.dead&&!t.won;k++)S.advance(t,m[0],m[1]&&!k)
      if(t.won){mode='won';stars=3;return}
      if(t.dead)continue;const key=id(t);if(!seen.has(key)){seen.add(key);queue.push(t)}}}
    mode='lost'})()`,
  35:`(()=>{const p=g.probe();if(!g.run)return g.input(0);if(!p.hook){if(p.vy>-2&&p.next>=0)g.input(0)}else if(p.x>p.hook[0]+60&&p.vx>0&&p.vy<0)g.input(2)})()`,
  36:`(()=>{const p=g.probe(),near=p.rows.filter(q=>q.z>1.2&&q.z<17).sort((a,b)=>a.z-b.z)[0];g.run=true;if(!near)return
    const ok=l=>near.cells[l+1]!==3;let l=p.lane
    if(!ok(l)){const to=[-1,0,1].filter(ok).sort((a,b)=>Math.abs(a-l)-Math.abs(b-l))[0];g.act(to<l?'left':'right')}
    const k=near.cells[l+1];if(near.z<5.5&&k===1)g.act('up');if(near.z<5.5&&k===2&&!p.jump)g.act('down')})()`,
  37:`(()=>{const p=g.probe();g.run=true;if(p.slab&&p.y===p.base){const gap=Math.abs(p.slab.x)-p.slab.w/2-15,coming=p.slab.x*p.slab.side>0;if(coming&&gap/p.slab.speed<9)g.input(0)}})()`,
  38:`(()=>{const p=g.probe(),a=p.tiles[p.at],b=p.tiles[p.at+1],c=p.tiles[p.at+2];const d=p.vx>p.vy?(b[0]>a[0]?0:1):(b[1]>a[1]?1:0)
    const dx=b[0]-p.x,dy=b[1]-p.y;g.hold(dy>dx)})()`,
  39:`(()=>{const p=g.probe();g.run=true;g.drive(p.air?(p.angle<-.15?-1:p.angle>.25?1:0):p.angle<-.75?0:p.speed>4.6-(g.probe().fails%4)*.35?0:1)})()`,
  40:`(()=>{const p=g.probe(),b=p.boosts.filter(q=>q[0]>p.me.s+30)[0];const o=p.buoys.filter(q=>q[0]>p.me.s-20&&q[0]<p.me.s+260)[0];let x=b&&b[0]-p.me.s<700?b[1]:0;if(o&&Math.abs(o[1]-x)<60)x=o[1]>0?o[1]-85:o[1]+85;g.aim(x)})()`,
  41:`(()=>{const p=g.probe(),m=p.me,n=p.path[(m.at+4)%p.path.length];let a=Math.atan2(n[1]-m.y,n[0]-m.x)-m.a;while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;g.turn(a>.07?1:a<-.07?-1:0)})()`,
  42:`(()=>{const m=g.moves()[0];if(m)g.place(m.n,m.x,m.y)})()`,
  43:`(()=>{const q=g.goal,find=i=>g.items.find(z=>z.id===i),tap=z=>{g.input(0,z.x,z.y);g.input(2,z.x,z.y)}
    const drag=(z,x,y)=>{g.input(0,z.x,z.y);g.input(1,x,y);g.input(2,x,y)}
    if(g.botDone)return;g.botDone=true
    if(q.wait)return;if(q.cover){const z=find(q.cover);drag(z,z.x-250,z.y)}
    if(q.tap)tap(find(q.tap));if(q.seq)q.seq.forEach(i=>tap(find(i)));if(q.count)for(let i=0;i<q.count[1];i++)tap(find(q.count[0]))
    if(q.title){g.input(0,512,150)}if(q.hold){const z=find(q.hold);g.input(0,z.x,z.y)}
    if(q.drag){const z=typeof q.drag[1]==='string'?find(q.drag[1]):{x:q.drag[1][0],y:q.drag[1][1]};drag(find(q.drag[0]),z.x,z.y)}
    if(q.away){const z=find(q.away);drag(z,z.x,z.y+(q.far?260:190))}})()`,
  44:`(()=>{const p=g.probe(),m=p.me;let f=p.foods.filter(q=>q.v<=m.vals[0]).sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-b.v/40-Math.hypot(b.x-m.x,b.y-m.y)+a.v/40)[0]
    let a=Math.atan2(f.y-m.y,f.x-m.x);const t=p.snakes.slice(1).filter(s=>s.vals[0]>m.vals[0]&&Math.hypot(s.x-m.x,s.y-m.y)<210)[0];if(t)a=Math.atan2(m.y-t.y,m.x-t.x);g.aim(a)})()`,
  45:`(()=>{const p=g.probe(),m=p.me;let best,top=1e9;for(const z of p.things){const d=Math.hypot(z.x-m.x,z.y-m.y)-z.p*14;if(z.s<m.r*.86&&d<top){top=d;best=z}};if(best)g.aim(Math.atan2(best.y-m.y,best.x-m.x));else g.run=true})()`,
  46:`(()=>{g.open();g.buy('fast');g.buy('better');const a=g.cells();for(let i=0;i<20;i++)for(let j=i+1;j<20;j++)if(a[i]&&a[i]===a[j]){g.merge(i,j);return}})()`
}
;(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[]
  let failed=0
  await Promise.all(Object.keys(bots).map(Number).filter(i=>!wanted.length||wanted.includes(i)).map(async game=>{
    const page=await browser.newPage({viewport:{width:1024,height:768}});page.on('pageerror',e=>errors.push(game+': '+e.message))
    await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.loaded===1)
    await page.evaluate(i=>new Promise(r=>loadGame(i,r)),game)
    const levels=await page.evaluate(([game,bot])=>{
      // The page's own timer must not advance the game while the bot plays.
      frame=function(){};window.onblur=null
      const run=new Function(bot),out=[];id=game;save['stages'+game]=true
      for(let n=0;n<levelPacks(game).length*10;n++){
        D=levelPacks(game)[Math.floor(n/10)];L=n%10;let best='',tries=0
        // Races and arenas involve luck, so the bot gets a few attempts per stage.
        for(;tries<6;tries++){id=game;startRound();seed+=tries*7919
          let t=0;for(;t<12000&&mode==='play';t++){tick++;run();if(mode==='play')g.step();if(t%400===0&&mode==='play')paint()}
          best=mode;if(mode==='won')break}
        out.push(best==='won'?(tries?String(tries+1):'+'):'X')}
      return out.join('')
    },[game,bots[game]])
    const endless=await page.evaluate(([game,bot])=>{
      if(!scoreGames.includes(game))return ''
      const run=new Function(bot);D=levelPacks(game)[0];L=0;save['stages'+game]=false;id=game;startRound()
      let t=0;for(;t<9000&&mode==='play';t++){tick++;run();if(mode==='play')g.step()}
      return ' endless '+g.score+' '+mode
    },[game,bots[game]])
    if(levels.includes('X'))failed++
    for(const [w,h,name] of [[1024,768,''],[768,1024,'-portrait']]){
      await page.setViewportSize({width:w,height:h});await page.waitForTimeout(400)
      await page.evaluate(([game,bot])=>{resize();const run=new Function(bot);D=levelPacks(game).slice(-1)[0];L=3;save['stages'+game]=!scoreGames.includes(game);id=game;startRound()
        if(game!==34&&game!==43)for(let t=0;t<(game===42?6:game===46?900:260)&&mode==='play';t++){tick++;run();if(mode==='play')g.step()};notice='';paint()},[game,bots[game]])
      await page.screenshot({path:'g'+game+name+'-review.png'})
    }
    console.log(game,levels+endless)
    await page.close()
  }))
  await browser.close();server.close()
  if(errors.length){console.log(errors.slice(0,12));failed++}
  process.exitCode=failed?1:0
})()
