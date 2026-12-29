games[48]=function(o){
  var BX=130,BY=560,arrows=isEndless()?3:7,goal=110+L*12,wind=0,target,shot=null,pull=null,stuck=[],balloon=null,time=0,guide=0,shots=0
  o.live=true
  function place(){
    var hard=isEndless()?M.min(14,shots*.7):L
    wind=hard>1?(rand(2)?1:-1)*rand(3+hard)*.008:0
    target={x:620+rand(290),y:270+rand(230),r:M.max(38,72-hard*2.6),swing:hard>0?rand(30+hard*9):0,rate:.02+hard*.002}
    if(!balloon&&rand(3)==0)balloon={x:360+rand(180),y:800}
  }
  place()
  function high(t){return target.y+sin(t*target.rate)*target.swing}
  // One frame of an arrow's flight.
  function fly(q){q.u+=wind;q.v+=.42;q.x+=q.u;q.y+=q.v}
  function loose(angle,power){
    var s=14+power*18
    return {x:BX+cos(angle)*46,y:BY+sin(angle)*46,u:cos(angle)*s,v:sin(angle)*s}
  }
  function miss(angle,power){
    var q=loose(angle,power),t=time
    for(var i=0;i<160;i++){
      var x=q.x
      fly(q)
      t++
      if(x<target.x&&q.x>=target.x)return q.y-(q.x-target.x)/q.u*q.v-high(t)
      if(q.y>740)return 999
    }
    return 999
  }
  o.solve=function(){
    var best=[999,0,1]
    ;[1,.8].forEach(function(power){
      for(var a=-1.2;a<.15;a+=.015){
        var d=A(miss(a,power))
        if(d<best[0])best=[d,a,power]
      }
    })
    return best
  }
  o.probe=function(){return {shot:shot,target:target,arrows:arrows}}
  o.shoot=function(angle,power){
    if(shot||arrows<=0)return
    shot=loose(angle,power)
    arrows--
    shots++
    guide=0
    sound('jump')
  }
  o.input=function(t,x,y,a){
    o.run=true
    if(shot||arrows<=0)return
    var dx=a[0]-x,dy=a[1]-y,length=dist(dx,dy)
    pull=length>18?[limit(M.atan2(dy,dx),-1.45,.5),M.min(1,length/210)]:null
    if(t==2&&pull){o.shoot(pull[0],pull[1]);pull=null}
  }
  o.cancelInput=function(){pull=null}
  function after(points){
    shot=null
    if(points){
      o.score+=points
      say(points==50?'Środek! +50':'Trafienie  +'+points)
      if(isEndless()&&points==50)arrows=M.min(5,arrows+1)
      if(isEndless()&&points)arrows++
      place()
    }
    if(!isEndless()&&o.score>=goal){o.penalty=arrows>2?0:arrows>0?1:2;return end(true)}
    if(!arrows)end(false)
  }
  o.step=function(){
    time++
    if(balloon){
      balloon.y-=2.2
      if(balloon.y<60)balloon=null
    }
    if(!shot)return
    var x=shot.x,y=shot.y
    fly(shot)
    if(balloon&&dist(shot.x-balloon.x,shot.y-balloon.y)<34){burst(balloon.x,balloon.y);balloon=null;arrows++;say('Balon! Dodatkowa strzała.')}
    if(x<target.x&&shot.x>=target.x){
      var at=shot.y-(shot.x-target.x)/shot.u*shot.v,d=at-high(time)
      if(A(d)<target.r){
        burst(target.x,at)
        return after(A(d)<target.r*.28?50:A(d)<target.r*.62?25:10)
      }
    }
    if(shot.y>690||shot.x>1080||shot.x<0){
      if(shot.y>690&&shot.x<1010)stuck.push([shot.x,690,M.atan2(shot.v,shot.u)])
      if(stuck.length>6)stuck.shift()
      sound('lose')
      after(0)
    }
  }
  function arrowAt(x,y,a){
    c.save();c.translate(x,y);c.rotate(a)
    line(-44,0,0,0,'#e8c793',4)
    arrow(2,0,0,'#dfe7f2',9)
    line(-44,0,-52,-6,red,3);line(-44,0,-52,6,red,3)
    c.restore()
  }
  o.draw=function(){
    o.info=(isEndless()?'Wynik  '+o.score:o.score+' / '+goal)+'    Strzały  '+arrows
    box(0,72,1024,696,grad(72,696,['#8fd3e8','#f3b98a','#7fa7d8'][L%3],['#dff5d8','#ffe7bf','#d9e6f7'][L%3]))
    for(var i=0;i<9;i++){
      var tx=i*131+20
      box(tx+18,470,16,230,'#6b4a34',4)
      dot(tx+26,430-i%3*22,58,i%2?'#4e9a63':'#3f8757')
    }
    box(0,690,1024,78,'#5fae58');box(0,690,1024,8,'#86d271')
    var y=high(time),w=target.r
    line(target.x+6,y,target.x+6,700,'#7a5638',9)
    ;[[1,'#f5f5f5'],[.62,'#5b9dff'],[.28,gold]].forEach(function(q){
      c.save();c.translate(target.x,y);c.scale(.36,1);dot(0,0,w*q[0],q[1]);c.restore()
    })
    if(balloon){dot(balloon.x,balloon.y,27,'#ff7ab8');line(balloon.x,balloon.y+27,balloon.x,balloon.y+58,white,2);txt('+1',balloon.x,balloon.y,19,white)}
    stuck.forEach(function(q){arrowAt(q[0],q[1],q[2])})
    var a=pull?pull[0]:shot?-.5:-.4,p=pull?pull[1]:0
    // A small fox scout with a bow.
    dot(BX-26,BY+58,27,'#2f7d5b');dot(BX-28,BY+14,24,'#ff9d4d')
    c.fillStyle='#ff9d4d';c.beginPath();c.moveTo(BX-50,BY+4);c.lineTo(BX-46,BY-26);c.lineTo(BX-28,BY-6);c.lineTo(BX-10,BY-26);c.lineTo(BX-6,BY+4);c.fill()
    dot(BX-19,BY+11,4,navy);dot(BX-6,BY+18,5,navy)
    c.save();c.translate(BX,BY);c.rotate(a)
    c.strokeStyle='#8a5a33';c.lineWidth=7;c.beginPath();c.arc(0,0,50,-1.15,1.15);c.stroke()
    line(20,-46,-p*38+8,0,white,2);line(-p*38+8,0,20,46,white,2)
    c.restore()
    if(!shot&&arrows)arrowAt(BX+cos(a)*(46-p*38),BY+sin(a)*(46-p*38),a)
    if(pull||guide){
      if(guide&&!pull){var s=o.solve();a=s[1];p=s[2]}
      var q=loose(a,p)
      for(i=0;i<(guide?60:13);i++){fly(q);if(i%2)dot(q.x,q.y,4,guide?gold:'rgba(255,255,255,.8)')}
    }
    if(shot)arrowAt(shot.x,shot.y,M.atan2(shot.v,shot.u))
    if(wind){txt('Wiatr',512,104,19,navy);for(i=0;i<M.ceil(A(wind)/.03);i++)arrow(490+i*26,132,wind>0?0:PI,navy,11)}
    else txt('Bez wiatru',512,104,19,navy)
    if(!o.run)promptBar('Odciągnij palec i puść, żeby strzelić')
  }
  o.hint=function(){guide=1;say('Złote kropki pokazują dobry tor lotu, jeśli strzelisz teraz.')}
}
