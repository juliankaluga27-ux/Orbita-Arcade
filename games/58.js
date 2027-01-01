games[58]=function(o){
  var X0=34,X1=990,Y0=104,Y1=736,GOAL=150,MID=(Y0+Y1)/2,puck,sides,score=[0,0],delay=0,still=0,grips={},spark=0,serve=0
  o.live=true
  function reset(){
    puck={x:512+(serve?90:-90),y:MID,u:0,v:0}
    delay=22
    still=0
  }
  // Pace, look-ahead, misjudgement and striking power for each level.
  function talent(level){return {pace:[7.6,8.5,8.9,9.2,9.4][level],see:[.3,.5,.62,.72,.85][level],miss:[96,86,81,79,77][level],hit:[10,13,15,16,18][level],wait:[20,17,15,13,11][level],mood:0,off:0,aim:MID}}
  sides=[{x:170,y:MID,u:0,v:0,tx:170,ty:MID},{x:854,y:MID,u:0,v:0,tx:854,ty:MID}]
  reset()
  var bots=[null,o.local?null:talent(D)]
  var heard=0,ends=0
  if(o.net){o.run=true;delay=70}
  o.netEvent=function(type,d){
    if(type!='score'||ends)return
    if(score[0]!=d[0]||score[1]!=d[1]){score=d.slice();o.score=score[o.net.side];burst(512,MID);puck={x:512,y:MID,u:0,v:0};sound('point')}
    if(score[0]>4||score[1]>4){ends=1;o.winner=score[0]>4?0:1;end(o.winner==o.net.side)}
  }
  function hostSide(){return 0}
  // Both devices move the puck; the one on the left is right when they differ.
  function online(){
    var me=o.net.side,his=o.net.other(1-me)
    if(me==hostSide())o.net.live({m:[R(sides[me].x),R(sides[me].y)],p:[R(puck.x),R(puck.y),R(puck.u*10)/10,R(puck.v*10)/10],d:delay>0?1:0})
    else o.net.live({m:[R(sides[me].x),R(sides[me].y)]})
    if(!his)return
    sides[1-me].tx=his.data.m[0];sides[1-me].ty=his.data.m[1]
    if(me!=hostSide()&&his.data.p&&his.at!=heard){
      heard=his.at
      var q=his.data.p,far=dist(q[0]+q[2]*2-puck.x,q[1]+q[3]*2-puck.y),k=far>160?1:.45
      puck.x+=(q[0]+q[2]*2-puck.x)*k;puck.y+=(q[1]+q[3]*2-puck.y)*k;puck.u+=(q[2]-puck.u)*(k+.2>1?1:k+.2);puck.v+=(q[3]-puck.v)*(k+.2>1?1:k+.2)
      delay=his.data.d?3:0
    }
  }
  o.probe=function(){return {puck:puck,sides:sides,score:score}}
  o.auto=function(level){bots[0]=talent(level);o.run=true}
  function clamp(n){
    var q=sides[n]
    q.tx=n?limit(q.tx,512+44,X1-44):limit(q.tx,X0+44,512-44)
    q.ty=limit(q.ty,Y0+44,Y1-44)
  }
  o.input=function(t,x,y,a,pointer){
    o.run=true
    if(!t){
      var n=o.net?o.net.side:o.local&&x>512?1:0
      grips[pointer]={n:n,x:x,y:y,mx:sides[n].x,my:sides[n].y}
    }
    var h=grips[pointer]
    if(!h)return
    sides[h.n].tx=h.mx+(x-h.x)*1.15
    sides[h.n].ty=h.my+(y-h.y)*1.15
    clamp(h.n)
    if(t==2)delete grips[pointer]
  }
  o.cancelInput=function(){grips={}}
  function fold(y){
    var low=Y0+24,span=Y1-Y0-48,q=(y-low)%(2*span)
    if(q<0)q+=2*span
    return low+(q>span?2*span-q:q)
  }
  // One brain for both ends: positions are measured from the bot's own goal line.
  function think(n){
    var q=sides[n],k=bots[n],flip=n?-1:1,own=n?X1:X0
    function depth(x){return (x-own)*flip}
    var pd=depth(puck.x),pu=puck.u*flip,me=depth(q.x),td,ty
    var look=--k.mood<=0
    if(look){k.mood=k.wait;k.off=(rand(201)-100)/100*k.miss}
    if(pd<470&&(pu>-9||pd<me)){
      if(pd<me+8){
        // The puck is behind: go around it instead of pushing it into the own goal.
        td=pd-95
        ty=puck.y+(A(q.y-puck.y)<74?(puck.y>MID?-90:90):0)
      }else{
        // Line up behind the puck, then strike towards a part of the goal.
        var gy=MID+(k.see>.7?(sides[1-n].y>MID?-70:70):0)+k.off,a=M.atan2(gy-puck.y,960-pd)
        td=pd-cos(a)*58
        ty=puck.y+puck.v*k.see*3-sin(a)*58
        if(dist(me-td,q.y-ty)<34){td=pd+cos(a)*k.hit*2;ty=puck.y+sin(a)*k.hit*2}
      }
    }else{
      td=k.see>.4?95:150
      // The bot looks at the puck only every few frames, like a person who needs time to react.
      if(look){
        var time=pu<-1?(pd-td)/-pu:0
        k.aim=limit(pu<-1&&time<70?fold(puck.y+puck.v*time*k.see)+k.off:MID+(puck.y-MID)*.45,MID-GOAL-10,MID+GOAL+10)
      }
      ty=k.aim
    }
    q.tx=own+td*flip
    q.ty=ty
    clamp(n)
  }
  o.step=function(){
    if(!o.run)return
    if(o.net){online();if(ends)return}
    if(delay)delay--
    if(spark)spark--
    sides.forEach(function(q,n){
      if(bots[n])think(n)
      var dx=q.tx-q.x,dy=q.ty-q.y,d=dist(dx,dy),pace=bots[n]?bots[n].pace:40
      if(d>pace){dx*=pace/d;dy*=pace/d}
      q.x+=dx;q.y+=dy
      q.u=dx;q.v=dy
    })
    // Four small moves per frame, so a fast puck cannot jump over a mallet.
    for(var s=0;s<4;s++){
      puck.x+=puck.u/4
      puck.y+=puck.v/4
      if(puck.y<Y0+24||puck.y>Y1-24){puck.y=limit(puck.y,Y0+24,Y1-24);puck.v*=-.93}
      var open=A(puck.y-MID)<GOAL-18
      if(!open&&(puck.x<X0+24||puck.x>X1-24)){puck.x=limit(puck.x,X0+24,X1-24);puck.u*=-.93}
      for(var n=0;n<2;n++){
        var q=sides[n],nx=puck.x-q.x,ny=puck.y-q.y,gap=dist(nx,ny)
        if(gap>=66)continue
        if(gap<1){nx=n?-1:1;ny=0;gap=1}
        nx/=gap;ny/=gap
        puck.x=q.x+nx*66
        puck.y=q.y+ny*66
        var hit=(puck.u-q.u)*nx+(puck.v-q.v)*ny
        if(hit<0){
          puck.u-=1.85*hit*nx
          puck.v-=1.85*hit*ny
          if(hit<-4&&!spark){spark=5;sound('tap')}
        }
        puck.y=limit(puck.y,Y0+24,Y1-24)
      }
      if(puck.x<X0-16||puck.x>X1+16){
        if(o.net&&o.net.side!=hostSide()){puck.x=limit(puck.x,X0,X1);puck.u=puck.v=0;break}
        n=puck.x<X0?1:0
        score[n]++
        if(!n)o.score=score[0]
        serve=1-n
        burst(limit(puck.x,40,984),puck.y)
        if(o.net)o.net.send('score',score.slice())
        if(score[n]==5){
          ends=1
          o.winner=n
          if(o.net)return end(n==o.net.side)
          if(o.local)o.result=n?'Wygrywa prawy gracz!':'Wygrywa lewy gracz!'
          return end(!n)
        }
        return reset()
      }
    }
    puck.u*=.992
    puck.v*=.992
    var fast=dist(puck.u,puck.v)
    if(fast>32){puck.u*=32/fast;puck.v*=32/fast}
    // A puck resting where nobody plays it returns to the middle.
    still=fast<1.2?still+1:0
    if(still>130){puck.u=puck.x>512?-6:6;puck.v=puck.y>MID?-4:4;still=0}
  }
  o.draw=function(){
    o.info=score[0]+'   :   '+score[1]
    box(8,78,1008,684,'#7a4a2c',30)
    box(X0-10,Y0-10,X1-X0+20,Y1-Y0+20,'#e9f4fb',24)
    line(512,Y0-8,512,Y1+8,'#ff8d8d',6)
    c.strokeStyle='#8cc7ee';c.lineWidth=6;c.beginPath();c.arc(512,MID,92,0,TA);c.stroke()
    ;[X0-10,X1+10].forEach(function(x,n){
      c.beginPath();c.arc(x,MID,GOAL+22,n?PI/2:-PI/2,n?PI*1.5:PI/2);c.stroke()
      box(x-(n?4:14),MID-GOAL,18,GOAL*2,navy,5)
    })
    if(quiet()&&puck.u<-2){var t=(puck.x-sides[0].x)/-puck.u;if(t>0&&t<80)whisper(sides[0].x+58,fold(puck.y+puck.v*t))}
    dot(puck.x,puck.y+3,25,'rgba(0,0,0,.25)');dot(puck.x,puck.y,24,spark?gold:navy);dot(puck.x,puck.y,15,'#2f4468')
    sides.forEach(function(q,n){
      dot(q.x,q.y+5,43,'rgba(0,0,0,.25)');dot(q.x,q.y,42,n?red:'#21b89a');dot(q.x,q.y,31,n?'#ff9b98':mint);dot(q.x,q.y,15,n?'#c9413f':'#16806b')
    })
    if(o.net){txt(o.net.names[0],270,128,21,'#16806b','center',330);txt(o.net.names[1],754,128,21,'#c9413f','center',330)}
    if(!o.run)promptBar(o.local?'Każdy prowadzi krążek na swojej połowie':'Przesuwaj palcem, a tłuk pójdzie za nim')
  }
  o.hint=function(){say('Uderzaj krążek w ruchu. Odbicie od bandy najtrudniej obronić. Po ataku wracaj przed bramkę.')}
}
