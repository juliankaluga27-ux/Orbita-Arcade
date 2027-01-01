games[1]=function(o){
  var TOP=98,LOW=739,x,y,u,v,p=414,b=414,oldP=414,oldB=414,score=0,bot=0,delay=0,time=0,rally=0,best=0,serve=-1
  // Speed, reaction time in frames, misjudgement in points and the share of shots aimed away from the player.
  var skill=o.local?null:{pace:[5.4,6.4,7,8.3,9.6][D]+L*.18,wait:[15,11,8,5,3][D],miss:[98,95,102,112,104][D],aim:[0,.2,.3,.58,.75][D]}
  var half=o.local?[78,78]:[86-4.5*D,[62,64,66,68,70][D]],plan=null,bonus=null,grow=[0,0],shield=[0,0],trail=[],saved=0
  function reset(){
    x=512
    y=414
    u=serve*(10+(o.local?1:D*.6)+L*.35)
    v=(rand(2)?1:-1)*(2+rand(4))
    serve=-serve
    delay=24
    rally=0
    plan=null
    trail=[]
  }
  reset()
  o.live=true
  function size(side){return half[side]*(grow[side]?1.45:1)}
  // Where the ball will be after reflecting from both walls.
  function landing(fromY,speedY,frames){
    var span=LOW-TOP,q=(fromY-TOP+speedY*frames)%(2*span)
    if(q<0)q+=2*span
    return TOP+(q>span?2*span-q:q)
  }
  function noise(){return (rand(2001)-1000)/1000}
  function choose(close){
    var frames=(956-x)/u,hit=landing(y,v,frames),offset=0
    if(rand(100)<skill.aim*100){
      var far=-1
      ;[-54,-32,0,32,54].forEach(function(q){
        var end=landing(hit,limit(q*.15,-13,13),888/A(u)),gap=A(end-p)
        if(gap>far){far=gap;offset=q}
      })
    }else offset=noise()*30
    // Fast and steep balls are harder to judge; a second look near the paddle halves the error.
    return hit-offset+noise()*skill.miss*(.35+A(v)/14)*(A(u)/15)*(close?.5:1)*(1+rally*.03)
  }
  function think(){
    if(u<0||delay>0){plan=null;return 415}
    if(!plan)plan={wait:skill.wait,at:null,close:false}
    if(plan.wait-->0)return null
    if(plan.at===null)plan.at=choose(false)
    if(!plan.close&&x>720){plan.close=true;plan.at=choose(true)}
    return plan.at
  }
  // Online each side decides about its own paddle: it says where it returned the ball or that the ball went in.
  var waiting=false
  if(o.net){o.run=true;delay=70}
  o.netEvent=function(type,d,i){
    waiting=false
    if(type=='hit'){x=i?956:68;y=d.y;u=d.u;v=d.v;rally=d.r;best=M.max(best,rally);sound('tap');burst(x,y)}
    if(type=='goal'){
      if(i)o.score=score=d.a;else bot=d.a
      sound('point')
      if(d.a>4){o.winner=i?0:1;return end(o.winner==o.net.side)}
      x=512;y=414;u=d.u;v=d.v;delay=40;rally=0;trail=[]
    }
  }
  function online(){
    var me=o.net.side,his=o.net.other(1-me)
    o.net.live({y:R(me?b:p)})
    if(his){if(me)p+=(his.data.y-p)*.5;else b+=(his.data.y-b)*.5}
    if(delay-->0){oldP=p;oldB=b;return}
    time++
    if(!waiting){
      trail.unshift([x,y]);if(trail.length>7)trail.pop()
      x+=u;y+=v
      if(y<TOP||y>LOW){y=limit(y,TOP,LOW);v=-v}
    }
    var mine=me?u>0:u<0
    if(!mine){
      // The other side will say what happened; the ball waits at the line until then.
      if(u<0?x<68:x>956){x=u<0?68:956;waiting=true}
    }else if(me?x>956:x<68){
      var at=me?b:p,moved=me?b-oldB:p-oldP
      if(A(at-y)<size(me)+13&&(me?x<990:x>34)){
        strike(me,at,moved);x=me?956:68
        o.net.send('hit',{y:R(y),u:R(u*100)/100,v:R(v*100)/100,r:rally})
        sound('tap')
      }else if(x<0||x>1024){
        // The side that lost the point serves towards the other one.
        var all=(me?score:bot)+1,d={a:all,u:me?-10:10,v:(rand(2)?1:-1)*(2+rand(4))}
        o.net.send('goal',d)
        o.netEvent('goal',d,me)
      }
    }
    oldP=p;oldB=b
  }
  o.probe=function(){return {x:x,y:y,u:u,v:v,p:p,b:b,bot:bot,land:u<0?landing(y,v,(68-x)/u):415}}
  o.input=function(t,X,Y){
    o.run=true
    if(o.net?o.net.side:o.local&&X>512)b=limit(Y,84+size(1),752-size(1))
    else p=limit(Y,84+size(0),752-size(0))
  }
  function strike(side,at,moved){
    v=limit((y-at)*.15+limit(moved*.12,-3,3),-14,14)
    // A flat ball would bounce to and fro forever.
    if(A(v)<2.5)v=(v<0||!v&&rand(2)?-1:1)*(2.5+rand(3))
    u=limit(-u*1.06,-24,24)
    rally++
    best=M.max(best,rally)
    plan=null
    burst(x,y)
  }
  function goal(side){
    // side is the one that let the ball through
    if(shield[side]){
      shield[side]=0
      u=-u
      x=side?1000:24
      saved=20
      return sound('jump')
    }
    if(side)o.score=++score;else bot++
    if(score==5||bot==5){
      if(o.local)o.result=score==5?'Wygrywa lewy gracz!':'Wygrywa prawy gracz!'
      return end(score==5)
    }
    reset()
  }
  o.step=function(){
    if(o.net)return online()
    if(!o.run)return
    if(saved)saved--
    for(var i=0;i<2;i++)if(grow[i])grow[i]--
    if(!o.local){
      var to=think(),pace=skill.pace*(u<0?.6:1)
      if(to!==null)b=limit(b+limit(to-b,-pace,pace),84+size(1),752-size(1))
    }
    if(delay-->0){oldP=p;oldB=b;return}
    time++
    trail.unshift([x,y])
    if(trail.length>7)trail.pop()
    x+=u
    y+=v
    if(y<TOP||y>LOW){y=limit(y,TOP,LOW);v=-v}
    // The helper from Hacket makes the player's paddle a little more forgiving.
    var reach=size(0)+13+(quiet()?16:0)
    if(u<0&&x<68&&x>39&&A(p-y)<reach)strike(0,p,p-oldP)
    else if(u>0&&x>956&&x<985&&A(b-y)<size(1)+13)strike(1,b,b-oldB)
    oldP=p
    oldB=b
    if(!bonus&&time%210==0)bonus={x:400+rand(225),y:170+rand(480),k:['grow','turbo','shield'][rand(3)]}
    if(bonus&&dist(bonus.x-x,bonus.y-y)<44&&rally){
      var owner=u>0?0:1
      if(bonus.k=='grow')grow[owner]=360
      if(bonus.k=='shield')shield[owner]=1
      if(bonus.k=='turbo'){u=limit(u*1.3,-23,23);plan=null}
      say((o.local?(owner?'Prawy: ':'Lewy: '):owner?'Rywal: ':'Ty: ')+{grow:'dłuższa paletka',shield:'tarcza na jedną piłkę',turbo:'szybka piłka'}[bonus.k])
      bonus=null
    }
    if(x<0)goal(0)
    else if(x>1024)goal(1)
  }
  o.draw=function(){
    o.info=score+'   :   '+bot+(rally>3?'     Wymiana '+rally:'')
    box(13,79,998,680,'rgba(8,18,55,.52)',32,mint)
    for(var i=97;i<756;i+=36)line(512,i,512,i+14,white,3)
    if(shield[0])box(18,90,7,658,'#5bc8ff',4)
    if(shield[1])box(999,90,7,658,'#5bc8ff',4)
    if(bonus)bonusIcon(bonus.k,bonus.x,bonus.y,25+sin(time*.12)*2)
    trail.forEach(function(q,i){dot(q[0],q[1],15-i*1.8,'rgba(255,207,80,'+(.3-i*.04)+')')})
    box(32,p-size(0),19,size(0)*2,mint,9)
    box(973,b-size(1),19,size(1)*2,red,9)
    dot(x,y,18,saved?'#5bc8ff':gold)
    if(o.net){txt(o.net.names[0],256,112,21,mint,'center',300);txt(o.net.names[1],768,112,21,'#ff9b98','center',300);if(time<1)txt(o.net.side?both('Twoja paletka jest po prawej','Your paddle is on the right'):both('Twoja paletka jest po lewej','Your paddle is on the left'),512,300,28)}
    if(quiet()&&u<0)whisper(41,landing(y,v,(68-x)/u))
    if(!o.run)promptBar(o.local?'Każdy przesuwa palcem po swojej połowie':'Przeciągnij paletkę po lewej')
  }
  o.hint=function(){
    say('Odbicie końcem paletki daje większy kąt. Ruch paletki podkręca piłkę. Bonus dostaje ten, kto ostatni odbił.')
  }
}
