games[27]=function(o){
  var x=512,target=x,shots=[],en=[],shield=0,age=0,wait=0,chain=0,flash=0
  var wave=0,rate=0,remaining=0,elapsed=0,boss=false,limitWaves=3
  o.lives=4-D
  o.live=true
  function nextWave(){
    wave++
    rate=M.min(18,2*D+(isEndless()?wave-1:L+wave-1))
    boss=isEndless()?wave%5==0:wave==limitWaves
    remaining=boss?1:6+M.min(10,rate)+wave%3
    age=0
    flash=42
    o.wave=wave
    if(boss){
      var hp=13+rate*2
      en.push({x:512,y:153,hp:hp,max:hp,kind:3,r:58})
      remaining=0
    }
  }
  nextWave()
  o.input=function(t,X){
    target=limit(X,34,990)
    o.run=true
  }
  function hurt(){
    if(shield)return
    shield=47
    chain=0
    burst(x,683)
    if(--o.lives<=0)end(false)
  }
  function shot(X,Y,u,v){shots.push([X,Y,u,v])}
  o.step=function(){
    if(!o.run)return
    elapsed++
    x+=limit(target-x,-19,19)
    if(shield)shield--
    if(wait){if(!--wait)nextWave();return}
    age++
    if(flash)flash--
    if(age%5==0){
      shot(x,656,0,-18)
      if(chain>=6)shot(x+21,664,0,-18)
    }
    if(remaining&&age%M.max(15,32-rate)==1){
      var kind=rate>=3&&remaining%5==0?2:(remaining+wave)%2
      en.push({x:69+rand(886),y:87,hp:kind==2?2:1,kind:kind,r:kind==2?26:20,phase:rand(20)})
      remaining--
    }
    en.forEach(function(e){
      if(e.kind==3){
        e.x=512+352*sin(age*(.019+rate*.00042))
        e.y=158+26*sin(age*.034)
        if(age%M.max(23,47-rate)==0){
          for(var j=-1;j<=1;j++)shot(e.x,e.y+37,j*2.9,6.6+rate*.21)
          if(rate>=6)shot(e.x,e.y+42,limit((x-e.x)/63,-6,6),9)
        }
      }else{
        e.y+=2.9+rate*.22+(e.kind==1?.8:0)
        e.x=limit(e.x+(e.kind==1?3.2:1.2)*sin(e.phase+age*.068),38,986)
        if(e.y<530&&rand(M.max(66,137-rate*5))==0)shot(e.x,e.y,0,6+rate*.26)
        if(e.y>742||dist(e.x-x,e.y-685)<e.r+21){e.hp=0;hurt()}
      }
    })
    shots=shots.filter(function(p){
      p[0]+=p[2];p[1]+=p[3]
      if(p[3]>0){
        if(dist(p[0]-x,p[1]-686)<24){hurt();return false}
      }else for(var j=0;j<en.length;j++){
        var e=en[j]
        if(e.hp>0&&dist(e.x-p[0],e.y-p[1])<e.r+6){
          e.hit=3
          if(--e.hp<=0){
            burst(e.x,e.y)
            chain++
            o.score+=[100,125,200,1000][e.kind]
          }
          return false
        }
      }
      return p[1]>73&&p[1]<770&&p[0]>0&&p[0]<1024
    })
    en=en.filter(function(e){if(e.hit)e.hit--;return e.hp>0})
    if(mode!='play')return
    if(!remaining&&!en.length){
      shots=[]
      if(!isEndless()&&wave==limitWaves)return end(true)
      if(boss)o.lives=M.min(o.lives+1,5)
      wait=38
    }
  }
  function ship(X,Y,s,color,angle){
    c.save();c.translate(X,Y);c.rotate(angle)
    c.fillStyle=color;c.beginPath();c.moveTo(0,-s)
    c.lineTo(s*.98,s*.74);c.lineTo(s*.32,s*.45);c.lineTo(0,s*.77)
    c.lineTo(-s*.32,s*.45);c.lineTo(-s*.98,s*.74);c.closePath();c.fill()
    dot(0,s*.02,s*.31,navy);dot(0,s*.02,s*.17,mint)
    line(-s*.62,s*.52,-s*.62,s,white,3);line(s*.62,s*.52,s*.62,s,white,3)
    c.restore()
  }
  o.draw=function(){
    o.info='Fala '+wave+(isEndless()?'':' / 3')+'    ♥ '+o.lives+'    '+o.score+' pkt'
    box(0,72,1024,696,'rgba(4,8,33,.52)')
    for(var i=1;i<39;i++)dot(i*287%1024,73+(elapsed*(1+i%3)+i*193)%693,1+i%2,'rgba(255,255,255,.55)')
    en.forEach(function(e){
      ship(e.x,e.y,e.r,e.hit?white:[red,gold,'#a891ff','#ff7654'][e.kind],PI)
      if(e.kind==3){
        box(282,81,460,13,navy,6);box(282,81,460*e.hp/e.max,13,red,6)
      }
    })
    shots.forEach(function(p){box(p[0]-4,p[1],8,20,p[3]>0?red:mint,4)})
    if(shield)dot(x,686,46,'rgba(112,255,255,.55)')
    ship(x,686,34,white,0)
    if(!o.run||wait||flash){
      box(237,343,550,83,fade,23)
      txt(!o.run?'Przesuwaj statek palcem':wait?'Fala ukończona':boss?'Boss  •  Fala '+wave:'Fala '+wave,512,385,29,mint)
    }
  }
  o.hint=function(){shield=120;say('Tarcza na cztery sekundy. Seria sześciu trafionych statków daje podwójny strzał.')}
}
