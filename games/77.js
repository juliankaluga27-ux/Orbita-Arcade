games[77]=function(o){
  var endless=isEndless(),X=272,W=480,TOP=196,FLOOR=746,sizes=[17,24,31,39,48,58,70,83,97,112,130],inks=['#8f5bd6','#e8414f','#7a9be8','#ffb347','#ff7f50','#e23d3d','#c8d94a','#ffb0a0','#ffd84a','#b6e36a','#3f9d4c']
  var balls=[],now=rand(3),next=rand(4),x=512,wait=0,high=0,goal=endless?11:M.min(9,4+F(L/2)),limitDrops=endless?0:[30,24,46,38,76,64,130,115,220,200][L],drops=0,biggest=0,combo=0,aiming=false
  o.live=true
  o.score=0
  function add(k,px,py){var q={k:k,x:px,y:py,a:px+(rand(3)-1)*.2,b:py,r:sizes[k],age:0,turn:rand(628)/100,face:0};balls.push(q);return q}
  function physics(){
    var n=balls.length,i,j,q,p
    for(i=0;i<n;i++){
      q=balls[i]
      var vx=(q.x-q.a)*.985,vy=(q.y-q.b)*.985
      q.a=q.x;q.b=q.y
      q.x+=limit(vx,-14,14);q.y+=limit(vy,-14,16)+.42
      q.turn+=vx/q.r
    }
    for(var pass=0;pass<5;pass++){
      for(i=0;i<n;i++){
        q=balls[i]
        if(q.gone)continue
        for(j=i+1;j<n;j++){
          p=balls[j]
          var dx=p.x-q.x,dy=p.y-q.y,sum=p.r+q.r
          if(p.gone||dx>sum||dx<-sum||dy>sum||dy<-sum)continue
          var d=dist(dx,dy)||.01
          if(d>=sum)continue
          if(p.k==q.k&&p.k<10){merge(q,p);break}
          // The lighter one moves more.
          var push=(sum-d)/d*.5,mq=p.r*p.r/(p.r*p.r+q.r*q.r)*2
          q.x-=dx*push*mq;q.y-=dy*push*mq
          p.x+=dx*push*(2-mq);p.y+=dy*push*(2-mq)
        }
      }
      for(i=0;i<n;i++){
        q=balls[i]
        if(q.x<X+q.r)q.x=X+q.r
        if(q.x>X+W-q.r)q.x=X+W-q.r
        if(q.y>FLOOR-q.r){q.y=FLOOR-q.r;q.a+=(q.x-q.a)*.12}
      }
    }
    balls=balls.filter(function(q){return !q.gone})
  }
  function merge(q,p){
    q.gone=p.gone=true
    var k=q.k+1,m=add(k,(q.x+p.x)/2,(q.y+p.y)/2)
    m.a=m.x;m.b=m.y+1.5
    m.face=14
    m.age=20
    combo++
    o.score+=(k+1)*(k+2)/2*M.min(3,combo)
    biggest=M.max(biggest,k)
    particles.length<40&&burst(m.x,m.y)
  }
  o.drop=function(px){
    if(wait||mode!='play')return false
    x=limit(px,X+sizes[now]+1,X+W-sizes[now]-1)
    add(now,x,TOP-sizes[now]*.5-20)
    now=next
    next=rand(M.min(5,3+F(biggest/2)))
    wait=17
    combo=0
    drops++
    sound('jump')
    return true
  }
  o.probe=function(){return {balls:balls,now:now,wait:wait,biggest:biggest,goal:goal,drops:drops,limit:limitDrops,X:X,W:W}}
  o.keep=function(){return {balls:balls,now:now,next:next,score:o.score,drops:drops,biggest:biggest}}
  o.restore=function(q){balls=q.balls;now=q.now;next=q.next;o.score=q.score;drops=q.drops;biggest=q.biggest}
  o.step=function(){
    if(wait)wait--
    physics()
    physics()
    var above=false
    balls.forEach(function(q){q.age++;if(q.face)q.face--;if(q.age>45&&q.y-q.r<TOP)above=true})
    high=above?high+1:M.max(0,high-2)
    if(!endless&&biggest>=goal)return end(true)
    if(high>75||!endless&&drops>=limitDrops&&!wait&&balls.every(function(q){return q.age>70})){if(!endless&&high<=75)o.result='Koniec owoców';end(false)}
  }
  o.input=function(t,px,py){
    if(t<2){x=px;aiming=true}
    else if(aiming){aiming=false;o.drop(px)}
  }
  o.hint=function(){
    // Above the highest equal fruit that nothing covers.
    var best=null
    balls.forEach(function(q){
      if(q.k!=now||balls.some(function(p){return p!==q&&p.y<q.y&&A(p.x-q.x)<p.r+sizes[now]*.7}))return
      if(!best||q.y<best.y)best=q
    })
    if(best){x=best.x;say('Upuść owoc w tym miejscu.')}else say('Duże owoce trzymaj z boku, a małe po drugiej stronie.')
  }
  function fruit(k,x,y,turn,face){
    var r=sizes[k]
    c.save()
    c.translate(x,y)
    c.rotate(turn)
    dot(0,0,r,inks[k])
    dot(0,0,r*.86,'rgba(255,255,255,.13)')
    if(k==10||k==9)for(var i=0;i<6;i++){c.strokeStyle=k==10?'#2b7437':'#97c64e';c.lineWidth=r*.09;c.beginPath();c.arc(0,0,r*.78,i*PI/3,i*PI/3+.5);c.stroke()}
    if(k==1||k==8)for(i=0;i<8;i++)dot(cos(i*PI/4)*r*.7,sin(i*PI/4)*r*.7,r*.06,'rgba(255,255,255,.6)')
    if(k<9){c.fillStyle='#4e9b45';c.beginPath();c.moveTo(0,-r*.86);c.quadraticCurveTo(r*.45,-r*1.3,r*.55,-r*.85);c.quadraticCurveTo(r*.25,-r*.7,0,-r*.86);c.fill()}
    var e=r*.1+.8
    dot(-r*.28,-r*.06,e,navy);dot(r*.28,-r*.06,e,navy)
    c.strokeStyle=navy;c.lineWidth=M.max(1.5,r*.06);c.beginPath();c.arc(0,r*.1,r*(face?.3:.2),.2,PI-.2);c.stroke()
    dot(-r*.3,-r*.45,r*.13,'rgba(255,255,255,.55)')
    c.restore()
  }
  o.draw=function(){
    o.info=endless?'Punkty '+o.score:'Zostało  '+M.max(0,limitDrops-drops)
    box(126,76,772,690,grad(76,690,'#ffe9c7','#ffd09a'),18)
    box(X-14,TOP-16,W+28,FLOOR-TOP+30,'#a8683a',14)
    box(X,TOP-16,W,FLOOR-TOP+16,'#fff7e8',4)
    line(X,TOP,X+W,TOP,high>20&&tick%10<5?red:'rgba(226,61,61,.35)',3)
    var px=limit(x,X+sizes[now]+1,X+W-sizes[now]-1)
    if(!wait||wait<6){line(px,TOP-34,px,FLOOR,'rgba(120,80,50,.18)',3);if(mode=='play')fruit(now,px,TOP-sizes[now]*.5-20,0)}
    balls.forEach(function(q){fruit(q.k,q.x,q.y,q.turn,q.face)})
    txt('Następny',826,106,17,'#7b4d2b')
    c.save();c.translate(826,150);c.scale(.75,.75);fruit(next,0,0,0);c.restore()
    if(!endless){txt('Cel',198,106,17,'#7b4d2b');c.save();c.translate(198,168);c.scale(46/sizes[goal],46/sizes[goal]);fruit(goal,0,0,0);c.restore()}
    // The order of the fruits.
    seq(11,function(i){c.save();c.translate(i<6?170:214,300+(i<6?i:i-6)*56);c.scale(17/sizes[i],17/sizes[i]);c.globalAlpha=i<=biggest||balls.length&&i<5?1:.35;fruit(i,0,0,0);c.restore()})
    if(!drops)txt('Przesuń palcem i puść, żeby upuścić owoc',512,430,22,'#7b4d2b')
  }
}
