games[49]=function(o){
  var DEEP=1300+L*110,need=4+F(L/2),me={x:512,y:40,a:0,face:1},aim=null,air=100,bag=0,saved=0,hurt=0,hits=0,time=0
  var chests=seq(need,function(i){return {x:90+rand(844),y:F(DEEP*(.35+.6*(i+1)/need))-rand(60)}}),jelly=seq(5+L,function(i){
    return {x:rand(1000),y:260+F((DEEP-330)*i/(5+L))+rand(60),v:(i%2?1:-1)*(1.4+rand(10)*.1+L*.09),w:rand(60)}
  }),bubbles=seq(5+F(L/2),function(i){return {x:80+rand(860),y:300+F((DEEP-400)*i/(5+F(L/2)))+rand(80),wait:0}})
  o.live=true
  o.probe=function(){return {me:me,chests:chests,jelly:jelly,bubbles:bubbles,air:air,bag:bag,deep:DEEP}}
  o.swim=function(a){aim=a;o.run=true}
  function camera(){return limit(me.y-380,-110,DEEP-560)}
  o.input=function(t,x,y){
    o.run=true
    if(t==2){aim=null;return}
    var cy=y>768?890:me.y-camera()+72,cx=y>768?512:me.x
    if(dist(x-cx,y-cy)>12)aim=M.atan2(y-cy,x-cx)
  }
  o.cancelInput=function(){aim=null}
  o.step=function(){
    if(!o.run)return
    time++
    if(hurt)hurt--
    if(aim!==null){
      // A full bag slows the diver a little.
      var pace=6.4-bag*.35
      me.x=limit(me.x+cos(aim)*pace,24,1000)
      me.y=limit(me.y+sin(aim)*pace,20,DEEP)
      if(A(cos(aim))>.2)me.face=cos(aim)>0?1:-1
    }else me.y=M.max(20,me.y-1)
    air=me.y<46?M.min(100,air+4):air-.12-L*.002
    if(me.y<46&&bag){
      saved+=bag
      bag=0
      sound('point')
      say('Skarby na łodzi: '+saved+' z '+need)
      if(saved==need){o.penalty=hits>5?2:hits>2?1:0;return end(true)}
    }
    chests=chests.filter(function(q){
      if(bag<3&&dist(q.x-me.x,q.y-me.y)<44){bag++;burst(512,350);return false}
      if(bag==3&&dist(q.x-me.x,q.y-me.y)<44)say('Worek jest pełny. Wróć na łódź.')
      return true
    })
    bubbles.forEach(function(q){
      if(q.wait){q.wait--;return}
      if(dist(q.x-me.x,q.y-me.y)<46){air=M.min(100,air+28);q.wait=260;sound('point')}
    })
    jelly.forEach(function(q){
      q.x+=q.v
      if(q.x<30||q.x>994)q.v=-q.v
      if(!hurt&&dist(q.x-me.x,q.y+sin((time+q.w)*.06)*16-me.y)<42){air-=18;hurt=45;hits++;sound('lose');say('Meduza! Tracisz powietrze.')}
    })
    if(air<=0)end(false)
  }
  o.draw=function(){
    var cam=camera()-72
    o.info='Łódź  '+saved+' / '+need+'    Worek  '+bag+' / 3'
    var deep=limit(me.y/2600,0,1)
    box(0,72,1024,696,grad(72,696,deep<.4?'#2ba6cf':'#166a9c',deep<.4?'#125d8c':'#0a2a4d'))
    if(cam<0){box(0,72,1024,-cam-72+72,'#bfe9ff');line(0,-cam+20,1024,-cam+20,white,5)
      box(430,-cam-22,170,34,'#b0633a',12,'#7c4122');box(505,-cam-72,8,52,'#7c4122');c.fillStyle='#fff3d6';c.beginPath();c.moveTo(516,-cam-72);c.lineTo(572,-cam-32);c.lineTo(516,-cam-28);c.fill()}
    for(var i=0;i<16;i++){
      var y=((i*173+120-cam*.7)%760+760)%760+60,x=i*257%1024
      dot(x,y,3+i%3,'rgba(255,255,255,.13)')
    }
    for(i=0;i<F(DEEP/170);i++){
      y=i*170+120-cam
      if(y>-60&&y<840){dot(i%2?-12:1036,y,62,'#0d3350');dot(i%2?6:1018,y+70,44,'#114163');line(i%2?40:984,y+90,(i%2?52:972)+sin(time*.04+i)*9,y+36,'#3fae7a',8)}
    }
    box(0,DEEP+38-cam,1024,300,'#c9a566')
    bubbles.forEach(function(q){
      y=q.y-cam
      if(q.wait||y<30||y>830)return
      dot(q.x,y,26+sin(time*.1+q.x)*2,'rgba(190,240,255,.45)');dot(q.x-8,y-9,6,white)
    })
    chests.forEach(function(q){
      y=q.y-cam
      if(y<30||y>830)return
      box(q.x-24,y-16,48,34,'#9a5b2c',6,gold);box(q.x-24,y-4,48,6,gold);dot(q.x,y+3,6,white)
    })
    jelly.forEach(function(q){
      y=q.y+sin((time+q.w)*.06)*16-cam
      if(y<30||y>830)return
      for(var k=-1;k<2;k++)line(q.x+k*10,y+6,q.x+k*10+sin(time*.15+k)*6,y+32,'#ffb3f0',4)
      dot(q.x,y,22,'rgba(255,130,225,.85)');dot(q.x-7,y-2,4,navy);dot(q.x+7,y-2,4,navy)
    })
    y=me.y-cam
    if(!hurt||hurt%6<4){
      c.save();c.translate(me.x,y);c.scale(me.face,1)
      line(-22,4,-40,-4+sin(time*.4)*7,gold,7)
      line(-22,8,-40,14-sin(time*.4)*7,gold,7)
      box(-26,-9,40,20,'#24364f',9);box(-20,-20,24,11,red,5)
      dot(18,-2,14,'#ffd3a6');box(12,-9,18,11,'#7fe3ff',4,navy)
      c.restore()
    }
    box(30,92,224,22,navy,9,white)
    if(air>0)box(32,94,M.max(4,air*2.2),18,air<28?red:'#7fe3ff',7)
    txt('Powietrze',142,104,15,air<50?white:navy)
    // Arrow towards the nearest treasure, or up when the bag is full.
    var goal=bag==3||!chests.length?[me.x,0]:null
    if(!goal){var near=chests.slice().sort(function(a,b){return dist(a.x-me.x,a.y-me.y)-dist(b.x-me.x,b.y-me.y)})[0];goal=[near.x,near.y]}
    arrow(286,103,M.atan2(goal[1]-me.y,goal[0]-me.x),gold,14)
    if(!o.run)promptBar('Pokaż palcem, dokąd płynąć')
  }
  o.hint=function(){air=M.min(100,air+20);say('Dostajesz trochę powietrza. Strzałka przy pasku wskazuje najbliższy skarb albo łódź.')}
}
