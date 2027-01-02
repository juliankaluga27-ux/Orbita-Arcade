// The big games of 5.0, played by simple bots, and the padlock for weak devices.
// Usage: node test_big.js [part ...] with parts tanks draw ship phone goals lock rally pilot maze story deck island city rail kingdoms factory
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('./test_setup')
const version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1],html='file://'+path.resolve('Orbita-'+version+'.html')
;(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[]
  const open=async(o={},init,arg)=>{const context=await browser.newContext({viewport:{width:1024,height:768},...o}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));if(init)await page.addInitScript(init,arg)
    await page.goto(html);await page.waitForFunction(()=>window.loaded===1&&menuReady);await page.evaluate(()=>{window.onblur=null;frame=function(){}});return page}
  const game=async(i,o)=>{const page=await open(o);await page.evaluate(i=>new Promise(r=>loadGame(i,r)),i)
    await page.evaluate(i=>{window.begin=(d,l)=>{id=i;daily=0;save.unlock={87:1,88:1,89:1};D=d===undefined?levelPacks(i)[0]:d;L=l||0;startRound();return g.probe()};window.run=(n,each)=>{for(;n-->0&&mode==='play';){tick++;if(each)each();if(mode==='play')g.step()}}},i);return page}
  const press=(page,label)=>page.evaluate(label=>{const real=btn;let hitIt=null;btn=function(x,y,w,h,s,fn,q){if(s===label&&!hitIt)hitIt=fn;real(x,y,w,h,s,fn,q)};paint();btn=real;if(!hitIt)throw Error('No button '+label+' in '+mode);hitIt();dirty=true;paint()},label)
  const parts={
    async tanks(){
      const page=await game(97)
      const r=await page.evaluate(()=>{const out=[];for(let m=0;m<6;m++){begin();const s=g.probe().setup;s.map=m;s.bots=1+m%3;s.level=m%3;g.probe().begin();let n=0
        // The player turns to the nearest enemy in sight and fires, otherwise follows the way to it.
        while(g.probe().view==='play'&&n++<30*900){const p=g.probe(),t=p.tanks[0],f=p.tanks.filter(q=>q.i&&q.hp>0).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y))[0];p.stick.x=p.stick.y=0
          if(f&&t.hp>0){if(p.sees(t,f)){t.a=Math.atan2(f.y-t.y,f.x-t.x);p.shoot(t)}else{const d=p.spread(Math.floor(f.x/48),Math.floor(f.y/48),true),at=Math.floor(t.y/48)*p.W+Math.floor(t.x/48),to=[1,-1,p.W,-p.W].map(s=>at+s).filter(q=>d[q]!==undefined).sort((a,b)=>d[a]-d[b])[0];if(to!==undefined){const x=(to%p.W+.5)*48-t.x,y=(Math.floor(to/p.W)+.5)*48-t.y,l=Math.hypot(x,y)||1;p.stick.x=x/l;p.stick.y=y/l;if(p.cells[to]===2){t.a=Math.atan2(y,x);p.shoot(t)}}}}
          tick++;g.step()}
        paint();const p=g.probe();out.push([p.view,p.round,...p.tanks.map(t=>t.won)])}return out})
      console.log('Tanks (view, rounds, wins):',JSON.stringify(r));for(const q of r){assert.equal(q[0],'end');assert.equal(Math.max(...q.slice(2)),3)}await page.close()
    },
    async draw(){
      const page=await game(98)
      const r=await page.evaluate(()=>{const p=begin(),out={words:p.list.length,bad:[]};for(const q of p.list){const s=p.parse(q[2]);if(!s.length||s.some(z=>z.p.some(v=>!(v[0]>=0&&v[0]<=1&&v[1]>=0&&v[1]<=1))))out.bad.push(q[1])}
        p.bots();let n=0;while(g.probe().view==='guess'&&n++<30*900){if(n%30===0)g.hint();tick++;g.step();if(n%90===0)paint()}
        out.end=g.probe().view;out.mine=g.probe().points[0];out.right=g.probe().all.right;paint()
        // Two people on one device: a drawn line, the handing over and the guess.
        p.pair();for(let k=0;k<2;k++){const q=g.probe();q.start(q.choices[1]);paint();g.input(0,400,300,null,1);g.input(1,450,350,null,1);g.input(2,450,350,null,1);q.hand();paint();g.probe().guess();while(g.probe().view==='guess'){g.hint();tick++;g.step()}paint()}
        out.pair=g.probe().points.slice(0,2);return out})
      console.log('Draw and guess:',JSON.stringify(r));assert.deepEqual(r.bad,[]);assert.equal(r.end,'end');assert.equal(r.right,8);assert.ok(r.mine>300);assert.ok(r.pair[0]>50&&r.pair[1]>50);await page.close()
    },
    async ship(){
      const page=await game(99)
      const r=await page.evaluate(()=>{const out=[];for(let level=0;level<3;level++){const p=begin();p.all.level=level;p.begin();let n=0,wait=0
        // A player who needs a second and a half for every order.
        while(n++<30*1500){const q=g.probe();if(q.view==='port'){if(q.sector>=12)break;q.next();continue}if(q.view!=='fly')break;const t=q.orders.slice().sort((a,b)=>a.t-b.t)[0];if(t&&++wait>45){wait=0;q.use(t.c,t.to)}tick++;g.step();if(n%200===0)paint()}
        paint();out.push([g.probe().view,g.probe().sector,g.probe().hull])}
        // Doing nothing ends the flight.
        g.probe().begin();for(let n=0;n<30*300&&g.probe().view==='fly';n++){tick++;g.step()}out.push(g.probe().view);return out})
      console.log('Ship (view, sector, hull):',JSON.stringify(r));for(const q of r.slice(0,3))assert.ok(q[1]>=10);assert.equal(r[3],'end');await page.close()
    },
    async phone(){
      // On an upright phone the boards fill the screen and a touch lands on the field under the finger.
      const page=await game(93,{viewport:{width:393,height:852},hasTouch:true,isMobile:true})
      const r=await page.evaluate(()=>{const out={};const tap=(x,y)=>{input(0,x,y,1);input(2,x,y,1)},find=(fn)=>{let at=null;const real=box;box=function(x,y,w,h,...q){if(fn(x,y,w,h))at=[x*scale+ox+w*scale/2,y*scale+oy+h*scale/2];return real(x,y,w,h,...q)};paint();box=real;return at}
        const p=begin();p.me.land=p.me.land.map(()=>0);p.tool('road');let n=0;out.city=find((x,y,w,h)=>w===38&&h===38&&n++===47);tap(...out.city);out.built=Object.keys(p.me.b)
        out.end=boardEnd();out.height=cv.height;return out})
      assert.deepEqual(r.built,['47']);assert.ok(r.height-r.end<80);await page.close()
      for(const [i,w] of [[94,32],[96,46]]){const p=await game(i,{viewport:{width:375,height:667},hasTouch:true,isMobile:true});const hit=await p.evaluate(([i,w])=>{const q=begin();let k=0,at=null;const me=q.me,free=[...Array(q.W*q.H).keys()].find(n=>n>40&&(i===94?!me.land[n]&&q.nodeAt(n)<0:!me.ore[n]&&!q.isHub(n)));const real=box;box=function(x,y,a,b,...z){if(a===w+(i===94?.5:0)&&b===a&&k++===free)at=[x*scale+ox+a*scale/2,y*scale+oy+b*scale/2];return real(x,y,a,b,...z)};paint();box=real;input(0,at[0],at[1],1);input(2,at[0],at[1],1);return [free,+Object.keys(i===94?me.rail:me.b)[0]]},[i,w]);assert.equal(hit[0],hit[1],'field in '+i);await p.close()}
      // Every screen of the full-screen games draws without an error, and turning the phone keeps the game.
      for(const i of [87,88,89,90,91,92,93,94,95,96,97,98,99]){const p=await game(i,{viewport:{width:393,height:852},hasTouch:true,isMobile:true});await p.evaluate(()=>{begin();paint();if(mode==='play')pause();paint();go('play');paint()});await p.setViewportSize({width:852,height:393});await p.evaluate(()=>{resize();paint();go('play');paint()});await p.close()}
      console.log('Full-screen phone boards OK')
    },
    async goals(){
      const page=await game(93)
      const r=await page.evaluate(()=>{const out={};begin();out.start=save.lessons&&save.lessons[93]||0;paint();const p=g.probe();p.me.cash=90000;p.me.land=p.me.land.map(()=>0);for(let x=0;x<6;x++)p.build(x+40,'road');notice='';paint();out.road=save.lessons[93];p.build(20,'coal');p.build(21,'water');for(const x of [22,23,24])p.build(x,'home');p.build(60,'work');notice='';paint();out.done=save.lessons[93]
        p.me.best=320;p.me.cash=90000;p.month();out.goals=checkGoals(93);begin();g.probe().me.best=0;out.kept=checkGoals(93,true);openGoals(93);paint();openGoals();paint();out.mode=mode;out.plays=playCount(93)
        out.all=goalGames.map(i=>{const s=goalState(i);openGoals(i);paint();return s.length&&s.every(q=>q.now>=0&&q.to>0&&q.text)});return out})
      console.log('Lessons and achievements:',JSON.stringify({...r,all:r.all.length}));assert.equal(r.start,0);assert.equal(r.road,1);assert.equal(r.done,5);assert.ok(r.goals>=3);assert.ok(r.kept>=3);assert.equal(r.mode,'goals');assert.ok(r.plays>=2);assert.ok(r.all.every(Boolean))
      // The shelf of new games moves sideways and its cards open games.
      const home=await page.evaluate(()=>{go('home');pan=0;paint();paint();const y=rails[0][1]+120;input(0,700,y,1);input(1,500,y,1);input(1,300,y,1);input(2,300,y,1);paint();const moved=railPan.new;railPan.new=0;paint();input(0,90,y,1);input(2,90,y,1);return [moved,mode,id]})
      assert.ok(home[0]>300);assert.deepEqual(home.slice(1),['select',97]);await page.close()
    },
    async lock(){
      const device=q=>{window.orbitaDevice=q}
      const agent=v=>`Mozilla/5.0 (iPhone; CPU iPhone OS ${v}_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148`
      for(const [name,os,weak] of [['iPhone5,2',12,true],['iPhone6,1',12,false],['iPhone8,4',15,false],['iPhone17,3',18,false],['iPad3,4',12,true],['iPad4,1',12,false],['iPad4,4',12,false],['iPad7,5',17,false],['iPod5,1',12,true],['iPod7,1',12,false]]){
        const page=await open({userAgent:agent(os)},device,name)
        assert.equal(await page.evaluate(()=>weakDevice()),weak,name);assert.equal(await page.evaluate(()=>locked(87)),weak,name);assert.equal(await page.evaluate(()=>locked(90)),false)
        if(name==='iPhone5,2'){
          assert.equal(await page.evaluate(()=>{choose(88);return mode}),'home')
          await page.click('.orbit-dialog button[type=submit]')
          await page.evaluate(()=>{go('hacket');for(let i=0;i<4;i++)hitHacket()});await page.fill('.orbit-dialog input',' ;TRY&it@on');await page.click('.orbit-dialog button[type=submit]');assert.equal(await page.evaluate(()=>{paint();return mode}),'unlock')
          await press(page,'Wyłączona');assert.deepEqual(await page.evaluate(()=>[locked(87),locked(88),locked(89)]),[false,true,true])
          await press(page,'Wyłączone');assert.deepEqual(await page.evaluate(()=>[87,88,89].map(locked)),[false,false,false])
          assert.equal(await page.evaluate(()=>{choose(88);return mode}),'select')
          await page.evaluate(()=>go('unlock'));await press(page,'Włączone');assert.deepEqual(await page.evaluate(()=>[87,88,89].map(locked)),[true,true,true])
        }
        await page.close()
      }
      const old=await open({userAgent:agent(10)});assert.deepEqual(await old.evaluate(()=>[87,88,89,90,92].map(isPublic)),[false,false,false,true,true]);assert.equal(await old.evaluate(()=>publicGames.length),94);await old.close()
      console.log('Padlock by device model, its switches and Legacy without 3D OK')
    },
    async rally(){
      const page=await game(87)
      const r=await page.evaluate(()=>{const out=[];for(let t=0;t<6;t++){const p0=begin();p0.me.place=[1,1,1,1,1,1];p0.me.own=[1,1,1,1];g.open(t);run(30*600,()=>{const r=g.probe().race;if(!r||r.go>0)return;const w=r.w,q=w.p[(r.i+5+Math.floor(r.v*3))%w.n],a=Math.atan2(q.x-r.x,q.z-r.z),d=Math.atan2(Math.sin(a-r.a),Math.cos(a-r.a));g.steer(d>.05?1:d<-.05?-1:0);g.boost(Math.abs(d)<.06);if(g.probe().view!=='race')g.live=false})
        const p=g.probe();out.push([p.view,p.race.place,Math.round(p.race.time/30),p.me.coins])}
        const q=begin();q.me.place=[1,1];g.open(0,true);run(30*600,()=>{const r=g.probe().race;if(r.go>0)return;const w=r.w,q=w.p[(r.i+6)%w.n],a=Math.atan2(q.x-r.x,q.z-r.z),d=Math.atan2(Math.sin(a-r.a),Math.cos(a-r.a));g.steer(d>.05?1:d<-.05?-1:0)});paint();out.push([g.probe().view,g.probe().me.best[0]>0]);return out})
      console.log('Rally (view, place, seconds, coins):',JSON.stringify(r));for(const q of r)assert.equal(q[0],'result');assert.ok(r[0][1]<=4);assert.ok(r[6][1]);await page.close()
    },
    async pilot(){
      const page=await game(88)
      const r=await page.evaluate(()=>{const out={},p=begin();
        // Food is cheap on Verdant and dear on Rustor.
        p.dock(0);p.me.cash=300;const start=p.me.cash;g.trade(0,10);out.load=p.load();
        g.probe().leave();let n=0
        run(30*240,()=>{n++;const q=g.probe();if(q.view!=='space')return;const t=q.planets[1],m=q.me,dx=t.sx-m.x,dy=t.sy-m.y,dz=t.sz-m.z,l=Math.hypot(dx,dy,dz);m.a=Math.atan2(dx,dz);m.p=Math.asin(dy/l);m.shield=50;q.thrust(l<40?.1:1);if(l<30){q.dock(1)}})
        out.arrived=g.probe().view;g.trade(0,-99);out.gain=p.me.cash-start
        // A fight: turn to the nearest pirate and shoot.
        g.probe().leave();g.probe().ambush(2);const before=p.me.kills;g.probe().fire(true)
        run(30*120,()=>{const q=g.probe(),f=q.foes[0];if(!f||q.view!=='space'){return}const m=q.me,l=Math.hypot(f.x-m.x,f.y-m.y,f.z-m.z);m.a=Math.atan2(f.x-m.x,f.z-m.z);m.p=Math.asin((f.y-m.y)/l);q.thrust(.2)})
        out.kills=p.me.kills-before;out.mode=mode;paint()
        // Saved progress comes back.
        g.probe().dock(2);const cash=p.me.cash;begin();out.kept=g.probe().me.cash===cash;paint();return out})
      console.log('Pilot:',JSON.stringify(r));assert.equal(r.arrived,'station');assert.ok(r.gain>0);assert.ok(r.kills>=2);assert.ok(r.kept);await page.close()
    },
    async maze(){
      const page=await game(89)
      const r=await page.evaluate(()=>{const out=[];for(let d=0;d<3;d++)for(let l=0;l<10;l++){const p=begin(d,l),N=p.N;let n=0
        for(const q of p.robots)q.stun=1e9
        run(30*900,()=>{n++;const [to,reach]=g.goal(),m=p.me;if(reach[to]<0)return
          const here=Math.floor(m.z)*N+Math.floor(m.x),back=p.spread(to,shutDoors(p)),next=here===to?to:[1,-1,N,-N].map(s=>here+s).filter(q=>back[q]>=0&&back[q]<back[here])[0]
          if(next===undefined)return;const dx=next%N+.5-m.x,dz=Math.floor(next/N)+.5-m.z;m.a=Math.atan2(dx,dz);if(Math.hypot(dx,dz)>.03)g.walk(1,0,0)})
        if(mode!=='won')out.push([d*10+l+1,mode,g.goal()[0]])}
        function shutDoors(p){const w={};for(const q in p.doors)if(!p.doors[q].open&&!p.keys[p.doors[q].k].got)w[q]=1
          // Plates must come in order.
          p.plates.forEach(q=>{if(q.n>g.probe().next)w[q.at]=1});return w}
        return out})
      assert.deepEqual(r,[]);await page.close();console.log('All 30 mazes solved OK')
    },
    async story(){
      const page=await game(90)
      const r=await page.evaluate(()=>{const p=begin();let fights=0,lost=0,guard=0;const seen=()=>{for(let i=0;i<p.map.length;i++)p.me.seen[i]=1};seen()
        const fight=()=>{let n=0;fights++;while(g.probe().fight&&n++<9000){const f=g.probe().fight;tick++;if(f.over){if(f.over===2)lost++;p.end();break}
          if(f.turn&&f.turn.h!==undefined){const m=p.me.party,h=m[f.turn.h],sk=p.skills(h.i),weak=m.findIndex(q=>q.hp>0&&q.hp<(30+q.lv*6)*.45),t=f.foes.findIndex(q=>q.hp>0)
            if(h.i===1&&weak>=0&&h.lv>=3&&h.mp>=4)p.act(1,weak);else if(weak>=0&&p.me.potion&&f.boss)p.act('potion',weak);else if(h.i===2&&f.boss&&!f.guard&&h.mp>=4)p.act(0,0);else if(h.i<2&&h.mp>=sk[0][2])p.act(0,t);else p.act('attack',t)}else g.step()}}
        const walk=to=>{const at=p.route(+to);for(const q of at){p.me.at=q;if(p.places[q])continue;if(Math.random()<.08){/* a meeting on the way */}}p.me.at=+to}
        const find=(k,n)=>Object.keys(p.places).find(q=>p.places[q].kind===k&&p.places[q].n===n)
        const town=()=>{p.enter({kind:'t',n:p.me.town||0});if(g.probe().view==='talk')g.probe().talk();p.buy('inn');for(let n=0;n<6;n++)p.me.party.forEach((q,i)=>{for(const k of ['wp','ar'])p.buy(k,i)});while(p.me.potion<5&&p.me.gold>150)p.buy('potion')}
        while(p.story[p.me.step][0]!=='end'&&guard++<260){const s=p.story[p.me.step];if(g.probe().view==='talk')g.probe().talk()
          if(s[0]==='town'){const at=find('t',s[1]);if(!p.route(+at).length)return 'no way to town '+s[1];walk(at);p.enter(p.places[at]);if(g.probe().view==='talk')g.probe().talk()}
          else{const at=find('d',s[1]);if(!p.route(+at).length)return 'no way to cave '+s[1];town();walk(at);p.enter(p.places[at]);let n=0;while(p.me.cave&&n++<20){p.room();if(g.probe().fight)fight()}}
          if(g.probe().view==='talk')g.probe().talk()}
        paint();return {end:p.story[p.me.step][0],step:p.me.step,party:p.me.party.map(q=>q.lv),fights,lost,gold:p.me.gold}})
      console.log('Story:',JSON.stringify(r));assert.equal(r.end,'end');await page.close()
    },
    async deck(){
      const page=await game(91)
      const r=await page.evaluate(()=>{const out=[];for(let h=0;h<3;h++){let wins=0,floors=0,N=14;for(let k=0;k<N;k++){const p=begin();p.begin(h);let guard=0,last=0
        while(g.probe().view!=='over'&&guard++<4000){const q=g.probe(),r=q.run;if(r)last=r.floor
          if(q.view==='map'){const t=q.targets(),row=r.map[r.row+1],val={rest:r.hp<r.max*.6?9:3,event:4,shop:r.gold>90?5:2,fight:3,elite:r.hp>r.max*.7&&r.act<2?4:0,boss:1};q.visit(t.slice().sort((a,b)=>val[row[b].k]-val[row[a].k])[0])}
          else if(q.view==='fight'){const f=q.fight;if(f.wait){tick++;g.step();continue}
            const danger=f.foes.reduce((s,z)=>s+(z.hp>0&&z.plan[z.at][0]==='a'?q.intent(z)*(z.plan[z.at][2]||1):0),0)
            let best=-1,bv=0;f.hand.forEach((id,i)=>{const c=q.card(id),e=q.fx(id);if(c[2]>f.e)return;let v=(e.d||0)*(e.n||1)*(e.all?1.4:1)+(e.p||0)*2.2+(e.v||0)*3+(e.w||0)*2+(e.s||0)*5+(e.r||0)*3+(e.q||0)*4+(e.g||0)*6+(e.c||0)*3+(e.e||0)*5+(e.x?f.b:0)+(e.t||0)*2+(e.h&&r.hp<r.max*.7?e.h*1.5:0)+(e.b?Math.min(e.b,Math.max(0,danger-f.b))*1.25+.2:0);v/=Math.max(.6,c[2]);if(v>bv){bv=v;best=i}})
            if(best<0)q.turn();else{const alive=f.foes.map((z,i)=>z.hp>0?i:-1).filter(i=>i>=0).sort((a,b)=>f.foes[a].hp-f.foes[b].hp);if(!g.play(best,alive[0]))q.turn()}}
          else if(q.view==='reward'){const c=q.choice.cards;if(r.deck.length<22)r.deck.push(c.slice().sort((a,b)=>q.card(b)[5]-q.card(a)[5])[0]);q.next()}
          else if(q.view==='rest')q.rest(r.hp<r.max*.65?0:1)
          else if(q.view==='event')q.event(0)
          else if(q.view==='shop')q.next()
          else if(q.view==='deck'){const i=r.deck.findIndex(z=>q.choice.pick==='remove'||z.slice(-1)!=='+');if(i<0)q.next();else q.takeCard(i)}}
        const c=g.probe().choice;if(c&&c.won)wins++;floors+=c?c.floor:last;paint()}out.push([wins,Math.round(floors/N*10)/10])}return out})
      console.log('Deck (wins of 14, mean floor):',JSON.stringify(r));for(const q of r)assert.ok(q[1]>6&&q[1]<=24,'floor '+q[1]);await page.close()
    },
    async island(){
      const job=async pack=>{const page=await game(92);const r=await page.evaluate(pack=>{const out=[];
        for(let l=0;l<9;l++){
          // Every try replays the best moves so far and adds new ones.
          let moves=[],best=0,done=false,tries=0,s=pack*97+l*13+5;const rnd=()=>(s=s*16807%2147483647)/2147483647,T=48
          const play=list=>{const p=begin(pack,l);g.hint=function(){};let n=0;for(const [d,j,h,k] of list)for(let i=0;i<k&&mode==='play';i++){tick++;g.move={dir:d,jump:j&&i===0,hold:h};g.step();n++}return p}
          while(!done&&tries++<5000){
            const back=Math.min(moves.length,Math.floor(rnd()*(tries%7===0?12:3))),list=moves.slice(0,moves.length-back);for(let i=0;i<4;i++)list.push([rnd()<.82?1:rnd()<.5?-1:0,rnd()<.5?1:0,rnd()<.6,6+Math.floor(rnd()*16)])
            const p=play(list);if(mode==='won'){done=true;break}
            if(mode==='play'&&(p.me.ground)&&p.me.x-(3-p.me.hearts)*260>best){best=p.me.x-(3-p.me.hearts)*260;moves=list}
          }
          if(!done)out.push([l+1,Math.round(best/T),Math.round(begin(pack,l).cols)])}
        // The boss: wait for it and jump on its head.
        let won=false;for(let n=0;n<600&&!won;n++){const p=begin(pack,9);run(30*120,()=>{const m=p.me,k=p.king,dx=k.x-m.x;const dir=k.hit?(dx>0?-1:1):Math.abs(dx)>200?Math.sign(dx):m.y<k.y-60?Math.sign(dx):Math.sign(dx);g.move={dir,jump:m.ground&&Math.abs(dx)<190&&Math.random()<.5||m.ground&&Math.random()<.02||!m.ground&&pack>0&&Math.random()<.06,hold:false}});won=mode==='won'}
        if(!won)out.push('boss')
        return out},pack);await page.close();return r.map(q=>[pack+1].concat(q))}
      const r=(await Promise.all([0,1,2,3].map(job))).flat();assert.deepEqual(r,[]);console.log('All 40 island stages finished OK')
    },
    async city(){
      const page=await game(93)
      const r=await page.evaluate(()=>{const out=[];for(let k=0;k<5;k++){localStorage.removeItem('orbitaBig93');const p=begin(),W=p.W,me=p.me;p.speed(0);const at=(x,y)=>y*W+x
        // A careful mayor on dry land: homes on the left, industry on the right, services when people ask for them.
        me.land=me.land.map(()=>0);const streets=[3,7,11],homes=[],works=[];for(let x=1;x<12;x++)for(const y of streets)homes.push(at(x,y-1),at(x,y+1));for(let x=14;x<20;x++)for(const y of streets)works.push(at(x,y-1),at(x,y+1))
        homes.sort((a,b)=>b%W-a%W||a-b);works.sort((a,b)=>a%W-b%W||a-b)
        let wantRoads=[];for(let x=11;x<16;x++)wantRoads.push(at(x,3));for(let y=4;y<12;y++)wantRoads.push(at(12,y));for(let d=0;d<12;d++)for(const y of streets){if(12-d>0)wantRoads.push(at(12-d,y));if(12+d<20)wantRoads.push(at(12+d,y))}
        wantRoads=[...new Set(wantRoads)];const near=i=>[1,-1,W,-W].some(d=>me.b[i+d]&&me.b[i+d].k==='road'),put=(list,kind)=>{const i=list.find(i=>!me.b[i]&&near(i));if(i===undefined)return false;return p.build(i,kind)}
        const have=kind=>Object.values(me.b).filter(b=>b.k===kind).length,log=[]
        for(let n=0;n<13;n++)p.build(wantRoads[n],'road');put(works,'coal');put(works,'water')
        for(let m=0;m<420;m++){
          for(let n=0;n<3&&me.cash>250;n++){const v=g.probe().net[0];if(v.power<v.use+20){if(me.cash<500)break;put(works,'coal')}else if(v.water<v.drink+16)put(works,'water')
            else if(me.pop>110&&me.cash>500&&have('school')<Math.ceil(me.pop/350))put(homes,'school');else if(me.pop>40&&me.cash>450&&!have('fire'))put(homes,'fire');else if(me.pop>270&&me.cash>800&&!have('clinic'))put(homes,'clinic');else if(me.pop>380&&me.cash>700&&!have('police'))put(homes,'police')
            else if(have('park')<have('home')/9)put(homes,'park');else if(v.people>v.jobs)put(have('shop')*2<have('work')?homes:works,have('shop')*2<have('work')?'shop':'work');else if(!put(homes,'home'))break
            const road=wantRoads.find(i=>!me.b[i]);if(road!==undefined&&me.cash>150)p.build(road,'road')}
          p.month();if(m%60===59)log.push([me.pop,me.mood,Math.round(me.cash)])}
        paint();out.push({log,best:me.best,goal:me.goal,kept:JSON.parse(localStorage.orbitaBig93).pop===me.pop})}return out})
      console.log('City (people, mood, cash):\n '+r.map(q=>JSON.stringify(q)).join('\n '));for(const q of r){assert.ok(q.best>=600);assert.ok(q.kept)}await page.close()
    },
    async rail(){
      const page=await game(94)
      const r=await page.evaluate(()=>{const out=[];for(let k=0;k<4;k++){localStorage.removeItem('orbitaBig94');const p=begin(),me=p.me,W=p.W,d=(a,b)=>Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W))
        const link=(a,b)=>{let q=a.at,n=0;while(d(q,b.at)>1&&n++<60){const dx=b.at%W-q%W,dy=Math.floor(b.at/W)-Math.floor(q/W);const opts=[];if(dx)opts.push(q+Math.sign(dx));if(dy)opts.push(q+W*Math.sign(dy));q=opts.find(z=>p.nodeAt(z)<0&&me.land[z]===0)||opts.find(z=>p.nodeAt(z)<0)||opts[0];p.lay(q)}}
        const pairs=[];me.nodes.forEach((a,i)=>me.nodes.forEach((b,j)=>{if(i<j&&a.k==='city'&&b.k==='city')pairs.push([i,j,d(a.at,b.at)])}));pairs.sort((a,b)=>a[2]-b[2]);const start=me.cash
        const pick=pairs.find(q=>q[2]>6)||pairs[0];link(me.nodes[pick[0]],me.nodes[pick[1]]);const bought=p.buy(pick[0],pick[1],0)
        for(let t=0;t<9000;t++){tick++;g.step()}const after=me.earned
        for(let t=0;t<9000;t++){tick++;g.step()}paint();out.push([!!bought,after,me.earned,Math.round(me.cash),me.day])}return out})
      console.log('Railway (train, earned, earned later, cash, days):',JSON.stringify(r));for(const q of r){assert.ok(q[0]);assert.ok(q[2]>q[1]&&q[1]>0)}
      // Coal and ore become steel, steel and wood become goods.
      const s=await page.evaluate(()=>{const p=begin(),f=k=>p.me.nodes.find(q=>q.k===k);Object.assign(f('steel').stock,{incoal:50,iniron:50});Object.assign(f('plant').stock,{insteel:50,inwood:50});for(let i=0;i<60;i++)p.day();return [f('steel').stock.steel,f('plant').stock.goods]})
      assert.ok(s[0]>10&&s[1]>10);await page.close()
    },
    async kingdoms(){
      const page=await game(95)
      const r=await page.evaluate(()=>{const out=[];for(let k=0;k<9;k++){const p=begin(),n=2+k%3;p.create(n,k%3,false);let t=0
        window.taken=window.taken||0;const real=say;say=s=>{if(/zdobyte przez/.test(s))taken++;real(s)};while(!g.probe().me.over&&t++<400){const m=g.probe().me;g.probe().bot();g.probe().finish();if(!g.probe().me.over)g.probe().end();if(t%20===0){g.probe().show('map');paint()}}
        say=real;const m=g.probe().me;out.push([n,m.turn,m.over&&m.over.win,!!(m.over&&m.over.time),m.towns.length,m.players.map(q=>Object.keys(q.tech).length).join('/')]);paint()}
        // Two people share one device.
        const p=begin();p.create(2,0,true);const a=g.probe().me.who;g.probe().end();out.push(['pair',a,g.probe().me.who,g.probe().me.players.some(q=>q.bot)]);paint();return out})
      console.log('Kingdoms (players, turns, winner, by points, towns, research):');for(const q of r)console.log(' ',JSON.stringify(q));for(const q of r.slice(0,9)){assert.ok(q[2]>=0);assert.ok(q[4]>=q[0])}assert.deepEqual(r[9],['pair',0,1,false]);assert.ok(await page.evaluate(()=>taken)>3,'bots never take a town');await page.close()
    },
    async factory(){
      const page=await game(96)
      const r=await page.evaluate(()=>{const out={};
        for(const made of ['gear','wire','chip','motor','panel','robot']){const p=begin(),me=p.me,W=p.W;me.b={};me.ore={};me.cash=99999;for(const k of ['oven','arm','shop','split','box','steel'].concat(Object.keys(p.recipes)))me.open[k]=1;me.total={}
          // A chest feeds an arm, the arm feeds the assembler, and a belt carries the result to the hub.
          const y=Math.floor(me.hub/W),x=W-9;p.place(y*W+x,'box',0);p.place(y*W+x+1,'arm',0);p.place(y*W+x+2,'shop',0);me.b[y*W+x+2].r=made;for(let i=x+3;i<W-3;i++)p.place(y*W+i,'belt',0)
          me.b[y*W+x].in={};for(const k in p.recipes[made][0])me.b[y*W+x].in[k]=p.recipes[made][0][k]*5;for(let t=0;t<2600;t++)p.run();out[made]=me.total[made]||0}
        // From ore to steel: drill, belt, furnace, furnace.
        const p=begin(),me=p.me,W=p.W,y=Math.floor(me.hub/W);me.b={};me.ore={[y*W+3]:'ironore',[(y-1)*W+7]:'coal'};me.total={};me.cash=9999;me.open.steel=me.open.oven=1
        p.place(y*W+3,'drill',0);p.place(y*W+4,'oven',0);p.place(y*W+5,'belt',0);p.place(y*W+6,'belt',0);p.place(y*W+7,'oven',0);p.place((y-1)*W+7,'drill',1);for(let i=8;i<W-3;i++)p.place(y*W+i,'belt',0)
        for(let t=0;t<6000;t++)p.run();out.steel=me.total.steel||0;paint()
        // A splitter shares evenly, and the first orders open new machines.
        localStorage.removeItem('orbitaBig96');const q=begin(),m=q.me,spot=Object.keys(m.ore).map(Number).find(i=>m.ore[i]==='ironore'),h=q.H;let i=spot;q.place(i,'drill',0);const line=Math.floor(m.hub/W);m.cash=999
        let X=i%W+1,Y=Math.floor(i/W);while(Y!==line){q.place(Y*W+X,'belt',Y<line?1:3);Y+=Y<line?1:-1}while(X<W-3){q.place(Y*W+X,'belt',0);X++}for(let t=0;t<2600;t++)q.run();out.order=[m.order,!!m.open.oven,m.cash];paint();return out})
      console.log('Factory:',JSON.stringify(r));for(const k of ['gear','chip','motor','panel','robot'])assert.equal(r[k],5,k);assert.equal(r.wire,10);assert.ok(r.steel>=8);assert.ok(r.order[0]>=1&&r.order[1]);await page.close()
    }
  }
  const names=process.argv.slice(2);let failed=false
  await Promise.all((names.length?names:Object.keys(parts)).map(name=>parts[name]().catch(e=>{failed=true;console.error('FAILED',name,(e.message||'').slice(0,900))})))
  await browser.close();assert.deepEqual(errors,[]);if(failed)process.exit(1);console.log('Big games OK')
})().catch(error=>{console.error(error);process.exit(1)})
