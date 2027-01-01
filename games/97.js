// Tank arena: small maps with walls and bonuses, against one to three bots. The first to win three rounds takes the battle.
games[97]=function(o){
  liveSaves()
  var T=48,lang=english()?1:0,all=bigLoad(97)||{wins:0,hits:0,bonus:0,maps:{}},view='new',setup={bots:all.bots||2,level:all.level===undefined?1:all.level,map:all.map||0}
  var W,H,cells,tanks=[],shells=[],gifts=[],marks=[],stick=thumbStick(),firing=null,count=0,rest=0,round=0,winner=null,R1=dice(1),shake=0
  var maps=[[duo('Poligon','Training Ground'),'#6a8a4a','#8a6a4a'],[duo('Cegielnia','Brickyard'),'#8a7a5a','#b0583a'],[duo('Jezioro','Lake'),'#5f9a5a','#7a6a5a'],[duo('Pustynia','Desert'),'#d0a860','#9a7440'],[duo('Lodowisko','Ice Rink'),'#c8dcea','#6f8fb0'],[duo('Forteca','Fortress'),'#5a6272','#8a4a4a']]
  var colors=['#3fb6ff','#ff6a5a','#ffc53a','#b06ae0'],people=[duo('Ty','You'),'Bolt','Iskra','Rdza']
  if(english()){people[2]='Spark';people[3]='Rusty'}
  var kinds={heal:['+','#3fc77a'],shield:['◆','#4aa8ff'],speed:['»','#ffcf50'],triple:['⁂','#ff8a3c']}
  // 0 floor, 1 wall, 2 brick, 3 water, 4 bush
  function at(x,y){return x<0||y<0||x>=W||y>=H?1:cells[y*W+x]}
  function wallAt(px,py,shell){var v=at(F(px/T),F(py/T));return v==1||v==2||v==3&&!shell}
  function makeMap(){
    var guard=0,ok=false,homes,i,x,y
    while(!ok&&guard++<60){
      cells=seq(W*H,function(i){var x=i%W,y=F(i/W);return !x||!y||x==W-1||y==H-1?1:0})
      homes=[[1,1],[W-2,H-2],[W-2,1],[1,H-2]]
      function put(x,y,v){[[x,y],[W-1-x,H-1-y]].forEach(function(q){if(at(q[0],q[1])!=1||q[0]>0&&q[1]>0&&q[0]<W-1&&q[1]<H-1)cells[q[1]*W+q[0]]=v})}
      var n=F(W*H/[17,11,15,20,16,13][setup.map])
      for(i=0;i<n;i++){
        x=1+R1(W-2);y=1+R1(H-2)
        var v=[[2,1,4],[2,2,1],[3,2,4],[1,2,2],[3,1,2],[1,1,2]][setup.map][R1(3)],len=1+R1(3),across=R1(2)
        for(var k=0;k<len;k++){var a=x+(across?k:0),b=y+(across?0:k);if(a>0&&b>0&&a<W-1&&b<H-1)put(a,b,v)}
      }
      homes.forEach(function(q){for(var a=-1;a<2;a++)for(var b=-1;b<2;b++){x=q[0]+a;y=q[1]+b;if(x>0&&y>0&&x<W-1&&y<H-1)cells[y*W+x]=0}})
      // Every corner must be reachable without breaking a wall.
      var d=spread(homes[0][0],homes[0][1],false)
      ok=homes.every(function(q){return d[q[1]*W+q[0]]!==undefined})
    }
    return homes
  }
  function spread(x,y,bricks){
    var d={},list=[y*W+x];d[list[0]]=0
    for(var n=0;n<list.length;n++)[1,-1,W,-W].forEach(function(s){var q=list[n]+s,v=cells[q];if(d[q]===undefined&&(v==0||v==4||bricks&&v==2)){d[q]=d[list[n]]+(v==2?3:1);list.push(q)}})
    return d
  }
  function newRound(){
    round++;R1=dice(o.net?(o.net.seed+round*911)%1000000:1+rand(99999))
    var homes=makeMap()
    shells=[];gifts=[];marks=[];winner=null;rest=0;count=70
    mine=o.net?o.net.side:0;shotId=0;giftId=0
    tanks=seq(setup.bots+1,function(i){var q=homes[i],old=tanks[i];return {i:i,x:(q[0]+.5)*T,y:(q[1]+.5)*T,a:M.atan2(H/2-q[1],W/2-q[0]),v:0,hp:3,load:0,shield:0,speed:0,triple:0,won:old?old.won:0,think:i*5,goal:null,hit:0}})
  }
  function begin(){
    // The map takes the shape of the screen on which the battle starts.
    if(o.net){W=16;H=14;setup.bots=o.net.count-1;setup.map=o.net.options.level||0;people=o.net.names;tanks=[];round=0;view='play';o.live=true;newRound();return}
    W=full()?14:16;H=full()?limit(F((boardEnd()-80-250)/54.8),14,20):14
    all.bots=setup.bots;all.level=setup.level;all.map=setup.map;bigSave(97,all)
    tanks=[];round=0;view='play';o.live=true;newRound()
  }
  function move(t,dx,dy,v){
    var r=17
    function free(x,y){return !wallAt(x-r,y-r)&&!wallAt(x+r,y-r)&&!wallAt(x-r,y+r)&&!wallAt(x+r,y+r)&&tanks.every(function(q){return q===t||q.hp<=0||dist(q.x-x,q.y-y)>36||dist(q.x-x,q.y-y)>dist(q.x-t.x,q.y-t.y)})}
    var nx=t.x+dx*v,ny=t.y+dy*v,went=false
    if(free(nx,t.y)){t.x=nx;went=A(dx)>.1}
    if(free(t.x,ny)){t.y=ny;went=went||A(dy)>.1}
    return went
  }
  function shoot(t){
    if(t.load>0||t.hp<=0)return
    if(o.net)o.net.send('shot',{x:R(t.x),y:R(t.y),a:R(t.a*1000)/1000,t:t.triple?1:0,r:round})
    t.load=t.i&&!o.net?[46,34,24][setup.level]:22
    ;(t.triple?[-.22,0,.22]:[0]).forEach(function(s){var a=t.a+s;shells.push({x:t.x+cos(a)*24,y:t.y+sin(a)*24,vx:cos(a)*8.4,vy:sin(a)*8.4,by:t.i,jumps:1,t:150})})
    if(t.i==mine)sound('tap')
  }
  // Online everybody drives and counts hits on the own tank; the rest arrives as events.
  var mine=0,shotId=0,giftId=0
  o.netEvent=function(type,d,i,own){
    var t=tanks[i]
    if(d.r!==round&&type!='round'||!t)return
    if(type=='shot'&&!own){t.x=d.x;t.y=d.y;t.a=d.a;(d.t?[-.22,0,.22]:[0]).forEach(function(s){var a=d.a+s;shells.push({x:d.x+cos(a)*24,y:d.y+sin(a)*24,vx:cos(a)*8.4,vy:sin(a)*8.4,by:i,jumps:1,t:150})})}
    if(type=='hit'){
      t.hp=d.hp;t.hit=10;spark(t.x,t.y,colors[i],8)
      if(t.hp<=0){spark(t.x,t.y,'#ff9a3c',20);sound('jump')}
    }
    if(type=='brick'){if(cells[d.c]==2){cells[d.c]=0;spark((d.c%W+.5)*T,(F(d.c/W)+.5)*T,maps[setup.map][2],8)}}
    if(type=='gift'&&!gifts.some(function(q){return q.id==d.id}))gifts.push({id:d.id,x:d.x,y:d.y,k:d.k})
    if(type=='take'){
      // The first one whose message reached the server gets it.
      var g0=gifts.filter(function(q){return q.id==d.id})[0]
      if(!g0)return
      gifts=gifts.filter(function(q){return q!==g0})
      if(g0.k=='heal')t.hp=M.min(4,t.hp+1);else t[g0.k]=g0.k=='shield'?240:300
      if(own)sound('point')
    }
    if(type=='round'&&d.r==round&&!rest){
      winner=d.w>=0?tanks[d.w]:null;if(winner)winner.won++
      rest=60;if(d.w==mine)sound('win')
    }
  }
  function online(){
    var me=tanks[mine]
    if(me.hp>0)o.net.live({x:R(me.x),y:R(me.y),a:R(me.a*100)/100,r:round})
    tanks.forEach(function(t){
      if(t.i==mine)return
      var seen=o.net.other(t.i),z=seen&&seen.data
      if(z&&z.r==round){t.x+=(z.x-t.x)*.35;t.y+=(z.y-t.y)*.35;t.a+=M.atan2(sin(z.a-t.a),cos(z.a-t.a))*.4}
    })
    if(rest){
      if(--rest)return
      var top=tanks.filter(function(t){return t.won>=3})[0]
      if(top){o.winner=top.i;if(mode=='play')o.net.places(tanks.map(function(t){return [1+tanks.filter(function(q){return q.won>t.won}).length,t.won]}));say(top.i==mine?both('Wygrywasz!','You win!'):both('Wygrywa ','The winner is ')+people[top.i]);rest=1e9;return}
      newRound()
      return
    }
    if(o.net.host()){
      if(tick%170==0&&gifts.length<3)for(var i=0;i<30;i++){var c0=rand(W*H);if(!cells[c0]&&tanks.every(function(t){return dist(t.x-(c0%W+.5)*T,t.y-(F(c0/W)+.5)*T)>90})){o.net.send('gift',{id:round+'-'+(++giftId),x:(c0%W+.5)*T,y:(F(c0/W)+.5)*T,k:['heal','shield','speed','triple'][rand(4)],r:round},true);break}}
      // A player who has left does not hold up the round.
      var live0=tanks.filter(function(t){return t.hp>0&&(t.i==mine||o.net.here(t.i))})
      if(live0.length<2&&shotId!=round){shotId=round;setTimeout(function(){if(g===o)o.net.send('round',{r:round,w:live0.length?live0[0].i:-1},true)},450)}
    }
  }
  function sees(a,b){var d=dist(a.x-b.x,a.y-b.y),n=F(d/12);for(var i=1;i<n;i++)if(wallAt(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,true))return false;return true}
  function turnTo(t,a,v){var d=M.atan2(sin(a-t.a),cos(a-t.a));t.a+=limit(d,-v,v);return A(d)}
  function bot(t){
    var level=setup.level,foes=tanks.filter(function(q){return q!==t&&q.hp>0}),x=F(t.x/T),y=F(t.y/T)
    if(!foes.length)return
    var near=foes.slice().sort(function(a,b){return dist(a.x-t.x,a.y-t.y)-dist(b.x-t.x,b.y-t.y)})[0],hidden=at(F(near.x/T),F(near.y/T))==4&&dist(near.x-t.x,near.y-t.y)>140
    if(--t.think<=0||!t.goal){
      t.think=[34,22,13][level]+rand(10)
      var gift=gifts.slice().sort(function(a,b){return dist(a.x-t.x,a.y-t.y)-dist(b.x-t.x,b.y-t.y)})[0],to=gift&&(t.hp<3||rand(3))?gift:near
      var d=spread(F(to.x/T),F(to.y/T),true),best=null,bv=d[y*W+x]===undefined?1e9:d[y*W+x]
      ;[1,-1,W,-W].forEach(function(s){var q=y*W+x+s;if(d[q]!==undefined&&d[q]<bv){bv=d[q];best=q}})
      t.goal=best;t.side=rand(2)?1:-1
    }
    // Step away from a shell that flies close by.
    var danger=level&&shells.filter(function(s){var dx=t.x-s.x,dy=t.y-s.y,f=(dx*s.vx+dy*s.vy)/70;return s.by!=t.i&&f>0&&dist(dx,dy)<170&&A(dx*s.vy-dy*s.vx)/8.4<30})[0]
    var clear=!hidden&&sees(t,near),far=dist(near.x-t.x,near.y-t.y)
    if(danger&&(level>1||tick%3)){move(t,-danger.vy/8.4*t.side,danger.vx/8.4*t.side,t.speed?4.2:2.9)}
    else if(clear&&far<330){
      if(far>190){if(move(t,(near.x-t.x)/far,(near.y-t.y)/far,1.8));}
      else move(t,-(near.y-t.y)/far*t.side,(near.x-t.x)/far*t.side,1.5)
    }else if(t.goal!==null){
      var gx=(t.goal%W+.5)*T-t.x,gy=(F(t.goal/W)+.5)*T-t.y,l=dist(gx,gy)||1
      if(l<5)t.think=0
      if(cells[t.goal]==2){if(turnTo(t,M.atan2(gy,gx),.12)<.1)shoot(t)}
      else{turnTo(t,M.atan2(gy,gx),.14);if(!move(t,gx/l,gy/l,t.speed?3.8:2.6))t.think=M.min(t.think,3)}
    }
    if(clear){
      var lead=level==2?far/8.4*.7:0,ax=near.x+(near.mx||0)*lead,ay=near.y+(near.my||0)*lead,miss=[.2,.09,.03][level]
      if(turnTo(t,M.atan2(ay-t.y,ax-t.x),[.06,.09,.14][level])<.08+miss&&rand([16,8,4][level])==0){t.a+=(rand(100)/50-1)*miss;shoot(t)}
    }
  }
  function spark(x,y,k,n){for(var i=0;i<n;i++)marks.push({x:x,y:y,vx:(rand(100)-50)/14,vy:(rand(100)-50)/14,t:16,k:k})}
  o.probe=function(){return {view:view,tanks:tanks,shells:shells,setup:setup,begin:begin,all:all,cells:cells,W:W,H:H,spread:spread,round:round,shoot:shoot,sees:sees,stick:stick}}
  o.menu=function(){view='new';o.live=false}
  o.hint=function(){say('Pociski odbijają się raz od ściany. Cegły można rozbić, a w krzakach trudniej Cię zobaczyć.')}
  o.cancelInput=function(){stick.id=null;stick.x=stick.y=0;firing=null}
  o.step=function(){
    if(view!='play')return
    marks=marks.filter(function(q){q.x+=q.vx;q.y+=q.vy;return --q.t>0})
    if(shake)shake--
    if(count>0){count--;if(count==40)sound('tap');return}
    var me=tanks[mine]
    if(o.net){online();if(rest)return}
    tanks.forEach(function(t){
      if(t.hp<=0)return
      var x=t.x,y=t.y
      if(t.load>0)t.load--
      ;['shield','speed','triple'].forEach(function(k){if(t[k])t[k]--})
      if(t.hit)t.hit--
      if(t.i!=mine){if(!o.net)bot(t)}
      else{
        var l=dist(stick.x,stick.y)
        if(l>.15){
          turnTo(t,M.atan2(stick.y,stick.x),.22);move(t,stick.x,stick.y,t.speed?4.6:3.2)
        }
        if(firing!==null){
          // A little help with aiming: the nearest visible tank almost in front.
          var aim=tanks.filter(function(q){var d=M.atan2(q.y-t.y,q.x-t.x)-t.a;return q.i!=mine&&q.hp>0&&cos(d)>.93&&sees(t,q)})[0]
          if(aim&&t.load<=0)t.a=M.atan2(aim.y-t.y,aim.x-t.x)
          shoot(t)
        }
      }
      t.mx=t.x-x;t.my=t.y-y
      gifts=gifts.filter(function(q){
        if(dist(q.x-t.x,q.y-t.y)>34)return true
        if(o.net){if(t.i==mine&&!q.asked){q.asked=1;o.net.send('take',{id:q.id,r:round},true)}return true}
        if(q.k=='heal')t.hp=M.min(4,t.hp+1);else t[q.k]=q.k=='shield'?240:300
        if(!t.i){all.bonus++;sound('point')}
        return false
      })
    })
    shells=shells.filter(function(s){
      if(--s.t<0)return false
      var nx=s.x+s.vx,ny=s.y+s.vy,hit=false
      if(wallAt(nx,s.y,true)||wallAt(s.x,ny,true)||wallAt(nx,ny,true)){
        var cx=F(nx/T),cy=F(ny/T),side=wallAt(nx,s.y,true),up=wallAt(s.x,ny,true)
        if(side)cy=F(s.y/T);else if(up)cx=F(s.x/T)
        if(at(cx,cy)==2&&o.net){if(s.by==mine)o.net.send('brick',{c:cy*W+cx,r:round},true);return false}
        if(at(cx,cy)==2){cells[cy*W+cx]=0;spark(nx,ny,maps[setup.map][2],8);return false}
        if(!s.jumps--){spark(s.x,s.y,'#dfe6f2',3);return false}
        if(side||!up)s.vx=-s.vx
        if(up||!side)s.vy=-s.vy
      }else{s.x=nx;s.y=ny}
      tanks.forEach(function(t){
        if(hit||t.hp<=0||dist(t.x-s.x,t.y-s.y)>20||s.by==t.i&&s.t>140)return
        hit=true
        if(t.shield){spark(s.x,s.y,'#4aa8ff',5);return}
        if(o.net){if(t.i==mine){t.hp--;shake=8;o.net.send('hit',{hp:t.hp,by:s.by,r:round});t.hit=10;spark(s.x,s.y,colors[mine],t.hp?8:24);sound('lose')}return}
        t.hp--;t.hit=10;spark(s.x,s.y,colors[t.i],8)
        if(!t.i)shake=8
        if(t.hp<=0){spark(t.x,t.y,'#ff9a3c',20);sound('jump');if(s.by==0&&t.i)all.hits++}
      })
      return !hit
    })
    if(o.net)return
    if(tick%170==0&&gifts.length<3)for(var i=0;i<30;i++){var c0=R1(W*H);if(!cells[c0]&&tanks.every(function(t){return dist(t.x-(c0%W+.5)*T,t.y-(F(c0/W)+.5)*T)>90})){gifts.push({x:(c0%W+.5)*T,y:(F(c0/W)+.5)*T,k:['heal','shield','speed','triple'][R1(4)]});break}}
    var live=tanks.filter(function(t){return t.hp>0})
    // With the player out, the bots finish quickly.
    if(live.length<2||me.hp<=0){
      if(!rest){rest=me.hp<=0&&live.length>1?40:55;if(live.length>1)live.sort(function(a,b){return b.hp-a.hp});winner=live[0]||null;if(winner){winner.won++;if(!winner.i)sound('win')}}
      else if(!--rest){
        var top=tanks.filter(function(t){return t.won>=3})[0]
        bigSave(97,all)
        if(top){
          view='end';o.live=false
          if(!top.i){all.wins++;all.maps[setup.map]=1}
          bigSave(97,all);sound(top.i?'lose':'win');stick.up(stick.id);firing=null
        }else newRound()
      }
    }
  }
  o.input=function(t,x,y,a,k){
    if(view!='play')return
    if(t==0){if(x<512)stick.down(k,x,y);else firing=k;return}
    if(stick.id===k){if(t==1)stick.move(k,x,y);else stick.up(k);return}
    if(t==2&&firing===k)firing=null
  }
  function tank(t){
    c.save();c.translate(t.x,t.y)
    dot(2,5,20,'rgba(0,0,0,.25)')
    c.rotate(t.a)
    box(-20,-19,40,10,'#2a3142',4);box(-20,9,40,10,'#2a3142',4);for(var i=0;i<5;i++){line(-16+i*8,-19,-16+i*8,-9,'#4a5468',2);line(-16+i*8,9,-16+i*8,19,'#4a5468',2)}
    box(-17,-12,34,24,t.hit%4>1?'#ffffff':colors[t.i],6,'rgba(0,0,0,.3)')
    box(4,-4,27,8,'#dfe6f2',3);dot(0,0,10,t.hit%4>1?'#ffffff':colors[t.i]);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;c.beginPath();c.arc(0,0,10,0,TA);c.stroke()
    c.restore()
    if(o.net)txt(people[t.i],t.x,t.y+34,17,white)
    if(t.shield){c.strokeStyle='rgba(74,168,255,.8)';c.lineWidth=3;c.beginPath();c.arc(t.x,t.y,28,0,TA);c.stroke()}
    seq(M.max(0,t.hp),function(i){box(t.x-18+i*13-(t.hp>3?4:0),t.y-36,10,6,t.hp<2?red:'#5fe08a',3)})
  }
  function arena(){
    var look=maps[setup.map],i
    box(0,0,W*T,H*T,look[1])
    for(i=0;i<W*H;i++){
      var x=i%W*T,y=F(i/W)*T,v=cells[i]
      if((i%W+F(i/W))%2)box(x,y,T,T,'rgba(255,255,255,.05)')
      if(v==1){box(x,y,T,T,'#4a5366');box(x+2,y+2,T-4,T-10,'#77839a',4)}
      if(v==2){box(x+1,y+1,T-2,T-2,look[2],4);for(var r=0;r<3;r++){line(x+2,y+15+r*15,x+46,y+15+r*15,'rgba(0,0,0,.25)',2);line(x+(r%2?14:30),y+r*15,x+(r%2?14:30),y+15+r*15,'rgba(0,0,0,.25)',2)}}
      if(v==3){box(x,y,T,T,'#3a86c8');line(x+8,y+18+sin(tick*.08+i)*3,x+26,y+18+sin(tick*.08+i)*3,'rgba(255,255,255,.4)',3)}
    }
    gifts.forEach(function(q){var s=18+sin(tick*.12)*2;dot(q.x,q.y+3,s+3,'rgba(0,0,0,.25)');dot(q.x,q.y,s+2,white);dot(q.x,q.y,s,kinds[q.k][1]);txt(kinds[q.k][0],q.x,q.y+1,26,white)})
    tanks.forEach(function(t){if(t.hp>0)tank(t)})
    shells.forEach(function(s){dot(s.x,s.y,6,navy);dot(s.x,s.y,4,'#ffe28a')})
    for(i=0;i<W*H;i++)if(cells[i]==4){x=i%W*T;y=F(i/W)*T;c.globalAlpha=tanks[mine]&&dist(tanks[mine].x-x-24,tanks[mine].y-y-24)<60?.55:.96;dot(x+14,y+16,15,'#2c6e3a');dot(x+34,y+17,15,'#358046');dot(x+17,y+34,15,'#358046');dot(x+34,y+35,14,'#2c6e3a');c.globalAlpha=1}
    marks.forEach(function(q){dot(q.x,q.y,q.t/3,q.k)})
  }
  function table(){
    box(188,180,648,430,fade,26,'#8894bb')
    var top=tanks.slice().sort(function(a,b){return b.won-a.won})
    txt(top[0].i?people[top[0].i]+duo(' wygrywa bitwę',' wins the battle'):duo('Wygrywasz bitwę!','You win the battle!'),512,232,38,colors[top[0].i],'center',600)
    top.forEach(function(t,i){var y=276+i*52;box(228,y,568,46,'#22314f',12);dot(256,y+23,13,colors[t.i]);txt(people[t.i],282,y+24,23,white,'left');seq(3,function(n){txt(n<t.won?'★':'☆',690+n*36,y+24,26,n<t.won?gold:'#6f88a6')})})
    slab(228,516,276,68,duo('Jeszcze raz','Again'),begin,gold);slab(520,516,276,68,duo('Ustawienia bitwy','Battle options'),o.menu)
  }
  function options(){
    txt(duo('Arena czołgów','Tank Arena'),512,128,40,gold)
    txt(duo('Rywale','Rivals'),512,182,22,mint);[1,2,3].forEach(function(n,i){slab(212+i*204,202,192,62,n+'',function(){setup.bots=n},setup.bots==n?gold:null)})
    txt(duo('Siła botów','Bot strength'),512,294,22,mint);[duo('Łatwa','Easy'),duo('Normalna','Normal'),duo('Trudna','Hard')].forEach(function(s,i){slab(212+i*204,314,192,62,s,function(){setup.level=i},setup.level==i?gold:null)})
    txt(duo('Mapa','Map'),512,406,22,mint);maps.forEach(function(q,i){slab(212+i%3*204,426+F(i/3)*70,192,62,q[0],function(){setup.map=i},setup.map==i?gold:null,all.maps[i]?duo('wygrana','won'):undefined)})
    slab(332,590,360,84,duo('Do boju!','To battle!'),begin,mint,duo('do 3 wygranych rund','first to win 3 rounds'))
    txt(duo('Wygrane bitwy: ','Battles won: ')+all.wins+duo('     Zniszczone czołgi: ','     Tanks destroyed: ')+all.hits,512,706,20,'#afc3dc')
  }
  o.draw=function(){
    var end=boardEnd(),tall=full()
    box(128,78,768,end-74,'#141c2e')
    if(view=='new'){o.info=duo('Wygrane  ','Wins  ')+all.wins;return middle(90,730,options)}
    o.info=duo('Runda ','Round ')+round+'    '+tanks.map(function(t){return t.won}).join(' : ')
    var space=tall?250:0,k=M.min(768/(W*T),(end-80-space)/(H*T)),x=512-W*T*k/2
    zone(x+(shake%2?4:0),80,k,0,0,arena)
    if(count>0)txt(count>40?duo('Runda ','Round ')+round:'START!',512,80+H*T*k/2,64,gold)
    if(rest&&winner)txt(winner.i!=mine?people[winner.i]+duo(' wygrywa rundę',' wins the round'):duo('Runda dla Ciebie!','The round is yours!'),512,80+H*T*k/2,46,colors[winner.i],'center',720)
    // Held sideways, the controls lie beside the arena.
    var y=tall?end-118:portrait?end-94:600,fx=tall?754:portrait?814:958
    stick.draw(tall?270:portrait?214:66,y)
    dot(fx,y,tall?84:60,firing!==null?red:'rgba(255,90,80,.6)');txt(duo('Ogień','Fire'),fx,y+1,tall?28:22)
    var me=tanks[mine],left=['shield','speed','triple'].filter(function(q){return me[q]})
    left.forEach(function(q,i){dot(tall?512:portrait?160+i*40:66,tall?y-50+i*50:portrait?110:130+i*44,17,kinds[q][1]);txt(kinds[q][0],tall?512:portrait?160+i*40:66,tall?y-49+i*50:portrait?111:131+i*44,20)})
    if(view=='end')middle(180,610,table)
  }
  if(o.net)begin()
}
