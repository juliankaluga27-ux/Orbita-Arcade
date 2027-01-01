// A platform adventure: forty stages in four lands, hidden gems, bosses and a new ability in every land.
games[92]=function(o){
  var T=48,ROWS=14,top=84,n=D*10+L,R1=dice(9200+n*37),lang=english()?1:0,boss=L==9,cols=boss?24:70+L*5+D*8,grid=[],foes=[],items=[],movers=[],shots=[],gems=0,coins=0,hurt=0,cam=0,jump=false,hold=false,dead=0,done=0,x=0,i,j
  var me={x:2*T,y:0,vx:0,vy:0,ground:false,jumps:0,face:1,hearts:3,wall:0,glide:false,safe:2*T},king=null
  var land=[{s:['#7fd3f7','#d9f6ff'],g:'#62c05a',d:'#8d5a35',k:'#2f8a4a'},{s:['#ffcf8a','#fff0cf'],g:'#f0c566',d:'#b9803f',k:'#d9913f'},{s:['#a9cdf0','#eef7ff'],g:'#f4fbff',d:'#7f9fc0',k:'#8fb4d8'},{s:['#3a1f3f','#8a3a3a'],g:'#7a4a5a',d:'#3a2432',k:'#ff7a3c'}][D]
  o.live=true
  function put(x,y,v){if(x>=0&&x<cols&&y>=0&&y<ROWS)grid[y*cols+x]=v}
  function at(x,y){return y<0?0:y>=ROWS?0:x<0||x>=cols?1:grid[y*cols+x]}
  // 0 air, 1 ground, 2 thin ledge, 3 spikes, 4 brick, 5 false wall, 6 spring, 7 lava or water
  grid=seq(cols*ROWS,function(){return 0})
  function column(x,h,v){for(var y=ROWS-h;y<ROWS;y++)put(x,y,v||1)}
  function coin(x,y){items.push({k:'c',x:x*T+24,y:y*T+24})}
  function gem(x,y){items.push({k:'g',x:x*T+24,y:y*T+24})}
  function foe(x,y,k){foes.push({x:x*T+24,y:y*T+24,k:k,vx:-1.5-D*.35,hp:1,t:R1(60),home:x*T+24,base:y*T+24})}
  if(boss){
    for(x=0;x<cols;x++)column(x,2)
    for(j=0;j<ROWS;j++){put(0,j,1);put(cols-1,j,1)}
    ;[4,5,6,17,18,19].forEach(function(x){put(x,8,2)})
    king={x:17*T,y:10*T,vx:0,vy:0,hp:3+D,max:3+D,t:60,hit:0,face:-1}
    gems=3
  }else{
    var h=3,wide=[3,5,6,6][D],kinds=[],secret=0
    for(x=0;x<7;x++)column(x,h)
    while(x<cols-9){
      var kind=R1(8+M.min(3,F(L/2))),len=5+R1(4)
      if(kinds[kinds.length-1]==kind)kind=(kind+1)%9
      kinds.push(kind)
      if(kind==0||kind==8){
        // A gap, wider in later lands.
        var g=2+R1(wide-1);for(i=0;i<g;i++)put(x+i,ROWS-1,7);if(g>3&&R1(2))coin(x+(g>>1),ROWS-h-4);x+=g;h=limit(h+R1(3)-1,2,5);for(i=0;i<4;i++)column(x+i,h);x+=4
      }else if(kind==1){
        for(i=0;i<len;i++){column(x+i,h);if(i%2)coin(x+i,ROWS-h-2)}foe(x+len-2,ROWS-h-1,'walk');x+=len
      }else if(kind==2){
        // Steps up and down.
        var s=R1(2)?1:-1;for(i=0;i<3;i++){h=limit(h+s,2,6);column(x,h);column(x+1,h);if(i==1)coin(x,ROWS-h-2);x+=2}
      }else if(kind==3){
        for(i=0;i<6;i++)column(x+i,h);put(x+2,ROWS-h-1,3);if(L>2||D)put(x+3,ROWS-h-1,3);coin(x+2,ROWS-h-4);x+=6
      }else if(kind==4){
        // Ledges above a pit, each within one jump.
        for(i=0;i<9;i++)put(x+i,ROWS-1,7);put(x+1,ROWS-h-1,2);put(x+2,ROWS-h-1,2);put(x+4,ROWS-h-2,2);put(x+5,ROWS-h-2,2);put(x+7,ROWS-h-1,2);coin(x+4,ROWS-h-4);coin(x+5,ROWS-h-4);x+=9;for(i=0;i<3;i++)column(x+i,h);x+=3
      }else if(kind==5){
        for(i=0;i<len+1;i++)column(x+i,h);for(i=1;i<4;i++)put(x+i,ROWS-h-4,4);coin(x+2,ROWS-h-5);if(L>1||D)foe(x+3,ROWS-h-3,'fly');x+=len+1
      }else if(kind==6){
        // A moving platform over a wide gap.
        for(i=0;i<8;i++)put(x+i,ROWS-1,7);movers.push({x:(x+.2)*T,a:(x+.2)*T,b:(x+5.3)*T,y:(ROWS-h)*T,w:2.4*T,d:1});coin(x+4,ROWS-h-3);x+=8;for(i=0;i<4;i++)column(x+i,h);x+=4
      }else if(kind==7){
        // A spring reaches the high shelf with a gem.
        for(i=0;i<8;i++)column(x+i,h);put(x+1,ROWS-h-1,6);for(i=3;i<7;i++)put(x+i,ROWS-h-5,2);if(items.filter(function(q){return q.k=='g'}).length<2)gem(x+5,ROWS-h-6);else coin(x+5,ROWS-h-6);x+=8
      }else{
        for(i=0;i<len+2;i++)column(x+i,h);foe(x+2,ROWS-h-1,D>1?'spike':'walk');foe(x+len,ROWS-h-1,'hop');x+=len+2
      }
      if(!secret&&x>cols/2){
        // A hidden room inside a hill: the false wall lets you through.
        h=limit(h,2,4);for(i=0;i<9;i++)column(x+i,h);for(i=3;i<8;i++){for(j=1;j<4;j++)put(x+i,ROWS-h-j,i==3||i==7?5:0);put(x+i,ROWS-h-4,1)}
        put(x+2,ROWS-h-1,1);put(x+1,ROWS-h-1,1);put(x+2,ROWS-h-2,1);gem(x+5,ROWS-h-1);put(x+2,ROWS-h-1,1);secret=1
        // Steps in front of the hill keep the way over it easy; the door is at the far side.
        put(x+3,ROWS-h-1,1);put(x+3,ROWS-h-2,1);put(x+3,ROWS-h-3,1);x+=9
      }
    }
    var have=items.filter(function(q){return q.k=='g'}).length
    while(have++<3){var pick=items.filter(function(q){return q.k=='c'&&q.x>12*T&&q.x<(cols-14)*T});if(!pick.length)break;pick[R1(pick.length)].k='g'}
    for(;x<cols;x++)column(x,h)
    items.push({k:'f',x:(cols-4)*T+24,y:(ROWS-h)*T-40})
    // Nothing waits right behind the start.
    foes=foes.filter(function(q){return q.x>9*T})
  }
  me.y=(ROWS-(boss?2:3))*T-22
  var total=boss?0:items.filter(function(q){return q.k=='g'}).length
  function solid(px,py,down,feet){
    var v=at(F(px/T),F(py/T))
    return v==1||v==4||v==2&&down&&feet!==undefined&&feet<=F(py/T)*T+1
  }
  // Online a lost life costs only time.
  o.netFail=function(){me.hearts=3;dead=0;hurt=70;me.x=me.safe;me.vx=me.vy=0;var y=0;while(y<ROWS&&at(F(me.x/T),y)!=1)y++;me.y=y*T-24}
  o.probe=function(){return {me:me,cols:cols,at:at,foes:foes,items:items,king:king,movers:movers,T:T,ROWS:ROWS,grid:grid}}
  function pain(){
    if(hurt||dead)return
    me.hearts--;hurt=50;me.vy=-11;sound('lose')
    if(!me.hearts)end(false)
  }
  function fall(){
    me.hearts--;sound('lose')
    if(!me.hearts)return end(false)
    me.x=me.safe;me.vx=me.vy=0;hurt=50
    var y=0;while(y<ROWS&&at(F(me.x/T),y)!=1)y++
    me.y=y*T-24
  }
  o.cancelInput=function(){hold=false}
  o.input=function(t,X){if(!t&&X>550){jump=true}}
  o.move=null
  o.step=function(){
    var dir=0,i
    hold=false
    heldKeys().forEach(function(X){if(X<550)dir=X<163?-1:1;else hold=true})
    if(o.move){dir=o.move.dir;if(o.move.jump)jump=true;hold=o.move.hold}
    if(hurt)hurt--
    if(o.net){live.mine={p:limit(me.x/(cols*T)*104,0,99)};o.net.live({x:R(me.x),y:R(me.y),f:me.face,p:R(live.mine.p)})}
    me.vx+=(dir*7.6-me.vx)*(me.ground?.35:.2)
    if(D==2&&me.ground&&!dir)me.vx*=1.18
    if(dir)me.face=dir
    if(jump){
      if(me.ground||me.late>0){me.vy=-20.5;me.jumps=0;sound('jump');me.late=0}
      else if(D>2&&me.wall){me.vy=-19;me.vx=-me.wall*9;me.jumps=0;sound('jump')}
      else if(D>0&&me.jumps<1){me.vy=-17.5;me.jumps++;sound('jump');burstSmall(me.x,me.y+22)}
      jump=false
    }
    me.vy=M.min(21,me.vy+1.55)
    me.glide=D>1&&hold&&me.vy>3
    if(me.glide)me.vy=3.4
    // Sideways, then up or down.
    me.wall=0
    var nx=me.x+me.vx,s=me.vx>0?15:-15
    if(solid(nx+s,me.y-16)||solid(nx+s,me.y+16)){me.wall=me.vx>0?1:-1;me.vx=0}else me.x=nx
    if(me.wall&&D>2&&me.vy>4&&dir)me.vy=4
    var feet=me.y+24,ny=me.y+me.vy
    me.ground=false
    if(me.vy>=0){
      if(solid(me.x-11,ny+24,1,feet)||solid(me.x+11,ny+24,1,feet)){me.y=F((ny+24)/T)*T-24;me.vy=0;me.ground=true}
      else me.y=ny
      movers.forEach(function(q){if(me.x>q.x-10&&me.x<q.x+q.w+10&&feet<=q.y+4&&me.y+24>=q.y){me.y=q.y-24;me.vy=0;me.ground=true;me.x+=q.d*2.6}})
    }else if(solid(me.x-11,ny-22)||solid(me.x+11,ny-22)){
      me.vy=1
      ;[-11,11].forEach(function(d){var u=F((me.x+d)/T),v=F((ny-22)/T);if(at(u,v)==4){put(u,v,0);coins++;sound('point')}})
    }else me.y=ny
    if(me.ground){me.late=4;me.jumps=0;var u=F(me.x/T),v=F((me.y+30)/T);if(at(u,v)==1&&at(u-1,v)==1&&at(u+1,v)==1&&at(u,v-1)!=3)me.safe=me.x}else me.late--
    me.x=limit(me.x,16,cols*T-16)
    var here=at(F(me.x/T),F((me.y+14)/T))
    if(here==3){pain();if(mode!='play')return}
    if(here==6&&me.vy>=0){me.vy=-30;me.jumps=0;sound('jump')}
    if(here==7&&me.y>(ROWS-1)*T-10||me.y>ROWS*T+40){fall();if(mode!='play')return}
    movers.forEach(function(q){q.x+=q.d*2.6;if(q.x<q.a||q.x>q.b)q.d=-q.d})
    items=items.filter(function(q){
      if(A(q.x-me.x)>32||A(q.y-me.y)>(q.k=='f'?90:38))return true
      if(q.k=='c'){coins++;sound('tap')}
      if(q.k=='g'){gems++;sound('point');burst(q.x-cam,q.y+top-72+72)}
      if(q.k=='f'){done=1;o.penalty=gems>=total?0:gems?1:2}
      return q.k=='f'
    })
    if(done)return end(true)
    foes.forEach(function(q){
      if(q.dead)return
      q.t++
      if(A(q.x-me.x)>1100)return
      if(q.k=='fly'){q.x=q.home+sin(q.t*.04)*90;q.y=q.base+cos(q.t*.07)*26}
      else{
        if(q.k=='hop'){q.vy=(q.vy||0)+1.4;q.y+=q.vy;if(q.y>=q.base){q.y=q.base;q.vy=q.t%34==0?-16:0}}
        var ahead=q.x+(q.vx>0?20:-20)
        if(solid(ahead,q.base)||at(F(ahead/T),F((q.base+30)/T))!=1||at(F(ahead/T),F(q.base/T))==3)q.vx=-q.vx
        else q.x+=q.vx
      }
      if(A(q.x-me.x)<34&&A(q.y-me.y)<40){
        if(me.vy>2&&me.y<q.y-8&&(q.k!='spike'||D>2)){q.dead=1;me.vy=hold?-19:-13;me.jumps=0;coins+=2;sound('point')}
        else if(!hurt){pain()}
      }
    })
    if(mode!='play')return
    foes=foes.filter(function(q){return !q.dead})
    if(king){
      var k=king
      if(k.hit)k.hit--
      k.t--
      k.vy+=1.3;k.y+=k.vy;k.x+=k.vx
      if(k.y>=10.9*T){if(k.vy>9){o.shake=8;sound('jump');if(D)[-1,1].forEach(function(d){shots.push({x:k.x+d*40,y:11.6*T,vx:d*(5+D*.7),t:90})})}k.y=10.9*T;k.vy=0;k.vx*=.7}
      k.x=limit(k.x,2.4*T,(cols-2.4)*T)
      if(k.t<=0){
        k.face=me.x<k.x?-1:1
        var m=R1(3)
        if(m==0||k.hp<2){k.vy=-22;k.vx=k.face*limit(A(me.x-k.x)/34,3,9);k.t=62-D*5}
        else if(m==1){k.vx=k.face*(13+D*1.5);k.t=46-D*3}
        else{for(i=0;i<1+D;i++)shots.push({x:k.x,y:k.y-30-i*34,vx:k.face*(6+i+D*.6),t:130});k.t=54-D*4}
      }
      if(A(k.x-me.x)<70&&A(k.y-me.y)<74){
        if(me.vy>2&&me.y<k.y-30&&!k.hit){k.hp--;k.hit=36;me.vy=-20;me.jumps=0;k.vx=0;k.t=44;sound('point');burst(k.x-cam,k.y+12);if(k.hp<=0){o.penalty=me.hearts>2?0:me.hearts>1?1:2;return end(true)}}
        else if(!k.hit)pain()
        if(mode!='play')return
      }
    }
    shots=shots.filter(function(q){q.x+=q.vx;if(A(q.x-me.x)<26&&A(q.y-me.y)<30){pain();return false}return --q.t>0&&q.x>T&&q.x<(cols-1)*T})
    if(mode!='play')return
    if(o.shake)o.shake--
    var edge=phonePads()?178:0
    cam+=(limit(me.x-430,-edge,cols*T-1024+edge)-cam)*.16
  }
  var puffs=[],ghosts={}
  function burstSmall(x,y){for(var i=0;i<6;i++)puffs.push([x,y,(i-2.5)*1.4,14])}
  var ability=[duo('Skacz na wrogów. Klejnoty bywają ukryte za ścianą.','Jump on enemies. Some gems hide behind a wall.'),duo('Nowa umiejętność: drugi skok w powietrzu!','New ability: a second jump in the air!'),duo('Nowa umiejętność: trzymaj Skok, żeby szybować!','New ability: hold Jump to glide!'),duo('Nowa umiejętność: odbijaj się od ścian i depcz kolczaste stwory!','New ability: jump off walls and stomp spiky creatures!')][D]
  o.hint=function(){say(boss?duo('Skacz bossowi na głowę. Po trafieniu chwilę jest oszołomiony.','Jump on the boss. After a hit it is dazed for a moment.'):duo('Jeden klejnot jest za fałszywą ścianą pagórka. Wejdź w nią z prawej strony.','One gem is behind the false wall of the hill. Walk into it from the right.'))}
  o.draw=function(){
    var X=R(cam),sh=o.shake?(o.shake%2?4:-4):0,i,j
    o.info='❤ '+me.hearts+duo('    Klejnoty ','    Gems ')+(boss?'–':gems+' / '+total)+duo('    Monety ','    Coins ')+coins
    box(0,72,1024,696,grad(72,696,land.s[0],land.s[1]))
    dot(840-X*.03,170,46,D==3?'#ff9a5a':'#fff3b0')
    for(i=0;i<9;i++){var hx=(i*260-X*.25)%2340;if(hx<-300)hx+=2340;c.fillStyle=land.k;c.globalAlpha=.35;c.beginPath();c.moveTo(hx-200,768);c.quadraticCurveTo(hx,300+i%3*90,hx+220,768);c.fill();c.globalAlpha=1}
    c.save();c.translate(-X+sh,top)
    for(j=0;j<ROWS;j++)for(i=M.max(0,F(X/T));i<=F((X+1024)/T);i++){
      var v=at(i,j),x=i*T,y=j*T
      if(!v||i>=cols)continue
      if(v==1||v==5){
        if(v==5){c.globalAlpha=A(i*T-me.x)<110&&A(y-me.y)<150?.35:.93}
        box(x,y,T+1,T+1,land.d);if(at(i,j-1)!=1&&at(i,j-1)!=5){box(x,y,T+1,14,land.g);dot(x+12,y+14,6,land.g);dot(x+34,y+14,7,land.g)}else if((i*7+j*5)%4==0)dot(x+20,y+24,5,'rgba(0,0,0,.14)')
        c.globalAlpha=1
      }
      if(v==2)box(x,y,T+1,15,'#a8703a',5,'#6b4322')
      if(v==3)for(var s=0;s<3;s++){c.fillStyle='#e4e9f2';c.beginPath();c.moveTo(x+s*16,y+T);c.lineTo(x+s*16+8,y+18);c.lineTo(x+s*16+16,y+T);c.fill()}
      if(v==4){box(x+1,y+1,T-2,T-2,'#d98a4a',6,'#8a5226');line(x+4,y+24,x+44,y+24,'#8a5226',2)}
      if(v==6){box(x+8,y+30,32,18,'#7a4a8a',5);box(x+4,y+20,40,12,red,6)}
      if(v==7)box(x,y+10+sin(tick*.1+i)*4,T+1,T,D==3?'#ff6a2c':'#3f9ae0')
    }
    movers.forEach(function(q){box(q.x,q.y,q.w,18,'#c98a4a',8,'#6b4322')})
    items.forEach(function(q){
      var y=q.y+sin(tick*.12+q.x)*4
      if(q.k=='c'){dot(q.x,y,12,'#d99a1e');dot(q.x,y,8,gold)}
      if(q.k=='g'){c.fillStyle='#3fe0c0';c.beginPath();c.moveTo(q.x,y-18);c.lineTo(q.x+15,y-3);c.lineTo(q.x,y+18);c.lineTo(q.x-15,y-3);c.fill();dot(q.x-4,y-6,3,white)}
      if(q.k=='f'){line(q.x-10,q.y+40,q.x-10,q.y-60,white,7);c.fillStyle=red;c.beginPath();c.moveTo(q.x-8,q.y-60);c.lineTo(q.x+46,q.y-42+sin(tick*.15)*4);c.lineTo(q.x-8,q.y-22);c.fill()}
    })
    foes.forEach(function(q){
      var k=q.k=='fly'?'#9a5ae0':q.k=='hop'?'#3fae6a':q.k=='spike'?'#c0392b':'#b0643a'
      if(q.k=='fly'){var w=sin(q.t*.5)*14;line(q.x,q.y,q.x-30,q.y-10+w,k,9);line(q.x,q.y,q.x+30,q.y-10+w,k,9)}
      dot(q.x,q.y+2,21,k)
      if(q.k=='spike')for(var i=0;i<5;i++)arrow(q.x-20+i*10,q.y-19+A(i-2)*4,-PI/2,'#ffe0d8',8)
      dot(q.x-7,q.y-3,6,white);dot(q.x+7,q.y-3,6,white);dot(q.x-7+(q.vx>0?2:-2),q.y-2,3,navy);dot(q.x+7+(q.vx>0?2:-2),q.y-2,3,navy)
    })
    if(king){
      var k=king,kc=k.hit%6>2?'#ffffff':['#5a8a3c','#c9853a','#7ab0dc','#a8342c'][D]
      box(k.x-54,k.y-50,108,100,kc,34);dot(k.x-20,k.y-14,14,white);dot(k.x+20,k.y-14,14,white);dot(k.x-20+k.face*5,k.y-12,7,navy);dot(k.x+20+k.face*5,k.y-12,7,navy);box(k.x-22,k.y+14,44,10,navy,5)
      c.fillStyle=gold;c.beginPath();[[-34,-46],[-34,-78],[-16,-60],[0,-84],[16,-60],[34,-78],[34,-46]].forEach(function(p){c.lineTo(k.x+p[0],k.y+p[1])});c.fill()
    }
    shots.forEach(function(q){dot(q.x,q.y,15,D==2?'#bfe8ff':'#ff8a3c');dot(q.x,q.y,8,white)})
    puffs=puffs.filter(function(q){q[0]+=q[2];dot(q[0],q[1],q[3]/2,'rgba(255,255,255,.7)');return --q[3]>0})
    if(o.net)o.net.names.forEach(function(s,i){
      var q=i!=o.net.side&&o.net.other(i),z=q&&q.data
      if(!z||z.x===undefined)return
      var w=ghosts[i]=ghosts[i]||{x:z.x,y:z.y}
      w.x+=(z.x-w.x)*.35;w.y+=(z.y-w.y)*.35
      c.save();c.globalAlpha=.55;c.translate(w.x,w.y);c.scale(z.f,1);line(-6,12,-7,23,'#3a4a5a',7);line(6,12,7,23,'#3a4a5a',7);box(-14,-6,28,22,['#2f7ad0','#d0583a','#2f9255','#8a4ab0'][i%4],8);dot(0,-12,15,'#f6c49a');dot(6,-15,2.8,navy);dot(13,-8,2.4,navy);c.restore()
      txt(s,w.x,w.y-44,17,white)
    })
    if(!(hurt%6>2)){
      c.save();c.translate(me.x,me.y);c.scale(me.face,1)
      if(me.glide){c.fillStyle='#ffd24a';c.beginPath();c.arc(0,-34,34,PI,TA);c.fill();line(-30,-34,-8,-8,white,2);line(30,-34,8,-8,white,2)}
      var run=me.ground&&A(me.vx)>1?sin(tick*.9)*8:0
      line(-6,12,-7+run,23,'#6b3d1e',7);line(6,12,7-run,23,'#6b3d1e',7)
      box(-14,-6,28,22,'#2f7ad0',8);dot(0,-12,15,'#f6a45a');arrow(-8,-28,-PI/2,'#e07f34',8);arrow(9,-28,-PI/2,'#e07f34',8);dot(7,-8,7,'#fff3e2');dot(6,-15,2.8,navy);dot(13,-8,2.4,navy);line(-14,8,-27,0+run*.4,'#f28a3c',9)
      c.restore()
    }
    c.restore()
    if(king){txt(duo('Władca krainy','Lord of the land'),512,104,20);meter(312,118,400,18,king.hp/king.max,red)}
    if(tick<150)txt(ability,512,king?160:128,24,D==3?white:navy,'center',phonePads()?640:960)
    paintPads(touchPanel[92])
  }
}
