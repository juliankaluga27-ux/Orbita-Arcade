// 3D rally: six tracks, four cars, upgrades, rivals, turbo and time trials.
games[87]=function(o){
  liveSaves()
  var S=open3d(),me=bigLoad(87)||{coins:0,car:0,own:[1,0,0,0],up:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],best:{},place:{}},view='garage',track=0,trial=false,race=null,held={},turboHeld=false
  if(!S){o.draw=function(){txt('Ta przeglądarka nie ma grafiki 3D, więc gry się nie uruchomią.',512,380,24,white,'center',740)};return}
  S.clean()
  var cars=[
    {pl:'Żuczek',en:'Beetle',k:'#ff5a52',v:1,g:1,cost:0},{pl:'Błysk',en:'Flash',k:'#3aa0ff',v:1.07,g:1.02,cost:900},
    {pl:'Wicher',en:'Gale',k:'#ffc53a',v:1.13,g:1.08,cost:2400},{pl:'Kometa',en:'Comet',k:'#a45cff',v:1.2,g:1.14,cost:5200},
    {pl:'Huragan',en:'Hurricane',k:'#22c7a9',v:1.26,g:1.17,cost:9000},{pl:'Supernowa',en:'Supernova',k:'#ff8ad8',v:1.33,g:1.22,cost:15000}]
  cars.forEach(function(q,i){if(!me.up[i])me.up[i]=[0,0,0]})
  var tracks=[
    {pl:'Zielona Dolina',en:'Green Valley',seed:3,n:9,r:120,hill:3,sky:'#9fd4f5',land:'#62a84f',tree:'#2f7a3c',light:.6,sun:.6},
    {pl:'Złote Wydmy',en:'Golden Dunes',seed:11,n:10,r:135,hill:6,sky:'#f5d9a0',land:'#d9a956',tree:'#6f9a4a',light:.62,sun:.62},
    {pl:'Nocne Miasto',en:'Night City',seed:5,n:10,r:125,hill:1,sky:'#101632',land:'#28324d',tree:'#3a4668',light:.28,sun:.1,night:1},
    {pl:'Deszczowy Las',en:'Rainy Forest',seed:23,n:12,r:140,hill:5,sky:'#77899a',land:'#3f6b46',tree:'#1f4d33',light:.5,sun:.28,rain:1},
    {pl:'Śnieżna Przełęcz',en:'Snowy Pass',seed:31,n:12,r:145,hill:9,sky:'#cfe0f0',land:'#e6eef7',tree:'#3f6f66',light:.62,sun:.5,ice:1},
    {pl:'Burzowa Noc',en:'Stormy Night',seed:47,n:13,r:155,hill:7,sky:'#0c1120',land:'#1f2f33',tree:'#183a30',light:.24,sun:.08,night:1,rain:1},
    {pl:'Czerwony Kanion',en:'Red Canyon',seed:59,n:14,r:160,hill:11,sky:'#f2b38a',land:'#b9603c',tree:'#8a5a34',light:.6,sun:.64},
    {pl:'Zorza Polarna',en:'Northern Lights',seed:71,n:15,r:170,hill:8,sky:'#123a4a',land:'#a9c4d8',tree:'#2f6f78',light:.34,sun:.2,night:1,ice:1}]
  var parts=[['Silnik','Engine'],['Opony','Tyres'],['Turbo','Turbo']]
  function price(p){return 150+me.up[me.car][p]*220+me.car*120}
  function store(){bigSave(87,me)}
  function opened(i){return !i||me.place[i-1]&&me.place[i-1]<=3}
  function carSolid(color){
    return new Solid().box(0,.55,0,1.7,.5,3.6,color).box(0,.98,-.2,1.45,.46,1.9,'#1d2a3d',0,.8).box(0,1.22,-.25,1.1,.05,1.3,color).box(0,.86,-1.72,1.7,.1,.4,color)
      .box(-.55,.6,1.82,.38,.18,.06,'#fff6cf',1).box(.55,.6,1.82,.38,.18,.06,'#fff6cf',1).box(-.55,.62,-1.82,.38,.16,.06,'#ff3a30',.9).box(.55,.62,-1.82,.38,.16,.06,'#ff3a30',.9)
      .box(-.82,.33,1.15,.3,.66,.7,'#14171d').box(.82,.33,1.15,.3,.66,.7,'#14171d').box(-.82,.33,-1.15,.3,.66,.7,'#14171d').box(.82,.33,-1.15,.3,.66,.7,'#14171d')
  }
  var carMesh=cars.map(function(q){return S.mesh(carSolid(q.k))}),rivalMesh=['#38c172','#f28a2e','#e7e7ee','#d84fa0','#2fc4c4'].map(function(k){return S.mesh(carSolid(k))}),shadow=S.mesh(new Solid().box(0,.03,0,2.1,.02,4,[0,0,0])),
    floor=S.mesh(new Solid().box(0,-.1,0,16,.2,16,'#31405c').box(0,.02,0,7,.03,7,'#415377')),flame=S.mesh(new Solid().cone(0,0,0,.28,1.4,'#ffb03a',7)),worlds={}
  function build(n){
    if(worlds[n])return worlds[n]
    var t=tracks[n],R1=dice(t.seed),ctrl=seq(t.n,function(i){var a=i/t.n*TA,r=t.r*(.62+R1()*.62);return [cos(a)*r,R1()*t.hill,sin(a)*r]}),pts=[],count=t.n*30
    for(var i=0;i<count;i++){
      var q=i/30,a=F(q),u=q-a,p=[a+t.n-1,a,a+1,a+2].map(function(v){return ctrl[v%t.n]})
      pts.push([0,1,2].map(function(d){return .5*(2*p[1][d]+(p[2][d]-p[0][d])*u+(2*p[0][d]-5*p[1][d]+4*p[2][d]-p[3][d])*u*u+(3*p[1][d]-p[0][d]-3*p[2][d]+p[3][d])*u*u*u)}))
    }
    // Equal steps along the line keep speeds honest.
    var total=0,even=[],step
    pts.forEach(function(p,i){var w=pts[(i+1)%count];p.l=total;total+=dist(w[0]-p[0],w[2]-p[2])})
    count=F(total/2.2);step=total/count
    for(i=0;i<count;i++){
      var want=i*step,j=0
      while(j<pts.length-1&&pts[j+1].l<=want)j++
      var z=pts[(j+1)%pts.length],end=j==pts.length-1?total:z.l,f=(want-pts[j].l)/((end-pts[j].l)||1)
      even.push({x:pts[j][0]+(z[0]-pts[j][0])*f,y:pts[j][1]+(z[1]-pts[j][1])*f,z:pts[j][2]+(z[2]-pts[j][2])*f})
    }
    even.forEach(function(p,i){var w=even[(i+1)%count],v=even[(i+count-1)%count];p.a=M.atan2(w.x-v.x,w.z-v.z)})
    even.forEach(function(p,i){var w=even[(i+4)%count],v=even[(i+count-4)%count],d=w.a-v.a;p.c=M.atan2(sin(d),cos(d))/(8*step)})
    var road=new Solid(),things=new Solid(),half=5.2,grey=t.night?'#3a4054':t.ice?'#9fb0c4':'#5b6070'
    function side(p,w,y){return [p.x+cos(p.a)*w,p.y+(y||0),p.z-sin(p.a)*w]}
    even.forEach(function(p,i){
      var q=even[(i+1)%count],kerb=i%4<2?'#e8564e':'#f4f4f4'
      road.quad(side(p,-half,.05),side(p,half,.05),side(q,half,.05),side(q,-half,.05),grey)
      if(A(p.c)>.012){road.quad(side(p,-half-.8,.07),side(p,-half,.07),side(q,-half,.07),side(q,-half-.8,.07),kerb);road.quad(side(p,half,.07),side(p,half+.8,.07),side(q,half+.8,.07),side(q,half,.07),kerb)}
      if(i%6<3)road.quad(side(p,-.12,.09),side(p,.12,.09),side(q,.12,.09),side(q,-.12,.09),'#f2e9c8',t.night?.5:0)
      // The land falls away from the road.
      var k=rgb(t.land),v=.9+(i*7%5)*.035,lk=k.map(function(c){return c*v})
      ;[-1,1].forEach(function(s){road.quad(side(p,s*half),side(p,s*26,-1.2),side(q,s*26,-1.2),side(q,s*half),lk)})
    })
    // One wide plane far below joins everything.
    road.quad([-420,-3.2,-420],[420,-3.2,-420],[420,-3.2,420],[-420,-3.2,420],rgb(t.land).map(function(c){return c*.82}))
    function clear(x,z,d){return even.every(function(p){return dist(p.x-x,p.z-z)>d})}
    for(i=0;i<230;i++){
      var at=even[R1(count)],off=(R1(2)?1:-1)*(8.5+R1()*34),x=at.x+cos(at.a)*off,zz=at.z-sin(at.a)*off,y=at.y-1.2*M.min(1,(A(off)-5)/21)
      if(!clear(x,zz,7.6))continue
      if(n==2){
        var hgt=5+R1()*17,w=3+R1()*3
        if(!clear(x,zz,9+w))continue
        things.box(x,y+hgt/2-1.5,zz,w,hgt+3,w,['#333f5e','#2c3553','#3d4a6b'][i%3])
        for(j=0;j<hgt/2.2-1;j++)for(var e=0;e<4;e++)if(R1(3))things.box(x+(e<2?(e?1:-1)*w*.5:0),y+1.6+j*2.2,zz+(e>1?(e>2?1:-1)*w*.5:0),e<2?.06:w*.5,.7,e<2?w*.5:.06,R1(5)?'#ffdf8a':'#8ad8ff',1)
      }else if(n==1){
        if(i%3)things.box(x,y+1.2,zz,.6,2.8,.6,t.tree).box(x+.6,y+1.5,zz,.7,.35,.35,t.tree).box(x+.9,y+1.9,zz,.3,1,.35,t.tree)
        else things.cone(x,y-.5,zz,2+R1()*2.5,1.6+R1()*2.5,'#b07f45',6,.9)
      }else{
        var s=.8+R1()*.9
        things.box(x,y+.6*s,zz,.45*s,1.7*s,.45*s,'#6b4a2e').cone(x,y+1.2*s,zz,1.9*s,2.6*s,t.tree,7).cone(x,y+2.7*s,zz,1.4*s,2.3*s,t.ice?'#eef5fb':t.tree,7)
      }
    }
    // Arrow boards before sharp bends, lamps at night, and the start gate.
    for(i=0;i<count;i+=14){
      var bend=even[(i+5)%count]
      if(A(bend.c)>.022){var outer=side(even[i],bend.c>0?-half-2.2:half+2.2);things.box(outer[0],outer[1]+1.1,outer[2],1.9,1,1.9,'#e8453c',t.night?.6:0).box(outer[0],outer[1]+1.1,outer[2],1.95,.3,1.95,'#ffffff',t.night?.6:0)}
      else if(t.night){var lamp=side(even[i],i%28?half+1.4:-half-1.4);things.box(lamp[0],lamp[1]+2.4,lamp[2],.18,5,.18,'#59647f').box(lamp[0],lamp[1]+4.9,lamp[2],.8,.25,.8,'#ffe9a8',1)}
    }
    var gate=even[0]
    ;[-1,1].forEach(function(s){var q=side(gate,s*6.3);things.box(q[0],q[1]+2.6,q[2],.5,5.4,.5,'#f4f4f4')})
    for(i=0;i<12;i++){var g0=side(gate,-5.8+i*1.05,5);things.box(g0[0],g0[1],g0[2],1.06,.9,1.06,i%2?'#1b2030':'#ffffff',t.night?.5:0)}
    for(i=0;i<20;i++){var g1=side(gate,-4.9+i%10*1.05,.1),g2=F(i/10)*1.05;road.box(g1[0]+sin(gate.a)*g2,g1[1],g1[2]+cos(gate.a)*g2,1,.03,1,(i+F(i/10))%2?'#ffffff':'#20242e')}
    return worlds[n]={p:even,n:count,step:step,half:half,road:S.mesh(road),things:S.mesh(things),t:t}
  }
  function startRace(){
    var w=build(track),p=w.p[0],grid=trial?0:5
    race={w:w,x:p.x+cos(p.a)*2,z:p.z-sin(p.a)*2,y:p.y,a:p.a,i:0,v:0,slip:0,lap:0,laps:trial?2:3,go:100,time:0,turbo:40,shake:0,from:0,done:0,lapTime:0,best:null,steer:0,cam:p.a}
    // Start a few metres before the line.
    race.i=w.n-6;var back=w.p[race.i];race.x=back.x+cos(back.a)*2;race.z=back.z-sin(back.a)*2;race.a=race.cam=back.a;race.y=back.y
    if(o.net)race.others=seq(o.net.count,function(i){return i}).filter(function(i){return i!=o.net.side}).map(function(i,n){return {net:i,s:-4-n*3.2,off:n%2?2.4:-2.4,v:0,m:n%5,done:0}})
    else race.others=seq(grid,function(n){return {s:-4-n*3.2+2,off:n%2?2.4:-2.4,want:n%2?2.4:-2.4,v:0,skill:.865+M.min(track,6)*.022+n*.022,lap:0,m:n,done:0}})
    view='race'
    o.live=true
  }
  if(o.net){track=o.net.options.level||0;trial=false;startRace();race.go=70}
  function speedMax(){return (.92+me.up[me.car][0]*.035)*cars[me.car].v}
  function grip(){return (1+me.up[me.car][1]*.07)*cars[me.car].g*(race.w.t.ice?.74:race.w.t.rain?.84:1)}
  function total(){return (race.lap-1)*race.w.n+race.i}
  function order(){var mine=race.done?1e9-race.time:total();return 1+race.others.filter(function(q){return (q.done?1e9-q.done:q.s)>mine}).length}
  function finish(){
    if(o.net){if(!race.done){race.done=1;o.net.finish(race.time);sound('win')}return}
    var place=order(),t=race.time/30,k=track+'',gain
    race.done=1
    if(trial){
      gain=race.best&&(!me.best[k]||race.best<me.best[k])?160+track*40:50
      if(race.best&&(!me.best[k]||race.best<me.best[k])){me.best[k]=race.best;race.record=1}
    }else{
      gain=F([500,330,220,130,90,70][place-1]*(1+track*.35))
      me.place[k]=M.min(me.place[k]||9,place)
    }
    me.coins+=gain
    race.gain=gain;race.place=place
    store()
    sound(place<4||trial?'win':'lose')
    view='result'
    o.live=false
    dirty=true
  }
  o.probe=function(){return {me:me,race:race,view:view,total:race&&total(),build:build}}
  o.open=function(t,isTrial){track=t;trial=!!isTrial;startRace()}
  o.steer=function(v){held=v?{t:v>0?900:100}:{}}
  o.boost=function(on){turboHeld=on}
  o.menu=function(){store();view='garage';race=null;o.live=false;held={};turboHeld=false;dirty=true}
  o.hint=function(){say(view=='race'?'Przed ostrym zakrętem puść turbo. Po trawie auto jedzie dużo wolniej.':'Opony dają przyczepność na zakrętach, a silnik większą prędkość.')}
  o.cancelInput=function(){held={};turboHeld=false}
  o.step=function(){
    if(view!='race'||!race)return
    var w=race.w,i
    if(race.go>0){race.go--;if(race.go%30==10)sound(race.go==10?'win':'tap');if(race.go>10)return}
    race.time++;race.lapTime++
    var left=0,right=0
    Object.keys(held).forEach(function(q){if(held[q]<512)left=1;else right=1})
    race.steer+=(right-left-race.steer)*.28
    var p=w.p[race.i],best=1e9,near=race.i
    for(i=-4;i<12;i++){var j=(race.i+i+w.n)%w.n,d=dist(w.p[j].x-race.x,w.p[j].z-race.z);if(d<best){best=d;near=j}}
    if(near<race.i-w.n/2){race.lap++;if(race.lap>1){if(!race.best||race.lapTime<race.best)race.best=race.lapTime}race.lapTime=0;if(race.lap>race.laps)return finish();if(race.lap>1)sound('point')}
    else if(near>race.i+w.n/2)race.lap--
    race.i=near
    p=w.p[near]
    var off=(race.x-p.x)*cos(p.a)-(race.z-p.z)*sin(p.a),grass=A(off)>w.half+.9,turbo=turboHeld&&race.turbo>0&&!grass
    if(turbo)race.turbo-=1.1-me.up[me.car][2]*.13;else race.turbo=M.min(100,race.turbo+.16+me.up[me.car][2]*.05)
    race.boosting=turbo
    var top=speedMax()*(turbo?1.3+me.up[me.car][2]*.02:1)*(grass?.45:1)*(left&&right?.3:1)
    race.v+=(top-race.v)*(race.v>top?.06:turbo?.03:.016)
    var turn=race.steer*.036*grip()*M.min(1,race.v*2.2)
    race.a+=turn
    // The car slides outwards when it turns faster than the tyres allow.
    race.slip+=(-turn*race.v*9/grip()-race.slip)*.14
    race.x+=sin(race.a)*race.v+cos(race.a)*race.slip*.16
    race.z+=cos(race.a)*race.v-sin(race.a)*race.slip*.16
    race.v*=1-A(turn)*.16
    var far=w.half+13
    if(A(off)>far){var push=(A(off)-far)*(off>0?-1:1);race.x+=cos(p.a)*push;race.z-=sin(p.a)*push;race.v*=.97}
    race.y+=(p.y-1.2*limit((A(off)-w.half)/21,0,1)-race.y)*.4
    race.cam+=M.atan2(sin(race.a-race.cam),cos(race.a-race.cam))*.16
    if(M.cos(race.a-p.a)<-.3&&tick%60==0)say('Jedziesz w złą stronę!')
    var mine=total()
    if(o.net){
      live.mine={p:limit(mine/(race.laps*w.n)*100,0,100)}
      o.net.live({x:R(race.x*100)/100,z:R(race.z*100)/100,y:R(race.y*100)/100,a:R(race.a*100)/100,s:R(mine),v:R(race.v*100)/100,p:R(live.mine.p)})
    }
    race.others.forEach(function(q){
      if(q.net!==undefined){
        var seen=o.net.other(q.net),z=seen&&seen.data
        if(!z||z.x===undefined)return
        // Between messages the car keeps its speed.
        if(q.at!=seen.at){q.at=seen.at;q.px=z.x+sin(z.a)*z.v*3;q.pz=z.z+cos(z.a)*z.v*3;if(q.x===undefined){q.x=z.x;q.z=z.z;q.a=z.a}}
        else{q.px+=sin(z.a)*z.v;q.pz+=cos(z.a)*z.v}
        q.x+=(q.px-q.x)*.25;q.z+=(q.pz-q.z)*.25;q.y=z.y;q.a+=M.atan2(sin(z.a-q.a),cos(z.a-q.a))*.25;q.s=z.s
        return
      }
      var here=w.p[((F(q.s)%w.n)+w.n)%w.n],ahead=w.p[((F(q.s)+9)%w.n+w.n)%w.n],limitV=M.min(1.02,.155/M.sqrt(A(ahead.c)+.014))*(w.t.ice?.88:w.t.rain?.94:1)
      // Rivals far ahead ease off a little, those behind push.
      var v=q.skill*limitV*(q.s>mine+70?.93:q.s<mine-70?1.05:1)
      q.v+=(v-q.v)*.03
      q.s+=q.v/w.step
      if(rand(90)==0)q.want=(rand(7)-3)*1.25
      q.off+=(q.want-q.off)*.02
      if(!q.done&&q.s>=race.laps*w.n)q.done=race.time
      var a=((F(q.s)%w.n)+w.n)%w.n,b=w.p[(a+1)%w.n],f=q.s-F(q.s),e=w.p[a]
      q.x=e.x+(b.x-e.x)*f+cos(e.a)*q.off;q.z=e.z+(b.z-e.z)*f-sin(e.a)*q.off;q.y=e.y+(b.y-e.y)*f;q.a=e.a
      var dx=race.x-q.x,dz=race.z-q.z,l=dist(dx,dz)
      if(l<2.5&&l>.01){
        race.x+=dx/l*(2.5-l)*.6;race.z+=dz/l*(2.5-l)*.6
        q.want=limit(q.off-(dx*cos(q.a)-dz*sin(q.a)>0?1.5:-1.5),-4,4)
        if(dx*sin(q.a)+dz*cos(q.a)<0)race.v*=.94;else q.v*=.94
        if(!race.shake)sound('jump')
        race.shake=6
      }
    })
    if(race.shake)race.shake--
  }
  o.input=function(t,x,y,a,k){
    if(view!='race')return
    if(t==0){if(y>640+extra()&&x>400&&x<624){turboHeld=k;held['t'+k]=undefined;delete held['t'+k];return}held[k]=x}
    else if(t==1){if(held[k]!==undefined)held[k]=x}
    else{delete held[k];if(turboHeld===k)turboHeld=false}
  }
  function stamp(t){t/=30;return F(t/60)+':'+(t%60<10?'0':'')+(t%60).toFixed(1).replace('.',english()?'.':',')}
  o.draw=function(){
    var z=size3d(),w,f=frame3d(),E=extra()
    if(view=='race'){
      w=race.w
      var back=race.boosting?8.6:7.2,t=w.t,sh=race.shake?(race.shake%2?.1:-.1):0
      o.info=(trial?duo('Próba czasowa','Time trial'):duo('Miejsce ','Place ')+order()+' / '+(race.others.length+1))+'    '+duo('Okrążenie ','Lap ')+M.max(1,race.lap)+' / '+race.laps
      S.begin({x:race.x-sin(race.cam)*back+sh,y:race.y+3.1,z:race.z-cos(race.cam)*back,yaw:race.cam,pitch:-.19,fov:race.boosting?1.28:1.14,near:.3,far:t.rain?150:t.night?170:260,fog:rgb(t.sky),light:t.light,sunlight:t.sun,lamp:t.night?52:0,cone:t.night?.86:0},z[0],z[1])
      S.draw(w.road,0,0,0);S.draw(w.things,0,0,0)
      race.others.forEach(function(q){if(q.x===undefined){var e=w.p[((F(q.s)%w.n)+w.n)%w.n];q.x=e.x+cos(e.a)*q.off;q.z=e.z-sin(e.a)*q.off;q.y=e.y;q.a=e.a}S.draw(rivalMesh[q.m],q.x,q.y+.05,q.z,q.a)})
      S.draw(carMesh[me.car],race.x,race.y+.05,race.z,race.a+race.steer*.1-race.slip*.25,0,race.steer*.05)
      if(race.boosting)[-.45,.45].forEach(function(s){S.draw(flame,race.x-sin(race.a)*1.9+cos(race.a)*s,race.y+.5,race.z-cos(race.a)*1.9-sin(race.a)*s,race.a,PI*.5,0,.7+rand(4)*.12)})
      S.alpha(.3);S.draw(shadow,race.x,race.y+.06,race.z,race.a);race.others.forEach(function(q){S.draw(shadow,q.x,q.y+.06,q.z,q.a)});S.alpha(1)
      show3d(S)
      if(t.rain)seq(46,function(i){var x=f.x+(i*173+tick*7)%f.w,y=f.y+(i*97+tick*31)%f.h;line(x,y,x-5,y+24,'rgba(200,220,245,.35)',2)})
      // Small map of the track.
      var s=128/(t.r*2.5),mx=820,my=170
      c.strokeStyle='rgba(8,14,26,.75)';c.lineWidth=9;c.beginPath();w.p.forEach(function(q,i){if(i%5==0)c.lineTo(mx+q.x*s,my-q.z*s)});c.closePath();c.stroke();c.strokeStyle='#dfe8f5';c.lineWidth=4;c.stroke()
      race.others.forEach(function(q){dot(mx+q.x*s,my-q.z*s,4,'#ffb347')});dot(mx+race.x*s,my-race.z*s,6,mint)
      txt(stamp(race.time),150,110,28,white,'left')
      if(race.best)txt(duo('Najlepsze ','Best ')+stamp(race.best),150,142,19,gold,'left')
      txt(F(race.v*190)+' km/h',150,742+E,30,white,'left')
      slab(412,660+E,200,86,'TURBO',null,race.turbo>12?gold:'#3b465c')
      meter(424,730+E,176,9,race.turbo/100,red)
      if(o.net)race.others.forEach(function(q){if(q.x===undefined)return;var p=S.spot(q.x,q.y+2.3,q.z);if(p[2]>1&&p[2]<90)txt(o.net.names[q.net],f.x+(p[0]+1)/2*f.w,f.y+(p[1]+1)/2*f.h,limit(190/p[2],13,24))})
      if(race.go>10)txt(race.go>100?'3':''+M.ceil((race.go-10)/30),512,330+E/3,130,gold)
      else if(race.go>0||race.time<25)txt('START!',512,330+E/3,96,mint)
      if(race.time<150){arrow(200,560+E,PI,'rgba(255,255,255,.6)',34);arrow(824,560+E,0,'rgba(255,255,255,.6)',34)}
      return
    }
    o.info=duo('Monety  ','Coins  ')+me.coins
    S.begin({x:0,y:2.7,z:-7.6,yaw:0,pitch:-.45,fov:.95,far:40,fog:rgb('#16233b'),light:.55,sunlight:.75},z[0],z[1])
    S.draw(floor,0,0,0);S.draw(carMesh[me.car],0,.05,0,2.5,0,0,1,me.own[me.car]?null:[.35,.35,.4])
    show3d(S)
    if(view=='result')return middle(150,590,outcome)
    garage(E)
  }
  function outcome(){
      box(218,150,588,440,fade,26,'#8894bb')
      txt(trial?race.record?duo('Nowy rekord toru!','New track record!'):duo('Koniec próby','Trial finished'):duo('Miejsce ','Place ')+race.place,512,212,46,race.place<4||trial?gold:white)
      txt(tracks[track][duo('pl','en')],512,268,26)
      txt(duo('Czas  ','Time  ')+stamp(race.time)+(race.best?duo('     Okrążenie  ','     Lap  ')+stamp(race.best):''),512,318,25)
      txt(duo('Nagroda  ','Prize  ')+'+'+race.gain,512,366,28,mint)
      if(!trial&&race.place<4&&track<tracks.length-1)txt(duo('Następny tor jest otwarty.','The next track is open.'),512,408,22)
      slab(258,450,238,70,duo('Jeszcze raz','Again'),startRace,gold)
      slab(528,450,238,70,duo('Garaż','Garage'),o.menu)
  }
  function garage(E){
    var q=cars[me.car],lang=duo('pl','en')
    txt(q[lang],512,118,38,gold)
    slab(E?140:200,300+E*.45,66,90,'‹',function(){me.car=(me.car+cars.length-1)%cars.length;store()})
    slab(E?818:758,300+E*.45,66,90,'›',function(){me.car=(me.car+1)%cars.length;store()})
    // The controls sit at the bottom; taller rows use the room of a phone.
    var k=E?M.min(1.35,1+E/900):1,top=E?boardEnd()-346*k:404
    function Y(y){return E?top+(y-404)*k:y}
    if(!me.own[me.car])slab(372,Y(412),280,64,duo('Kup za ','Buy for ')+q.cost,function(){if(me.coins<q.cost)return say('Za mało monet. Wygrywaj wyścigi.');me.coins-=q.cost;me.own[me.car]=1;sound('win');store()},me.coins>=q.cost?gold:null)
    else parts.forEach(function(p,i){
      var lv=me.up[me.car][i],cost=price(i)
      slab(E?144+i*250:208+i*206,Y(404),E?236:196,74*k,p[duo(0,1)]+' '+lv+'/5',lv<5?function(){if(me.coins<cost)return say('Za mało monet. Wygrywaj wyścigi.');me.coins-=cost;me.up[me.car][i]++;sound('point');store()}:null,lv<5&&me.coins>=cost?mint:null,lv<5?duo('Ulepsz: ','Upgrade: ')+cost:duo('Maksimum','Maximum'))
    })
    tracks.forEach(function(t,i){
      var can=opened(i),x=144+i%4*186,y=Y(500+F(i/4)*78)
      slab(x,y,178,70*k,can?t[lang]:duo('Tor ','Track ')+(i+1),can?function(){track=i}:function(){say('Zajmij miejsce 1–3 na poprzednim torze.')},i==track?gold:can?null:'#2a3346',can?(me.place[i]?duo('Miejsce ','Place ')+me.place[i]:duo('Nowy tor','New track'))+(me.best[i]?'  •  '+stamp(me.best[i]):''):duo('Zamknięty','Locked'))
    })
    slab(144,Y(668),364,74*k,duo('Wyścig','Race'),function(){if(!me.own[me.car])return say('Najpierw kup to auto.');trial=false;startRace()},mint,duo('3 okrążenia, 5 rywali','3 laps, 5 rivals'))
    slab(516,Y(668),364,74*k,duo('Próba czasowa','Time trial'),function(){if(!me.own[me.car])return say('Najpierw kup to auto.');trial=true;startRace()},mint,duo('2 okrążenia na rekord','2 laps for a record'))
  }
}
