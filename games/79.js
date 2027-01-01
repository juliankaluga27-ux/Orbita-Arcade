// Eight-ball pool. The world runs in small steps, and bots try shots in a copy of the same world.
games[79]=function(o){
  var X=146,Y=196,W=732,H=366,r=11.5,balls,turn=1,sides={},aim=null,power=0,pull=null,phase='aim',tip=null,think=0,plan=null,first=-1,sunk=[],rail=0,opening=true,angle=0,grabbed=false,elbow=0
  var pockets=[[X-2,Y-2],[X+W/2,Y-9],[X+W+2,Y-2],[X-2,Y+H+2],[X+W/2,Y+H+9],[X+W+2,Y+H+2]]
  var inks=['#fff','#f2b52c','#2f62c9','#d8393f','#6d3fa8','#ef7a2b','#2f9255','#8a2f3d','#1b1f2c']
  o.live=true
  function rack(){
    var order=shuffle([1,2,3,4,5,6,7,9,10,11,12,13,14,15]),n=0,out=[{n:0,x:X+W*.25,y:Y+H/2,u:0,v:0}]
    for(var i=0;i<5;i++)for(var j=0;j<=i;j++)out.push({n:i==2&&j==1?8:order[n++],x:X+W*.7+i*r*1.76,y:Y+H/2+(j-i/2)*r*2.03,u:0,v:0})
    return out
  }
  balls=rack()
  var shooter=true
  o.netTurn=function(){return turn>0?0:1}
  o.netReady=function(){return phase!='roll'}
  // The player who shoots sends the strike, and then the table as it stopped. Others only watch the balls roll.
  o.netMove=function(q,i,own){
    if(q.end){balls=q.balls;o.winner=q.w;return end(!q.w)}
    if(q.k){o.restore(JSON.parse(JSON.stringify(q.k)));if(q.k.phase=='place'&&!own)say('Faul! Ustaw białą bilę, gdzie chcesz.');return}
    var w=find(balls,0)
    w.x=q.c[0];w.y=q.c[1];angle=q.a;phase='aim'
    o.shoot(q.a,q.p)
    shooter=own
  }
  function find(list,n){for(var i=0;i<list.length;i++)if(list[i].n==n)return list[i]}
  function kind(n){return n==8?0:n<8?1:2}
  // Moves a list of balls by one step. The report collects the first ball touched, potted balls and cushions.
  function advance(list,report){
    var i,j,q,p,moving=false
    for(i=0;i<list.length;i++){
      q=list[i]
      if(!q.u&&!q.v)continue
      moving=true
      q.x+=q.u;q.y+=q.v
      var s=dist(q.u,q.v),k=M.max(0,s-.0135)/s*.9985
      q.u*=k;q.v*=k
      var mouth=false
      for(j=0;j<6;j++){
        var d=dist(q.x-pockets[j][0],q.y-pockets[j][1])
        if(d<25)mouth=true
        if(d<(j%3==1?18:21)){q.gone=true;report.pots.push(q.n);break}
      }
      if(q.gone||mouth)continue
      if(q.x<X+r&&q.u<0||q.x>X+W-r&&q.u>0){q.u*=-.82;q.x=limit(q.x,X+r,X+W-r);report.rails++}
      if(q.y<Y+r&&q.v<0||q.y>Y+H-r&&q.v>0){q.v*=-.82;q.y=limit(q.y,Y+r,Y+H-r);report.rails++}
    }
    if(!moving)return false
    for(i=0;i<list.length;i++){
      q=list[i]
      if(q.gone)continue
      for(j=i+1;j<list.length;j++){
        p=list[j]
        if(p.gone||!q.u&&!q.v&&!p.u&&!p.v)continue
        var dx=p.x-q.x,dy=p.y-q.y
        if(dx>23||dx<-23||dy>23||dy<-23)continue
        var g=dist(dx,dy)
        if(g>=r*2||!g)continue
        dx/=g;dy/=g
        var gap=(r*2-g)/2,m=(q.u-p.u)*dx+(q.v-p.v)*dy
        q.x-=dx*gap;q.y-=dy*gap;p.x+=dx*gap;p.y+=dy*gap
        if(m>0){m*=.97;q.u-=m*dx;q.v-=m*dy;p.u+=m*dx;p.v+=m*dy}
        if(report.first<0&&(q.n==0||p.n==0))report.first=q.n||p.n
        report.hits++
      }
    }
    for(i=list.length;i--;)if(list[i].gone)list.splice(i,1)
    return true
  }
  // What the player may aim at: own group, everything on an open table, the black ball at the end.
  function targets(list,side){
    var g=sides[side],own=list.filter(function(q){return q.n&&q.n!=8&&(!g||kind(q.n)==g)})
    return own.length?own:list.filter(function(q){return q.n==8})
  }
  function legal(list,side,n){return targets(list,side).some(function(q){return q.n==n})}
  function foulOf(before,report){return report.first<0||!legal(before,turn,report.first)||report.pots.indexOf(0)>=0}
  function copy(list){return list.map(function(q){return {n:q.n,x:q.x,y:q.y,u:q.u,v:q.v}})}
  function report(){return {first:-1,pots:[],rails:0,hits:0}}
  function trial(a,p){
    var list=copy(balls),q=find(list,0),out=report()
    q.u=cos(a)*p;q.v=sin(a)*p
    for(var n=0;n<1500&&advance(list,out);n++){}
    out.list=list
    return out
  }
  function clear(ax,ay,bx,by,skip){
    var L=dist(bx-ax,by-ay)||1,ux=(bx-ax)/L,uy=(by-ay)/L
    return balls.every(function(q){
      if(skip.indexOf(q.n)>=0)return true
      var t=(q.x-ax)*ux+(q.y-ay)*uy
      return t<0||t>L||A((q.x-ax)*uy-(q.y-ay)*ux)>r*1.95
    })
  }
  // Straight shots into pockets, easiest first.
  function shots(){
    var cue=find(balls,0),out=[]
    targets(balls,turn).forEach(function(q){pockets.forEach(function(k){
      var d=dist(k[0]-q.x,k[1]-q.y),ux=(k[0]-q.x)/d,uy=(k[1]-q.y)/d,gx=q.x-ux*r*2,gy=q.y-uy*r*2,e=dist(gx-cue.x,gy-cue.y)||1,cut=((gx-cue.x)*ux+(gy-cue.y)*uy)/e
      if(cut<.25||!clear(q.x,q.y,k[0],k[1],[q.n,0])||!clear(cue.x,cue.y,gx,gy,[q.n,0]))return
      out.push({a:M.atan2(gy-cue.y,gx-cue.x),p:limit(M.sqrt((d+e*.8)*.034+1)/cut+.9,2.4,9),z:cut*cut*900/(d+e*.6+150)})
    })})
    return out.sort(function(m,n){return n.z-m.z})
  }
  function rate(t){
    var side=turn,g=sides[side]
    if(foulOf(balls,t))return -60-(t.pots.indexOf(8)>=0?900:0)
    if(t.pots.indexOf(8)>=0)return targets(balls,side)[0].n==8?1000:-1000
    var z=0
    t.pots.forEach(function(n){z+=!g||kind(n)==g?50:-25})
    if(z>0){
      // Position for the next shot.
      var kept=balls;balls=t.list;var next=shots()[0];balls=kept
      z+=next?M.min(25,next.z*20):0
    }
    return z
  }
  o.choose=function(level){
    var list=shots(),best=null,i,j
    // Without a straight shot, sweep directions and look for any legal contact.
    if(!list.length||level>1)for(i=0;i<(level>1?(level==4?56:26):18);i++)list.push({a:rand(6283)/1000,p:3+rand(5)})
    for(i=0;i<list.length&&i<(level==4?80:level>1?40:22);i++){
      var s=list[i],tries=level>1&&s.z?[0,.9,-.7]:[0]
      for(j=0;j<tries.length;j++){
        var p=limit(s.p+tries[j]*1.5,1.5,9.5),z=rate(trial(s.a,p))
        if(!best||z>best.z)best={a:s.a,p:p,z:z}
      }
      if(best.z>70&&level<4||level<1&&best.z>0)break
    }
    return best
  }
  o.shoot=function(a,p){
    if(phase!='aim')return false
    var q=find(balls,0)
    shooter=true
    if(o.net)o.net.done({a:a,p:p,c:[q.x,q.y]},turn>0?0:1)
    q.u=cos(a)*p;q.v=sin(a)*p
    o.before=copy(balls)
    o.report=report()
    phase='roll'
    tip=null
    power=0
    sound('tap')
    return true
  }
  function free(x,y){return x>X+r&&y>Y+r&&x<X+W-r&&y<Y+H-r&&balls.every(function(q){return !q.n||dist(q.x-x,q.y-y)>r*2.1})}
  function settle(){
    if(o.net&&(!shooter||o.net.queued())){phase='hold';return}
    var t=o.report,g=sides[turn],foul=foulOf(o.before,t),mine=turn>0,again=false
    var mustBlack=targets(o.before,turn)[0].n==8
    if(t.pots.indexOf(0)>=0)balls.unshift({n:0,x:X+W*.25,y:Y+H/2,u:0,v:0})
    if(t.pots.indexOf(8)>=0){
      if(opening){balls.push({n:8,x:X+W*.7,y:Y+H/2,u:0,v:0});var e=balls[balls.length-1];while(balls.some(function(q){return q!==e&&dist(q.x-e.x,q.y-e.y)<r*2.05}))e.x+=4}
      else{
        var won=mustBlack&&!foul
        if(o.local)o.result=(won?turn>0:turn<0)?'Wygrywa gracz 1!':'Wygrywa gracz 2!'
        o.winner=(won?turn:-turn)>0?0:1
        if(o.net)o.net.done({end:1,w:o.winner,balls:balls},turn>0?0:1)
        return end(won==mine)
      }
    }
    var own=t.pots.filter(function(n){return n&&n!=8})
    if(!foul&&!g&&own.length&&!opening){g=kind(own[0]);sides[turn]=g;sides[-turn]=3-g;say((o.local?'Gracz '+(turn>0?1:2):mine?'Ty':'Rywal')+(g==1?': bile pełne':': bile w paski'))}
    again=!foul&&own.some(function(n){return !g||kind(n)==g})
    if(own.length)sound('point')
    opening=false
    phase='aim'
    if(foul){
      say(t.pots.indexOf(0)>=0?'Biała wpadła! Rywal ustawia ją, gdzie chce.':'Faul! Rywal ustawia białą.')
      phase='place'
      var w=find(balls,0)
      if(!free(w.x,w.y))for(var i=0;i<400;i++){var x=X+r+4+rand(W-2*r-8),y=Y+r+4+rand(H-2*r-8);if(free(x,y)){w.x=x;w.y=y;break}}
    }
    if(!again){turn=-turn}
    if(turn<0&&!o.local){
      if(phase=='place'){
        // The bot puts the white ball where the easiest shot waits.
        var cue=find(balls,0),top=-1,spot=[cue.x,cue.y]
        for(i=0;i<(D<1?1:30);i++){x=X+r+4+rand(W-2*r-8);y=Y+r+4+rand(H-2*r-8);if(!free(x,y))continue;cue.x=x;cue.y=y;var s=shots()[0];if(s&&s.z>top){top=s.z;spot=[x,y]}}
        cue.x=spot[0];cue.y=spot[1]
        phase='aim'
      }
      think=24
    }
    var near=targets(balls,turn)[0],me=find(balls,0)
    angle=M.atan2(near.y-me.y,near.x-me.x)
    if(o.net)o.net.done({k:{balls:balls,turn:turn,sides:sides,phase:phase,opening:opening,angle:angle}},turn>0?0:1)
  }
  o.probe=function(){return {balls:balls,turn:turn,phase:phase,sides:sides,X:X,Y:Y,W:W,H:H,busy:phase=='roll'||!!think||!!plan}}
  o.keep=function(){return phase=='roll'||think||plan?null:{balls:balls,turn:turn,sides:sides,phase:phase,opening:opening,angle:angle}}
  o.restore=function(q){balls=q.balls;turn=q.turn;sides=q.sides;phase=q.phase;opening=q.opening;angle=q.angle}
  o.step=function(){
    if(plan){if(!--plan.wait){var s=plan;plan=null;o.shoot(s.a,s.p)}return}
    if(think&&!--think){
      var b=o.choose(D),miss=[.05,.022,.007,0,.0015][D]
      plan={a:b.a+(rand(2001)-1000)/1000*miss,p:b.p,wait:26}
      angle=plan.a
      return
    }
    if(phase!='roll')return
    for(var n=0;n<4;n++)if(!advance(balls,o.report)){settle();break}
  }
  function mine(){return (!o.net||o.net.mine())&&phase!='roll'&&phase!='hold'&&!think&&!plan&&(turn>0||o.local)}
  o.input=function(t,x,y){
    if(!mine()){pull=grabbed=null;return}
    var cue=find(balls,0)
    if(phase=='place'){
      if(t<2&&(grabbed||dist(x-cue.x,y-cue.y)<46)){grabbed=true;var a=limit(x,X+r+1,X+W-r-1),b=limit(y,Y+r+1,Y+H-r-1);if(free(a,b)){cue.x=a;cue.y=b}return}
      if(grabbed){grabbed=false;return}
    }
    if(!t){pull=y>616?'power':'aim';elbow=x}
    if(pull=='power'){
      power=limit((x-190)/640,0,1)
      if(t==2){pull=null;if(power>.03){phase='aim';o.shoot(angle,.8+power*power*8.7)}power=0}
      return
    }
    if(pull=='aim'){
      // Far from the white ball the finger turns the cue precisely.
      if(dist(x-cue.x,y-cue.y)>18)angle=M.atan2(y-cue.y,x-cue.x)
      if(t==2)pull=null
    }
  }
  o.hint=function(){
    if(!mine())return
    phase='aim'
    var b=o.choose(2)
    angle=b.a
    tip=b.p
  }
  function ball(q,x,y,s){
    s=s||r
    dot(x+2,y+3,s,'rgba(0,0,0,.3)')
    dot(x,y,s,q>8?'#fff':inks[q])
    if(q>8){c.save();c.beginPath();c.arc(x,y,s,0,TA);c.clip();c.fillStyle=inks[q-8];c.fillRect(x-s,y-s*.55,s*2,s*1.1);c.restore()}
    if(q){dot(x,y,s*.5,'#fff');txt(q,x,y+.5,s*.75,navy)}
    dot(x-s*.35,y-s*.4,s*.2,'rgba(255,255,255,.75)')
  }
  function group(side){var g=sides[side];return !g?'':g==1?' (pełne)':' (paski)'}
  o.draw=function(){
    o.info=o.local?'Gracz '+(turn>0?1:2)+group(turn):turn>0?'Twój ruch'+group(1):'Rywal'+group(-1)
    box(X-34,Y-34,W+68,H+68,'#6d4024',26);box(X-22,Y-22,W+44,H+44,'#4f2c17',16)
    box(X-12,Y-12,W+24,H+24,'#1c7a58',8);box(X,Y,W,H,'#23906a',4)
    line(X+W*.25,Y,X+W*.25,Y+H,'rgba(255,255,255,.18)',2)
    pockets.forEach(function(k){dot(k[0],k[1],20,'#0b0f18')})
    var cue=find(balls,0)
    balls.forEach(function(q){ball(q.n,q.x,q.y)})
    if(phase!='roll'&&cue&&(mine()||plan)){
      var ux=cos(angle),uy=sin(angle),far=1e9,hitBall=null
      balls.forEach(function(q){
        if(!q.n)return
        var t=(q.x-cue.x)*ux+(q.y-cue.y)*uy,off=A((q.x-cue.x)*uy-(q.y-cue.y)*ux)
        if(t>0&&off<r*2){var d=t-M.sqrt(4*r*r-off*off);if(d<far){far=d;hitBall=q}}
      })
      if(!hitBall){
        far=M.min(ux>0?(X+W-r-cue.x)/ux:ux<0?(X+r-cue.x)/ux:1e9,uy>0?(Y+H-r-cue.y)/uy:uy<0?(Y+r-cue.y)/uy:1e9)
      }
      var gx=cue.x+ux*far,gy=cue.y+uy*far
      line(cue.x,cue.y,gx,gy,'rgba(255,255,255,.7)',2)
      c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;c.beginPath();c.arc(gx,gy,r,0,TA);c.stroke()
      if(hitBall){var a=M.atan2(hitBall.y-gy,hitBall.x-gx),ok=legal(balls,turn,hitBall.n);line(hitBall.x,hitBall.y,hitBall.x+cos(a)*62,hitBall.y+sin(a)*62,ok?gold:red,3)}
      var back=20+power*70
      c.save();c.translate(cue.x-ux*back,cue.y-uy*back);c.rotate(angle);box(-230,-4,226,8,'#d9a866',4);box(-230,-4,70,8,'#5b3320',4);box(-8,-4,8,8,'#6db7ff',2);c.restore()
      if(phase=='place'){c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.arc(cue.x,cue.y,22+sin(tick/6)*2,0,TA);c.stroke()}
    }
    // Potted balls of both players.
    ;[1,2].forEach(function(g){seq(7,function(i){var n=g==1?i+1:i+9,on=find(balls,n);c.globalAlpha=on?.25:1;ball(n,g==1?170+i*30:674+i*30,112,12);c.globalAlpha=1})})
    ball(8,512,112,find(balls,8)?12:9)
    if(mine()){
      box(170,640,684,64,'rgba(255,255,255,.1)',20,'rgba(255,255,255,.35)')
      box(190,650,640,44,'#101b38',12)
      if(power)box(190,650,M.max(24,640*power),44,power>.7?red:power>.35?gold:mint,12)
      if(tip){var w=190+640*M.sqrt(M.max(0,(tip-.8)/8.7));line(w,644,w,700,gold,6)}
      txt(power?R(power*100)+'%':phase=='place'?'Przesuń białą bilę, potem przeciągnij tu, żeby uderzyć':'Przeciągnij w prawo i puść, żeby uderzyć',510,673,21,power>.35?navy:white)
      if(!pull&&!power)txt('Celuj palcem po stole',510,728,18,'#afc3dc')
    }else if(phase!='roll')txt('Rywal celuje…',510,673,24,mint)
  }
}
