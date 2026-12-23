games[45]=function(o){
  var W=1900,H=1500,things=[],holes=[],left=90*30,steer=null,goal=350+D*130+L*32,falling=[],bonuses=[],magnet=0,turbo=0,world=[['#59617a','#4f566d','#646d88'],['#8a5a48','#7b4d3d','#9c6c58'],['#4d7a86','#426b77','#5d8d99']][isEndless()?rand(3):L%3]
  // size, points, kind; everything stands in a small moon colony.
  var kinds=[[9,1,'k'],[13,2,'s'],[19,5,'r'],[29,12,'t'],[43,30,'d'],[62,70,'h']]
  o.live=true
  for(var i=0;i<150;i++){
    var kind=i<58?0:i<96?1:i<120?2:i<136?3:i<145?4:5
    var spot,tries=0
    do spot=[80+rand(W-160),80+rand(H-160)]
    while(++tries<30&&things.some(function(q){return dist(q.x-spot[0],q.y-spot[1])<q.s+kinds[kind][0]+8}))
    things.push({x:spot[0],y:spot[1],s:kinds[kind][0],p:kinds[kind][1],k:kinds[kind][2],ink:palette[rand(6)]})
  }
  function hole(x,y,ink){return {x:x,y:y,r:22,points:0,ink:ink,a:0,think:0}}
  holes=[hole(W/2,H/2,mint),hole(250,250,red),hole(W-250,300,'#c583ff'),hole(300,H-250,'#ff9f4a')]
  var me=holes[0]
  function bonus(){return {x:90+rand(W-180),y:90+rand(H-180),k:['magnet','turbo','time'][rand(3)]}}
  for(i=0;i<4;i++)bonuses.push(bonus())
  o.probe=function(){return {me:me,things:things,holes:holes,left:left}}
  o.aim=function(a){steer=a;o.run=true}
  o.input=function(t,x,y){
    var cy=y>768?890:420
    if(t==2){steer=null;return}
    if(dist(x-512,y-cy)>14)o.aim(M.atan2(y-cy,x-512))
  }
  o.cancelInput=function(){steer=null}
  o.step=function(){
    if(!o.run)return
    left--
    if(magnet)magnet--
    if(turbo)turbo--
    bonuses.forEach(function(q,i){
      if(dist(q.x-me.x,q.y-me.y)>me.r+16)return
      if(q.k=='magnet')magnet=180
      if(q.k=='turbo')turbo=150
      if(q.k=='time')left+=300
      say({magnet:'Magnes przyciąga drobne przedmioty.',turbo:'Turbo!',time:'Dodatkowe 10 sekund!'}[q.k])
      burst(512,420)
      bonuses[i]=bonus()
    })
    if(magnet)things.forEach(function(z){
      var d=dist(z.x-me.x,z.y-me.y)
      if(z.s<me.r*.86&&d<me.r+130&&d>1){z.x-=(z.x-me.x)/d*7;z.y-=(z.y-me.y)/d*7}
    })
    holes.forEach(function(q,n){
      if(n){
        if(--q.think<=0){
          q.think=18+rand(20)
          var best=null,top=1e9
          things.forEach(function(z){
            var d=dist(z.x-q.x,z.y-q.y)-z.p*8
            if(z.s<q.r*.86&&d<top){top=d;best=z}
          })
          q.a=best?M.atan2(best.y-q.y,best.x-q.x):rand(628)/100
          if(q.r>me.r*1.2&&dist(me.x-q.x,me.y-q.y)<320&&D)q.a=M.atan2(me.y-q.y,me.x-q.x)
        }
      }
      if(n||steer!==null){
        var pace=n?3.3+D*.4:turbo?8:5.4
        q.x=limit(q.x+cos(n?q.a:steer)*pace,q.r*.5,W-q.r*.5)
        q.y=limit(q.y+sin(n?q.a:steer)*pace,q.r*.5,H-q.r*.5)
      }
      things=things.filter(function(z){
        if(z.s>=q.r*.9||A(z.x-q.x)>q.r||A(z.y-q.y)>q.r||dist(z.x-q.x,z.y-q.y)>q.r-z.s*.45)return true
        q.points+=z.p
        falling.push({x:z.x,y:z.y,s:z.s,k:z.k,ink:z.ink,t:9,hole:q})
        if(!n)sound('point')
        return false
      })
      q.r=22+M.sqrt(q.points)*3.1
    })
    for(var n=0;n<4;n++)for(var j=0;j<4;j++){
      var a=holes[n],b=holes[j]
      if(n!=j&&a.r>b.r*1.18&&dist(a.x-b.x,a.y-b.y)<a.r-b.r*.3){
        a.points+=20+F(b.points*.25)
        if(b==me){
          if(--o.lives<=0){o.score=me.points;return end(false)}
          say('Większa dziura cię wciągnęła. Tracisz część masy.')
        }
        b.points=F(b.points*.6)
        do{b.x=100+rand(W-200);b.y=100+rand(H-200)}while(dist(a.x-b.x,a.y-b.y)<500)
      }
    }
    falling=falling.filter(function(z){return --z.t>0})
    // New crates keep the colony busy.
    if(tick%12==0&&things.length<150){
      var k=rand(3)
      things.push({x:60+rand(W-120),y:60+rand(H-120),s:kinds[k][0],p:kinds[k][1],k:kinds[k][2],ink:palette[rand(6)]})
    }
    o.score=me.points
    if(!isEndless()&&me.points>=goal)return end(true)
    if(left<=0)end(false)
  }
  o.lives=3
  function paintThing(z,x,y,s){
    if(z.k=='k')box(x-s,y-s,s*2,s*2,gold,3,navy)
    if(z.k=='s'){dot(x,y,s,'#e9eef8');dot(x,y,s*.5,'#5b9dff')}
    if(z.k=='r'){box(x-s,y-s*.6,s*2,s*1.2,z.ink,5,navy);box(x-s*.4,y-s*.4,s*.9,s*.8,'#dff3ff',3)}
    if(z.k=='t'){dot(x,y,s,'#6a7694');dot(x-3,y-4,s*.7,'#8d9ab8');line(x-s*.6,y,x+s*.6,y,'#48536c',4)}
    if(z.k=='d'){dot(x,y,s,'#c6d3ea');dot(x-4,y-6,s*.75,'#e7f1ff');box(x-9,y+s*.5,18,16,navy,3)}
    if(z.k=='h'){box(x-s*.9,y-s*.9,s*1.8,s*1.8,z.ink,10,white);for(var i=0;i<9;i++)box(x-s*.65+i%3*s*.48,y-s*.65+F(i/3)*s*.48,s*.3,s*.3,'#ffe9a8',3)}
  }
  o.draw=function(){
    var cx=me.x-512,cy=me.y-420,sec=M.max(0,M.ceil(left/30))
    o.info=sec+' s    '+(isEndless()?me.points+' pkt':me.points+' / '+goal)
    box(0,72,1024,696,'#10131f')
    box(-cx,-cy,W,H,world[0],20)
    for(var i=0;i<26;i++){
      var x=i*397%W-cx,y=i*281%H-cy
      if(x>-60&&x<1084&&y>20&&y<830){dot(x,y,26+i%4*9,world[1]);dot(x+4,y+4,18+i%4*7,world[2])}
    }
    holes.slice().sort(function(a,b){return a.r-b.r}).forEach(function(q){
      var x=q.x-cx,y=q.y-cy
      if(x<-200||x>1224||y<-120||y>960)return
      dot(x,y,q.r+5,q.ink);dot(x,y,q.r,'#04050b')
      if(q!=me)txt(q.points,x,y-q.r-18,20,q.ink)
    })
    things.forEach(function(z){
      var x=z.x-cx,y=z.y-cy
      if(x>-70&&x<1094&&y>0&&y<840)paintThing(z,x,y,z.s)
    })
    bonuses.forEach(function(q){var x=q.x-cx,y=q.y-cy;if(x>-40&&x<1064&&y>40&&y<810)bonusIcon(q.k,x,y,23+sin(tick*.12)*2)})
    if(magnet){c.strokeStyle='rgba(255,105,101,.6)';c.lineWidth=4;c.beginPath();c.arc(512,420,me.r+130,0,TA);c.stroke()}
    falling.forEach(function(z){
      var k=z.t/9
      paintThing(z,z.hole.x+(z.x-z.hole.x)*k-cx,z.hole.y+(z.y-z.hole.y)*k-cy,z.s*k)
    })
    if(!o.run)promptBar('Pokaż palcem, dokąd ma jechać dziura')
  }
  o.hint=function(){
    var best=null,top=1e9
    things.forEach(function(z){var d=dist(z.x-me.x,z.y-me.y)-z.p*14;if(z.s<me.r*.86&&d<top){top=d;best=z}})
    if(!best)return say('Poczekaj chwilę na nowe skrzynie.')
    var a=M.atan2(best.y-me.y,best.x-me.x)
    say('Najlepszy kąsek jest '+['po prawej','w prawo w dół','na dole','w lewo w dół','po lewej','w lewo w górę','na górze','w prawo w górę'][(R(a/(PI/4))+8)%8]+'.')
  }
}
