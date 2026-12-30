// The logic games and MultiplicatingKid: every stage is finished with touches, then again with hints alone.
// Usage: node test_logic.js [game ids]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('./test_setup')
const version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1],wanted=process.argv.slice(2).map(Number)
const tap=`const tap=(x,y)=>{g.input(0,x,y,[x,y],1);if(mode==='play')g.input(2,x,y,[x,y],1)},swipe=(p,q)=>{const a=p.slice();g.input(0,p[0],p[1],a,1);g.input(1,q[0],q[1],a,1);if(mode==='play')g.input(2,q[0],q[1],a,1)};const p=g.probe();`
const digits=`p.sol.forEach((v,i)=>{if(p.a[i]!==v&&mode==='play'){tap(...p.cell(i));g.write(v)}})`
const cycle=value=>`p.sol.${Array.isArray(value)?'':"split('')."}forEach((v,i)=>{for(let n=0;n<3&&mode==='play'&&${Array.isArray(value)?'p.a[i]!==v':"v==='1'&&p.a[i]!==1"};n++)tap(...p.cell(i))})`
const bots={
  59:digits,60:digits,61:cycle([]),69:cycle(''),70:cycle(''),
  62:`p.sol.forEach((v,i)=>{const x=512+(i-(p.sol.length-1)/2)*124;for(let n=0;n<9&&mode==='play'&&p.a[i]<v;n++)tap(x+27,700)})`,
  63:`p.good.forEach(w=>{const a=p.cell(w[0]);g.input(0,a[0],a[1],a,1);w.slice(1).forEach(i=>g.input(1,...p.cell(i),a,1));const e=p.cell(w[w.length-1]);g.input(2,e[0],e[1],a,1)})`,
  64:`p.good.forEach((v,k)=>{for(let n=0;n<v&&mode==='play';n++){const a=p.cell(p.lanes[k][n]),b=p.cell(p.lanes[k][1-n]),r=60/Math.hypot(b[0]-a[0],b[1]-a[1]);swipe(a,[a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r])}})`,
  65:`for(let n=0;n<60&&mode==='play';n++){const i=g.next();if(i<0)throw Error('No line left');tap(...p.cell(i))}`,
  66:`const way=g.solve();if(way.length!==p.least)throw Error('Not the shortest');way.forEach(d=>{const s=[500,400];swipe(s,[500+[90,0,-90,0][d],400+[0,90,0,-90][d]]);for(let n=0;n<200&&g.probe().busy&&mode==='play';n++)g.step()})`,
  // Tries only codes that agree with everything seen so far.
  67:`for(let n=0;n<12&&mode==='play';n++){const q=g.probe();if(q.rows.length>=q.tries)break;const all=q.colors**q.slots;let code=null
    const rate=(a,b)=>{let s=0;const x=Array(9).fill(0),y=Array(9).fill(0);a.forEach((v,i)=>{if(v===b[i])s++;else{x[v]++;y[b[i]]++}});return s+','+x.reduce((t,v,i)=>t+Math.min(v,y[i]),0)}
    const from=(n*7919+L*131)%all;for(let k=0;k<all&&!code;k++){let t=(k*17+from)%all;const c=seq(q.slots,()=>{const v=t%q.colors;t=Math.floor(t/q.colors);return v});if(q.rows.every(r=>rate(r[0],c)===r[1].join()))code=c}
    if(!code)throw Error('Wrong answers of the game');code.forEach(v=>tap(512+(v-(q.colors-1)/2)*88,703));g.check()}`,
  68:`for(let n=0;n<130&&mode==='play';n++){const m=g.next();if(n%2)swipe([p.x[m[0]],500],[p.x[m[1]],500]);else{tap(p.x[m[0]],500);tap(p.x[m[1]],500)}}if(g.probe().count!==p.least)throw Error('Not the least moves')`
}
;(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[];let failed=0
  const jobs=[...Object.keys(bots).map(Number),71].filter(i=>!wanted.length||wanted.includes(i))
  await Promise.all(jobs.map(async game=>{
    const page=await browser.newPage({viewport:{width:1024,height:768}});page.on('pageerror',e=>errors.push(game+': '+e.message))
    try{
      await page.goto('file://'+path.resolve('Orbita-'+version+'.html'));await page.waitForFunction(()=>window.loaded===1);await page.evaluate(i=>new Promise(r=>loadGame(i,r)),game)
      await page.evaluate(()=>{frame=function(){};window.onblur=null})
      let note=''
      if(bots[game])note=await page.evaluate(([game,bot])=>{
        const run=new Function(bot),out=[];let slow=0;id=game;save['stages'+game]=true
        for(let k=0;k<30;k++){D=Math.floor(k/10);L=k%10;const t=performance.now();startRound();slow=Math.max(slow,performance.now()-t);paint();run();out.push(mode==='won'?'+':'X')}
        let hinted=0;for(let k=0;k<30;k++){D=Math.floor(k/10);L=k%10;startRound();for(let n=0;n<300&&mode==='play';n++){g.hint();if(n%9===0)paint()
          if(game===65&&mode==='play')g.touch(g.next());if(game===66&&mode==='play'){g.move(g.solve()[0]);for(let s=0;s<200&&g.probe().busy;s++)g.step()}if(game===67&&g.probe().now.indexOf(-1)<0)g.check();if(game===68&&mode==='play'){const m=g.next();g.move(m[0],m[1])}}
          if(mode==='won')hinted++}
        return out.join('')+' hints '+hinted+' slowest start '+Math.round(slow)+' ms'
      },[game,tap+bots[game]])
      else note=await page.evaluate(tapText=>{
        const tap=(x,y)=>g.input(0,x,y,[x,y],1),right=()=>{const p=g.probe();return p.answers.indexOf(p.task[0]*p.task[1])},rest=n=>{for(let i=0;i<n;i++)g.step()},near=(a,b)=>Math.abs(a-b)<.0001
        id=71;save.stages71=false;D=1;startRound()
        // The rules of the original: limits, levels, ranges, three different answers.
        const tasks={}
        for(let n=0;n<120;n++){const p=g.probe(),level=Math.floor(n/5)+1,step=Math.floor((level-1)/5),top=Math.min(12,Math.max(5,5+level+step))
          if(p.level!==level||!near(p.limit,Math.max(3,10-(level-1)*.65-step*.15)))throw Error('Level '+n);if(Math.max(...p.task)>top||Math.min(...p.task)<2)throw Error('Range');if(new Set(p.answers).size!==3||Math.min(...p.answers)<1||right()<0)throw Error('Answers')
          const name=p.task.slice().sort().join();if(tasks.last===name)throw Error('Repeated');tasks.last=name;tap(296+right()*216,590);if(n%20===0)paint();rest(9)}
        if(g.score!==120||g.lives!==3)throw Error('Score '+g.score)
        g.hint();paint();const p=g.probe();tap(296+((right()+1)%3)*216,590);rest(9);if(g.lives===3){tap(296+((right()+2)%3)*216,590);rest(9)}
        rest(400);if(g.lives!==0||!g.probe().over)throw Error('Lives '+g.lives);paint();rest(30);tap(512,620);if(mode!=='lost'||save['best21-71-1']!==120)throw Error('Record '+mode)
        // Two fast touches must not count twice.
        startRound();tap(296+right()*216,590);tap(296+right()*216,590);if(g.score!==1)throw Error('Double touch')
        save.stages71=true;let out='';for(let l=0;l<10;l++){L=l;startRound();for(let n=0;n<10;n++){tap(296+right()*216,590);if(mode==='play')rest(9)}out+=mode==='won'?'+':'X'}
        return out+' rules OK'
      })
      if(/X/.test(note)||bots[game]&&!note.includes('hints 30'))failed++
      console.log(game,note)
      for(const [w,h,name] of [[1024,768,''],[768,1024,'-portrait']]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(300)
        await page.evaluate(game=>{resize();id=game;D=levelPacks(game).length>1?2:1;L=4;save['stages'+game]=true;startRound()
          if(game===71){g.input(0,296,590);for(let i=0;i<60;i++)g.step()}
          else if(game===65)for(let i=0;i<9;i++)g.touch(g.next())
          else if(game===67){[0,1,2,3,4,4,4,2,1,0].forEach((v,i)=>{g.put(v);if(i%5===4)g.check()});g.put(5)}
          else if(game===66||game===68){g.hint()}
          else for(let i=0;i<({59:14,60:9,61:20,62:2,63:4,64:14,69:7,70:7}[game]);i++)g.hint()
          notice='';paint()},game);await page.screenshot({path:'g'+game+name+'-review.png'})}
    }catch(e){failed++;console.log('FAIL',game,e.message.split('\n').slice(0,2).join(' '))}
    await page.close()
  }))
  await browser.close();if(errors.length)console.log(errors.slice(0,8));assert(!failed&&!errors.length,'Some logic games failed');console.log('Logic games and MultiplicatingKid OK')
})().catch(e=>{console.error(e.message);process.exit(1)})
