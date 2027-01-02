// 3D space trader: fly between planets, trade, take jobs, fight pirates and improve the ship.
games[88]=function(o){
  liveSaves()
  var S=open3d(),me=null,view='space',foes=[],shots=[],rocks=[],loot=[],booms=[],stick=thumbStick(),fire=null,thrust=.5,cool=0,near=null,target=1,warn=0
  if(!S){o.draw=function(){txt('Ta przeglądarka nie ma grafiki 3D, więc gry się nie uruchomią.',512,380,24,white,'center',740)};return}
  S.clean()
  var planets=[
    {pl:'Zielnik',en:'Verdant',k:['#3f9e5a','#2b6fae','#d8f0e0'],x:0,y:0,z:0,r:34},{pl:'Rdzawka',en:'Rustor',k:['#c0643a','#8d4427','#e8b27a'],x:520,y:60,z:260,r:28},
    {pl:'Lodowiec',en:'Glacia',k:['#bfe3f5','#7fb4dc','#ffffff'],x:-430,y:-50,z:480,r:30},{pl:'Kuźnia',en:'Forge',k:['#6a5a78','#3d344c','#ff9a4a'],x:180,y:-90,z:860,r:32},
    {pl:'Orbita Prime',en:'Orbita Prime',k:['#d6b65a','#a8843a','#fff0c0'],x:-620,y:110,z:-380,r:40},
    {pl:'Neonia',en:'Neonia',k:['#3fd0c0','#26407a','#ff8ad8'],x:760,y:-40,z:-420,r:30},{pl:'Burzowiec',en:'Stormhold',k:['#8a78c8','#4a4a8a','#d8d0ff'],x:-880,y:40,z:220,r:36}]
  // goods: names, base price, and the factor on each planet
  var goods=[[duo('Żywność','Food'),12,[.6,1.5,1.3,1.35,1.1,1.45,1.2]],[duo('Woda','Water'),8,[.9,1.7,.5,1.4,1.2,1.3,.7]],[duo('Ruda','Ore'),26,[1.3,.6,1.15,1.25,1.2,1.35,.8]],[duo('Maszyny','Machines'),60,[1.2,1.15,1.3,.65,1.1,.75,1.35]],[duo('Kryształy','Crystals'),120,[1.25,1.1,.7,1.15,1.35,1.45,.85]],[duo('Leki','Medicine'),80,[.8,1.3,1.2,1.35,.95,.7,1.4]]]
  var parts=[[duo('Ładownia','Cargo hold'),5,400],[duo('Silnik','Engine'),5,450],[duo('Lasery','Lasers'),5,500],[duo('Tarcze','Shields'),5,450]]
  function fresh(){return {cash:300,hold:[0,0,0,0,0,0],up:[0,0,0,0],x:0,y:12,z:-70,a:0,p:0,hull:100,shield:50,day:0,job:null,kills:0,trades:0,rank:0,seed:5,flux:seq(30,function(){return 1})}}
  me=bigLoad(88)||fresh()
  // Progress from before the last planets were added has shorter price lists.
  while(me.flux.length<planets.length*6)me.flux.push(1)
  function store(){bigSave(88,me)}
  function room(){return 10+me.up[0]*8}
  function load(){return me.hold.reduce(function(a,b){return a+b},0)+(me.job&&me.job.kind==0?me.job.n:0)}
  function shieldMax(){return 50+me.up[3]*25}
  function cost(g,p){return M.max(2,R(goods[g][1]*goods[g][2][p]*me.flux[p*6+g]))}
  function worth(){return me.cash+me.up.reduce(function(s,v,i){for(var n=0;n<v;n++)s+=parts[i][2]*(n+1);return s},0)}
  var ranks=[[0,'Kadet','Cadet'],[1500,'Pilot','Pilot'],[5000,'Kapitan','Captain'],[12000,'Komandor','Commander'],[30000,'Legenda Orbity','Legend of Orbita']]
  function rank(){var n=0;ranks.forEach(function(q,i){if(worth()>=q[0])n=i});return n}
  var ship=S.mesh(new Solid().box(0,0,.3,.9,.5,2.6,'#dfe8f5',0,.7).box(0,.32,.5,.5,.3,1,'#3fb6ff',.3,.7).box(-1.1,-.05,-.5,1.5,.12,1.2,'#8fa4c4').box(1.1,-.05,-.5,1.5,.12,1.2,'#8fa4c4').box(-1.75,0,-.3,.16,.3,1.9,'#ff6a5a').box(1.75,0,-.3,.16,.3,1.9,'#ff6a5a').box(-.4,0,-1.2,.45,.4,.5,'#5a6a86').box(.4,0,-1.2,.45,.4,.5,'#5a6a86')),
    enemy=S.mesh(new Solid().box(0,0,0,.8,.45,2.2,'#7d2f3a',0,.6).box(-1,.25,-.4,1.3,.1,.9,'#b0434f').box(1,.25,-.4,1.3,.1,.9,'#b0434f').box(0,.25,.5,.4,.2,.6,'#ffd84a',1).box(-1.6,.1,0,.12,.6,1.8,'#3d1620').box(1.6,.1,0,.12,.6,1.8,'#3d1620')),
    flame=S.mesh(new Solid().box(0,0,-.5,.26,.22,1,'#7de8ff',1,.5)),beam=S.mesh(new Solid().box(0,0,0,.12,.12,3,'#8dffb0',1)),red2=S.mesh(new Solid().box(0,0,0,.14,.14,3,'#ff6a5a',1)),
    rock=S.mesh((function(){var R1=dice(77);return new Solid().ball(0,0,0,1,8,function(){var v=.38+R1()*.16;return [v,v*.92,v*.84]})})()),crate=S.mesh(new Solid().box(0,0,0,1,1,1,'#ffcf50',.5)),spark=S.mesh(new Solid().ball(0,0,0,1,6,[1,.7,.25],1)),
    station=S.mesh(new Solid().box(0,0,0,3,3,10,'#c9d4e6').box(0,0,0,16,1,1.4,'#9fb0cb').box(0,0,0,1.4,1,16,'#9fb0cb').box(8,0,0,2,3,5,'#e6ecf6').box(-8,0,0,2,3,5,'#e6ecf6').box(0,0,8,5,3,2,'#e6ecf6').box(0,0,-8,5,3,2,'#e6ecf6').box(0,2.4,0,1.2,2,1.2,'#55efd1',1).box(0,-2.4,0,1.2,2,1.2,'#ffcf50',1))
  var stars=S.mesh((function(){var q=new Solid(),R1=dice(4);for(var i=0;i<520;i++){var a=R1()*TA,b=M.asin(R1()*2-1),r=900,s=1+R1()*2.4,v=.5+R1()*.5;q.box(cos(a)*cos(b)*r,sin(b)*r,sin(a)*cos(b)*r,s,s,s,[v,v,M.min(1,v*1.15)],1)}return q.ball(700,260,-500,46,14,[1,.93,.7],1)})())
  planets.forEach(function(p,n){
    var R1=dice(40+n),c0=p.k.map(rgb),bumps=seq(7,function(){var a=R1()*TA,b=M.asin(R1()*2-1);return [cos(a)*cos(b),sin(b),sin(a)*cos(b),.72+R1()*.2]})
    p.mesh=S.mesh(new Solid().ball(0,0,0,p.r,30,function(x,y,z){var land=bumps.some(function(q){return x*q[0]+y*q[1]+z*q[2]>q[3]}),v=.92+R1()*.14;return (A(y)>.9?c0[2]:land?c0[0]:c0[1]).map(function(q){return q*v})}))
    if(n==4)p.ring=S.mesh((function(){var q=new Solid();for(var i=0;i<48;i++){var a=i/48*TA,b=(i+1)/48*TA;[[1.35,1.6,'#c9a95c'],[1.65,1.9,'#8f7440']].forEach(function(w){q.quad([cos(a)*p.r*w[0],0,sin(a)*p.r*w[0]],[cos(b)*p.r*w[0],0,sin(b)*p.r*w[0]],[cos(b)*p.r*w[1],0,sin(b)*p.r*w[1]],[cos(a)*p.r*w[1],0,sin(a)*p.r*w[1]],w[2],.25)})}return q})())
    p.sx=p.x+p.r+26;p.sy=p.y+6;p.sz=p.z-p.r*.4
  })
  ;(function(){var R1=dice(99);for(var i=0;i<70;i++){var t=R1(),a=planets[i%5],b=planets[(i+1+R1(3))%5];rocks.push({x:a.x+(b.x-a.x)*t+(R1()-.5)*130,y:a.y+(b.y-a.y)*t+(R1()-.5)*80,z:a.z+(b.z-a.z)*t+(R1()-.5)*130,s:1.5+R1()*4,a:R1()*6,hp:3})}})()
  function dir(a,p){return [sin(a)*cos(p),sin(p),cos(a)*cos(p)]}
  function gap(a,b){var x=a.x-b.x,y=a.y-b.y,z=a.z-b.z;return M.sqrt(x*x+y*y+z*z)}
  function news(){
    // Prices drift after every visit.
    me.day++
    var R1=dice(me.seed+me.day*17)
    me.flux=me.flux.map(function(v){return limit(v+(R1()-.5)*.24+(1-v)*.2,.7,1.4)})
  }
  function offers(at){
    var R1=dice(me.seed*3+me.day*31+at*7),out=[]
    for(var i=0;i<3;i++){
      var to=(at+1+R1(planets.length-1))%planets.length,d=gap(planets[at],planets[to])
      if(i==2)out.push({kind:1,n:1+R1(2)+F(me.kills/8>3?3:me.kills/8),to:at,pay:0})
      else out.push({kind:0,n:3+R1(4)+me.up[0]*2,to:to,pay:0})
      var q=out[i];q.pay=q.kind?q.n*(130+me.rank*30):R(q.n*d*.085+60);q.left=q.n
    }
    return out
  }
  function jobText(q){return q.kind?duo('Pokonaj piratów: ','Defeat pirates: ')+q.left:duo('Zawieź '+q.n+' skrzyń: ','Deliver '+q.n+' crates: ')+planets[q.to][duo('pl','en')]}
  var tab=0,list=[],here=0
  function dock(i){
    here=i;me.at=i
    news()
    if(me.job&&me.job.to==i&&(me.job.kind==0||me.job.left<=0)){me.cash+=me.job.pay;say(duo('Zlecenie wykonane: +','Job done: +')+me.job.pay);sound('win');me.job=null}
    me.shield=shieldMax();me.rank=rank()
    list=offers(i);view='station';foes=[];shots=[];loot=[];o.live=false;store()
  }
  function leave(){
    var p=planets[here]
    me.x=p.sx+16;me.y=p.sy+4;me.z=p.sz-22
    target=me.job?me.job.to:(here+1)%5
    if(target==here)target=(here+1)%5
    var t=planets[target];me.a=M.atan2(t.sx-me.x,t.sz-me.z);me.p=0
    view='space';thrust=.5;o.live=true;warn=240;me.at=undefined;store()
  }
  function ambush(n){
    for(var i=0;i<n;i++){var d=dir(me.a+(rand(100)-50)/60,(rand(100)-50)/200);foes.push({x:me.x+d[0]*110,y:me.y+d[1]*110,z:me.z+d[2]*110,a:me.a+PI,p:0,hp:24+me.rank*12,max:24+me.rank*12,cool:40+rand(50),turn:rand(2)?1:-1,t:0})}
    say('Uwaga, piraci!');sound('lose')
  }
  function boom(q,s){for(var i=0;i<(economy()?3:7);i++)booms.push({x:q.x,y:q.y,z:q.z,vx:(rand(100)-50)/90,vy:(rand(100)-50)/90,vz:(rand(100)-50)/90,t:20+rand(12),s:s})}
  function hurt(n){
    if(o.net&&out)return
    me.shield-=n
    if(me.shield<0){me.hull+=me.shield;me.shield=0}
    o.shake=7;sound('jump')
    if(me.hull<=0&&o.net){out=240;me.hull=0;boom(me,1.6);o.net.send('down',{},true);sound('lose');return}
    if(me.hull<=0){
      // The ship is towed to the nearest station for part of the money.
      var i=0
      planets.forEach(function(p,n){if(gap(me,p)<gap(me,planets[i]))i=n})
      var lost=F(me.cash*.25);me.cash-=lost;me.hull=60;me.hold=me.hold.map(function(v){return F(v/2)});if(me.job&&!me.job.kind)me.job=null
      dock(i);say(duo('Holownik zabrał Cię do stacji. Strata: ','A tug took you to a station. Loss: ')+lost);sound('lose')
    }
  }
  // ---- Online: two to four pilots against eight waves of pirates. The host moves the pirates, everybody counts own damage. ----
  var out=0,team=null,rest=45,sentWave=0,mates={}
  function place(){me.x=130+o.net.side*16;me.y=230;me.z=90;me.a=0;me.p=0}
  function arena(){
    me=fresh();me.up=[0,1,1,1];me.shield=shieldMax();me.cash=0;place()
    team={wave:0,lives:3+o.net.count,kills:o.net.names.map(function(){return 0})}
    view='space';o.live=true
  }
  function pilots(){
    var all=out?[]:[me]
    o.net.names.forEach(function(s,i){
      var q=i!=o.net.side&&o.net.other(i),z=q&&q.data,w=mates[i]
      if(!z||z.x===undefined||!o.net.here(i)){delete mates[i];return}
      if(!w)w=mates[i]={x:z.x,y:z.y,z:z.z,a:z.a,p:z.p}
      ;['x','y','z'].forEach(function(k){w[k]+=(z[k]-w[k])*.3});w.a+=M.atan2(sin(z.a-w.a),cos(z.a-w.a))*.3;w.p+=(z.p-w.p)*.3;w.h=z.h
      if(z.h>0)all.push(w)
    })
    return all
  }
  function crew(){
    var all=pilots(),host=o.net.host(),seen=null,r1=function(v){return R(v*10)/10},r2=function(v){return R(v*100)/100}
    if(!host)o.net.names.forEach(function(s,i){var q=i!=o.net.side&&o.net.other(i);if(q&&q.data.f)seen=q.data.f})
    foes.forEach(function(q){
      var t=null,best=1e9
      all.forEach(function(v){var l=gap(q,v);if(l<best){best=l;t=v}})
      if(q.hit)q.hit--
      if(host&&t){
        var dx=t.x-q.x,dy=t.y-q.y,dz=t.z-q.z
        if(best<26)q.away=50
        if(q.away)q.away--
        var wa=M.atan2(dx,dz)+(q.away?q.turn*2.1:0),wp=M.atan2(dy,dist(dx,dz))*(q.away?-.5:1)
        q.a+=limit(M.atan2(sin(wa-q.a),cos(wa-q.a)),-.032,.032);q.p+=limit(wp-q.p,-.025,.025)
        var e=dir(q.a,q.p);q.x+=e[0]*.95;q.y+=e[1]*.95;q.z+=e[2]*.95
      }else if(seen)seen.forEach(function(v){if(v[0]!=q.id)return;q.x+=(v[1]-q.x)*.3;q.y+=(v[2]-q.y)*.3;q.z+=(v[3]-q.z)*.3;q.a+=M.atan2(sin(v[4]-q.a),cos(v[4]-q.a))*.3;q.p+=(v[5]-q.p)*.3})
      if(q.cool)q.cool--
      else if(t&&best<95){
        e=dir(q.a,q.p);dx=(t.x-q.x)/best;dy=(t.y-q.y)/best;dz=(t.z-q.z)/best
        if(dx*e[0]+dy*e[1]+dz*e[2]>.95){q.cool=36-me.rank*3;shots.push({x:q.x,y:q.y,z:q.z,a:q.a,p:q.p,d:[dx+(rand(100)-50)/1000,dy+(rand(100)-50)/1000,dz+(rand(100)-50)/1000],t:60})}
      }
    })
    o.net.live({x:r1(me.x),y:r1(me.y),z:r1(me.z),a:r2(me.a),p:r2(me.p),h:out?0:M.max(1,R(me.hull)),f:host?foes.map(function(q){return [q.id,r1(q.x),r1(q.y),r1(q.z),r2(q.a),r2(q.p)]}):undefined})
    if(host&&!foes.length&&team.wave<8&&sentWave!=team.wave+1&&!o.net.over&&!--rest){
      var n=sentWave=team.wave+1,list=[],count=M.min(8,o.net.count+F(n*.7)),mid=all[0]||me
      for(var i=0;i<count;i++){var d=dir(i/count*TA,(rand(100)-50)/120);list.push([n*10+i,r1(mid.x+d[0]*120),r1(mid.y+d[1]*120),r1(mid.z+d[2]*120),30+rand(50)])}
      o.net.send('wave',{n:n,f:list},true)
    }
  }
  function close(won){
    o.net.places(team.kills.map(function(v){return [1,v]}))
    sound(won?'win':'lose');say(won?duo('Wszystkie fale pokonane! Brawo!','All waves beaten! Well done!'):duo('Koniec walki.','The fight is over.'))
  }
  if(o.net)o.netEvent=function(type,d,i){
    if(o.net.over)return
    if(type=='wave'&&d.n==team.wave+1){
      team.wave=d.n;rest=100
      foes=d.f.map(function(q){var hp=20+d.n*7;return {id:q[0],x:q[1],y:q[2],z:q[3],a:M.atan2(me.x-q[1],me.z-q[3]),p:0,hp:hp,max:hp,cool:q[4],turn:q[0]%2?1:-1,t:0}})
      me.rank=F(d.n/3);me.up[2]=me.up[3]=M.min(5,1+F(d.n/2))
      if(!out){me.hull=M.min(100,me.hull+35);me.shield=shieldMax()}
      say(duo('Fala ','Wave ')+d.n+' / 8');sound('jump')
    }
    if(type=='hit')foes.forEach(function(q,k){
      if(q.id!=d.id||q.hp<=0)return
      q.hp-=d.d;q.hit=5
      if(q.hp<=0){boom(q,1.4);team.kills[i]++;sound('point')}
    })
    foes=foes.filter(function(q){return q.hp>0})
    if(type=='hit'&&!foes.length&&team.wave>7)close(true)
    if(type=='down'){team.lives--;say(o.net.names[i]+duo(' traci statek!',' lost a ship!'));if(team.lives<=0)close(false)}
  }
  o.probe=function(){return {team:team,out:out,me:me,view:view,foes:foes,planets:planets,dock:dock,leave:leave,cost:cost,room:room,load:load,ambush:ambush,fire:function(v){fire=v?'t':null},thrust:function(v){thrust=v}}}
  o.trade=function(g,n){
    var p=cost(g,here)
    if(n>0){n=M.min(n,room()-load(),F(me.cash/p));if(n<1)return say(load()>=room()?'Ładownia jest pełna.':'Za mało pieniędzy.');me.cash-=n*p}
    else{n=-M.min(-n,me.hold[g]);if(!n)return;me.cash-=n*R(p*.95);me.trades++}
    me.hold[g]+=n;sound('tap');store()
  }
  o.menu=function(){
    askAgain('Zacząć nową grę? Obecny postęp zniknie.',function(){me=fresh();here=0;foes=[];shots=[];dock(0)})
  }
  o.hint=function(){say(view=='station'?'Kupuj tam, gdzie cena jest zielona, a sprzedawaj tam, gdzie jest czerwona.':'Leć za żółtym znacznikiem. Zwolnij przy stacji, a pojawi się przycisk Dokuj.')}
  o.cancelInput=function(){stick.up(stick.id);fire=null}
  o.step=function(){
    if(view!='space')return
    var d,i,acc=.55+me.up[1]*.14
    if(o.shake)o.shake--
    if(out&&!--out){me.hull=60;me.shield=shieldMax();place()}
    me.a+=stick.x*.034;me.p=limit(me.p-stick.y*.026,-1.2,1.2)
    d=dir(me.a,me.p)
    var v=thrust*2.1*acc
    me.x+=d[0]*v;me.y+=d[1]*v;me.z+=d[2]*v
    if(me.shield<shieldMax()&&tick%12==0)me.shield++
    if(cool)cool--
    if(fire&&!cool&&!out){cool=8-me.up[2];var side=tick%2?1:-1;shots.push({x:me.x+cos(me.a)*1.6*side,y:me.y,z:me.z-sin(me.a)*1.6*side,a:me.a,p:me.p,d:d,mine:1,t:60});
      // Laser shots bend slightly towards a pirate near the sight.
      var aim=null,best=.985;foes.forEach(function(q){var l=gap(q,me),u=((q.x-me.x)*d[0]+(q.y-me.y)*d[1]+(q.z-me.z)*d[2])/l;if(l<150&&u>best){best=u;aim=q}})
      if(aim){var l=gap(aim,me);shots[shots.length-1].d=[(aim.x-me.x)/l,(aim.y-me.y)/l,(aim.z-me.z)/l]}
      playNote(740,.07,.03,'sawtooth')}
    shots=shots.filter(function(q){
      var s=q.mine?6:3.2
      q.x+=q.d[0]*s;q.y+=q.d[1]*s;q.z+=q.d[2]*s
      if(q.mine){
        for(i=0;i<foes.length;i++)if(gap(q,foes[i])<4){if(o.net){foes[i].hit=5;o.net.send('hit',{id:foes[i].id,d:8+me.up[2]*3},true);return false}foes[i].hp-=8+me.up[2]*3;foes[i].hit=5;if(foes[i].hp<=0){boom(foes[i],1.4);loot.push({x:foes[i].x,y:foes[i].y,z:foes[i].z,t:900});foes.splice(i,1);me.kills++;me.cash+=60+me.rank*25;if(me.job&&me.job.kind&&me.job.left>0){me.job.left--;if(!me.job.left)say('Zlecenie gotowe. Wróć na stację po nagrodę.')}sound('point')}return false}
        for(i=0;i<rocks.length;i++)if(gap(q,rocks[i])<rocks[i].s+1){if(--rocks[i].hp<=0){boom(rocks[i],1);if(rand(2))loot.push({x:rocks[i].x,y:rocks[i].y,z:rocks[i].z,t:900,ore:1});rocks.splice(i,1)}return false}
      }else if(gap(q,me)<2.6){hurt(6+me.rank*2);return false}
      return --q.t>0
    })
    if(view!='space')return
    if(o.net)crew();else foes.forEach(function(q){
      var l=gap(q,me),dx=me.x-q.x,dy=me.y-q.y,dz=me.z-q.z
      q.t++
      if(q.hit)q.hit--
      // Come close, then swing away for another pass.
      if(l<26)q.away=50
      if(q.away)q.away--
      var wa=M.atan2(dx,dz)+(q.away?q.turn*2.1:0),wp=M.atan2(dy,dist(dx,dz))*(q.away?-.5:1)
      q.a+=limit(M.atan2(sin(wa-q.a),cos(wa-q.a)),-.032,.032);q.p+=limit(wp-q.p,-.025,.025)
      var e=dir(q.a,q.p);q.x+=e[0]*.95;q.y+=e[1]*.95;q.z+=e[2]*.95
      if(q.cool)q.cool--
      else if(l<95&&(dx*e[0]+dy*e[1]+dz*e[2])/l>.96){q.cool=34-me.rank*3;var miss=.05;shots.push({x:q.x,y:q.y,z:q.z,a:q.a,p:q.p,d:[dx/l+(rand(100)-50)/50*miss,dy/l+(rand(100)-50)/50*miss,dz/l+(rand(100)-50)/50*miss],t:60})}
    })
    loot=loot.filter(function(q){if(gap(q,me)<7){if(load()<room()){me.hold[q.ore?2:rand(6)]++;say('Skrzynia w ładowni.')}else me.cash+=20;sound('point');return false}return --q.t>0})
    booms=booms.filter(function(q){q.x+=q.vx;q.y+=q.vy;q.z+=q.vz;return --q.t>0})
    for(i=0;i<rocks.length;i++)if(gap(rocks[i],me)<rocks[i].s+1.6){hurt(12);if(view!='space')return;me.x-=d[0]*6;me.y-=d[1]*6;me.z-=d[2]*6;break}
    near=null
    planets.forEach(function(p,n){
      var l=gap(p,me)
      if(l<p.r+4){var u=p.r+4;me.x=p.x+(me.x-p.x)/l*u;me.y=p.y+(me.y-p.y)/l*u;me.z=p.z+(me.z-p.z)/l*u}
      if(gap({x:p.sx,y:p.sy,z:p.sz},me)<32)near=n
    })
    if(o.net)near=null
    else if(warn)warn--
    else if(near===null&&!foes.length&&thrust>.2){warn=500+rand(500);if(rand(3)||me.job&&me.job.kind)ambush(1+rand(1+M.min(3,me.rank+(me.job&&me.job.kind?1:0))))}
    var edge=M.sqrt(me.x*me.x+me.y*me.y+me.z*me.z)
    if(edge>1500){me.x*=.995;me.y*=.995;me.z*=.995;if(tick%90==0)say('Dalej nie ma nic. Zawróć do planet.')}
    if(tick%150==0)store()
  }
  o.input=function(t,x,y,a,k){
    if(view!='space')return
    y-=extra()
    if(t==0){
      if(x>=780&&y>=430&&y<=620){thrust=limit((612-y)/170,0,1);o.slide=k;return}
      if(x>=620&&y>600){fire=k;return}
      if(x<560&&y>260)stick.down(k,x,y+extra())
      return
    }
    if(o.slide===k){if(t==1)thrust=limit((612-y)/170,0,1);else o.slide=null;return}
    if(stick.id===k){if(t==1)stick.move(k,x,y+extra());else stick.up(k);return}
    if(t==2&&fire===k)fire=null
  }
  function mark(x,y,z,color,label){
    var f=frame3d(),p=S.spot(x,y,z),px,py,d=M.sqrt((x-me.x)*(x-me.x)+(y-me.y)*(y-me.y)+(z-me.z)*(z-me.z)),inside=p[2]>0&&A(p[0])<.92&&A(p[1])<.86
    if(inside){px=f.x+(p[0]+1)/2*f.w;py=f.y+(p[1]+1)/2*f.h;c.strokeStyle=color;c.lineWidth=2.5;c.strokeRect(px-15,py-15,30,30);txt(label+'  '+R(d),px,py+30,17,color)}
    else{
      var u=p[0],v=p[1]
      if(p[2]<0){u=u||.01;v=v||.01}
      var a=M.atan2(v,u)
      arrow(512+cos(a)*290,f.y+f.h/2-22+sin(a)*(full()?400:240),a,color,18)
    }
  }
  function space(){
    var z=size3d(),d=dir(me.a,me.p),sh=o.shake?(tick%2?.35:-.35):0,lang=duo('pl','en'),f=frame3d(),E=extra(),mid=full()?f.y+f.h/2-56:372
    var eye={x:me.x-d[0]*9+sh,y:me.y-d[1]*9+2.6,z:me.z-d[2]*9,yaw:me.a,pitch:me.p-.08,fov:1.15,near:.5,far:1600,fog:[.015,.02,.05],light:.34,sunlight:.85,sun:[700,260,-500]}
    S.begin(eye,z[0],z[1])
    S.draw(stars,eye.x,eye.y,eye.z)
    planets.forEach(function(p){S.draw(p.mesh,p.x,p.y,p.z,tick*.0006);if(p.ring)S.draw(p.ring,p.x,p.y,p.z,0,.35);S.draw(station,p.sx,p.sy,p.sz,tick*.004)})
    rocks.forEach(function(q){S.draw(rock,q.x,q.y,q.z,q.a+tick*.005,q.a,0,q.s)})
    loot.forEach(function(q){S.draw(crate,q.x,q.y,q.z,tick*.04,tick*.03,0,1.3)})
    foes.forEach(function(q){S.draw(enemy,q.x,q.y,q.z,q.a,q.p,0,1.5,q.hit?[2,1.6,1.6]:null)})
    shots.forEach(function(q){S.draw(q.mine?beam:red2,q.x,q.y,q.z,M.atan2(q.d[0],q.d[2]),M.asin(limit(q.d[1],-1,1)))})
    for(var k in mates)if(mates[k].h>0)S.draw(ship,mates[k].x,mates[k].y,mates[k].z,mates[k].a,mates[k].p,0,1.2,[.75,1.2,.85])
    if(!out)S.draw(ship,me.x,me.y,me.z,me.a+stick.x*.14,me.p-stick.y*.1,stick.x*.45)
    if(thrust>.05&&!out)[-.4,.4].forEach(function(s){S.draw(flame,me.x+cos(me.a)*s-d[0]*1.5,me.y-d[1]*1.5,me.z-sin(me.a)*s-d[2]*1.5,me.a,me.p,0,.6+thrust*1.3+rand(3)*.1)})
    S.alpha(.75);booms.forEach(function(q){S.draw(spark,q.x,q.y,q.z,0,0,0,q.s*q.t/22)});S.alpha(1)
    show3d(S)
    dot(512,mid,3,mint);c.strokeStyle='rgba(85,239,209,.7)';c.lineWidth=2;c.beginPath();c.arc(512,mid,20,0,TA);c.stroke()
    var t=planets[target]
    if(!o.net)mark(t.sx,t.sy,t.sz,gold,t[lang])
    for(k in mates)if(mates[k].h>0)mark(mates[k].x,mates[k].y,mates[k].z,'#7dffb0',o.net.names[k])
    if(o.net){txt(duo('Fala ','Wave ')+team.wave+' / 8',870,102,24,gold,'right');txt(duo('Statki ','Ships ')+team.lives+duo('   Zestrzelenia ','   Kills ')+team.kills[o.net.side],870,132,19,white,'right');if(out)txt(duo('Nowy statek za ','New ship in ')+M.ceil(out/30)+' s',512,mid-70,30,gold)}
    foes.forEach(function(q){mark(q.x,q.y,q.z,red,duo('Pirat','Pirate'))})
    meter(144,92,190,16,me.shield/shieldMax(),'#4aa8ff');meter(144,114,190,16,me.hull/100,me.hull<35?red:mint)
    txt(duo('Tarcza','Shield'),342,101,16,white,'left');txt(duo('Kadłub','Hull'),342,123,16,white,'left')
    if(me.job)txt(jobText(me.job),144,150,18,gold,'left',420)
    if(!o.net)slab(672,88,212,56,t[lang],function(){target=(target+1)%planets.length},null,duo('zmień cel','change target'))
    stick.draw(250,630+E)
    box(818,436+E,48,176,'rgba(10,18,34,.6)',14);box(824,606+E-thrust*164,36,M.max(8,thrust*164),gold,10);txt(duo('Gaz','Gas'),842,420+E,16)
    dot(700,682+E,58,fire?red:'rgba(255,90,80,.55)');txt(duo('Ogień','Fire'),700,683+E,22)
    if(near!==null)slab(382,(E?470:640)+E,216,76,duo('Dokuj','Dock'),function(){dock(near)},mint)
  }
  o.draw=function(){
    o.info=o.net?duo('Fala ','Wave ')+team.wave+' / 8':duo('Kredyty  ','Credits  ')+me.cash+'    '+ranks[rank()][duo(1,2)]
    if(view=='space')return space()
    var p=planets[here],lang=duo('pl','en'),end=boardEnd(),E=extra()
    box(128,78,768,end-76,'#101a30')
    box(128,78,768,86,p.k[1]);dot(190,121,32,p.k[0]);dot(180,112,10,p.k[2])
    txt(p[lang],240,110,32,white,'left');txt(duo('Ładownia ','Hold ')+load()+' / '+room()+duo('   Dzień ','   Day ')+me.day,240,144,18,white,'left')
    ;[duo('Handel','Trade'),duo('Zlecenia','Jobs'),duo('Statek','Ship')].forEach(function(q,i){slab(144+i*184,176,176,52,q,function(){tab=i},tab==i?gold:null)})
    slab(696,176,184,52,duo('Startuj','Take off'),leave,mint)
    if(tab==0){
      txt(duo('Cena','Price'),404,252,17,'#8fa6c2');txt(duo('Masz','Owned'),496,252,17,'#8fa6c2')
      goods.forEach(function(q,g){
        var P=E?M.min(150,(end-330)/6):78,h=P-8,y=268+g*P,v=cost(g,here),r=v/q[1]
        box(144,y,736,h,'#1b2b46',12)
        y+=h/2-35
        txt(q[0],162,y+36,23,white,'left',190);txt(v+'',404,y+36,25,r<.85?mint:r>1.2?red:white);txt(me.hold[g]+'',496,y+36,25)
        ;[['+1',1],['+5',5],['−1',-1],['−5',-5]].forEach(function(w,i){slab(546+i*83,y+35-(h/2-10),76,h-20,w[0],function(){o.trade(g,w[1])},i<2?null:me.hold[g]?'#7a4a2e':'#2a3346')})
      })
      txt(duo('Zielona cena: tanio, kupuj. Czerwona: drogo, sprzedawaj.','Green price: cheap, buy. Red: high, sell.'),512,end-22,E?22:18,'#afc3dc')
    }else if(tab==1){
      txt(me.job?duo('Masz zlecenie: ','Your job: ')+jobText(me.job):duo('Wybierz jedno zlecenie.','Choose one job.'),512,262,22,gold,'center',720)
      list.forEach(function(q,i){
        var y=296+i*(E?M.min(180,(end-440)/list.length):112)
        box(144,y,736,100,'#1b2b46',14)
        txt(jobText(q),164,y+34,23,white,'left',500);txt(duo('Nagroda ','Reward ')+q.pay,164,y+70,20,mint,'left')
        slab(716,y+20,146,58,duo('Przyjmij','Accept'),function(){if(me.job)return say('Najpierw skończ obecne zlecenie.');if(!q.kind&&load()+q.n>room())return say('Ładownia jest pełna.');me.job=q;list.splice(i,1);store()},me.job?null:gold)
      })
      if(me.job)slab(372,end-112,280,58,duo('Porzuć zlecenie','Drop the job'),function(){me.job=null;store()})
    }else{
      parts.forEach(function(q,i){
        var lv=me.up[i],v=q[2]*(lv+1),y=262+i*(E?M.min(170,(end-430)/parts.length):88)
        box(144,y,736,78,'#1b2b46',14);txt(q[0],164,y+40,23,white,'left')
        seq(5,function(n){box(360+n*38,y+28,30,22,n<lv?gold:'#31425f',6)})
        slab(648,y+12,216,54,lv<5?duo('Ulepsz ','Upgrade ')+v:duo('Maksimum','Maximum'),lv<5?function(){if(me.cash<v)return say('Za mało pieniędzy.');me.cash-=v;me.up[i]++;me.shield=shieldMax();sound('point');store()}:null,lv<5&&me.cash>=v?mint:null)
      })
      var fix=(100-me.hull)*3
      txt(duo('Kadłub ','Hull ')+R(me.hull)+'%',164,end-114,23,white,'left')
      if(fix>0)slab(648,end-142,216,54,duo('Napraw ','Repair ')+R(fix),function(){if(me.cash<fix)return say('Za mało pieniędzy.');me.cash-=R(fix);me.hull=100;sound('point');store()},gold)
      txt(duo('Pokonani piraci ','Pirates defeated ')+me.kills+duo('     Transakcje ','     Trades ')+me.trades,512,end-42,20,'#afc3dc')
    }
  }
  if(o.net)arena()
  else if(me.at!==undefined&&me.at!==null){here=me.at;list=offers(here);view='station'}
  else if(me.day)o.live=true
  else dock(0)
}
