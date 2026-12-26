games[40]=function(o){
  var length=5200+D*900+L*160,WIDE=165,waves=seq(3,function(i){return [rand(628)/100,.0011+i*.0013+rand(5)*.0001,[210,95,34][i]*(1+D*.12)]})
  var riders=[],boosts=[],target=0,countdown=60,time=0
  function centre(s){
    return waves.reduce(function(v,w){return v+sin(w[0]+s*w[1])*w[2]},0)
  }
  for(var i=0;i<6;i++)riders.push({s:i==0?0:40+i*34,x:i==0?0:(i%2?1:-1)*(35+i*15),v:0,air:0,turbo:0,ink:['#ffcf50','#ff6965','#c583ff','#8ddc5a','#ff9ad0','#fff9ed'][i],pace:8.35+D*.45+L*.05+(i-3)*.18})
  for(i=0;i<F(length/520);i++)boosts.push([600+i*520+rand(200),rand(220)-110])
  var me=riders[0],buoys=[],worlds=[['#2f9fb8','#9fe3c8','#49c4f0'],['#e39a5a','#ffe1a6','#3fb7c9'],['#241b52','#7a4aa0','#5d7dff'],['#9cc4dc','#f3fbff','#7fd0f5']]
  for(i=0;i<F(length/430);i++)buoys.push([900+i*430+rand(160),rand(240)-120])
  o.live=true
  o.probe=function(){return {me:me,boosts:boosts,buoys:buoys,place:place()}}
  o.aim=function(x){target=x;o.run=true}
  o.input=function(t,x,y,a){
    o.run=true
    if(!t){a.base=target;return}
    target=limit(a.base+(x-a[0])*.95,-WIDE-70,WIDE+70)
  }
  function place(){return 1+riders.filter(function(q){return q!=me&&(q.done||1e9)<(me.done||1e9)||q!=me&&!me.done&&!q.done&&q.s>me.s}).length}
  o.step=function(){
    if(!o.run)return
    if(countdown){countdown--;return}
    time++
    riders.forEach(function(q,i){
      if(q.done)return
      var bend=centre(q.s+40)-centre(q.s)
      if(q.turbo)q.turbo--
      var speed=(i?q.pace+sin(time*.02+i*2)*.7:9.5+D*.45)+(q.turbo?5:0)+(q.air?4.5:0)
      q.v+=(speed-q.v)*.06
      q.s+=q.v
      if(i){
        // Rivals look for arrows and steer around buoys; better ones notice them earlier.
        var look=170+D*90+i*22,to=sin(time*.013+i*1.7)*WIDE*.6
        boosts.forEach(function(b){if(b[0]>q.s&&b[0]-q.s<look&&(b[0]*7+i*13)%10<4+D*2)to=b[1]})
        buoys.forEach(function(b){if(!b[2]&&b[0]>q.s&&b[0]-q.s<look*.7&&A(b[1]-to)<62)to=b[1]+(b[1]>0?-80:80)})
        q.x+=limit((to-q.x)*.07,-6,6)
      }else if(q.air){
        // In the air the slide moves away underneath; steering still works a little.
        q.x+=limit(target-q.x,-5,5)-(centre(q.s)-centre(q.s-q.v))*.55
        if(++q.air>42){
          q.air=0
          if(A(q.x)>WIDE+18){q.x=target=limit(q.x,-90,90);q.v=1;say('Poza zjeżdżalnią! Wracasz na tor.')}
          else {burst(512,560);say('Skrót!')}
          q.x=limit(q.x,-WIDE,WIDE)
          target=limit(target,-WIDE+20,WIDE-20)
        }
      }else{
        q.x+=limit(target-q.x,-13,13)-bend*.035
        if(A(q.x)>WIDE+8){q.air=1;sound('jump')}
      }
      if(!q.air)boosts.forEach(function(b){if(A(b[0]-q.s)<q.v&&A(b[1]-q.x)<48){q.turbo=30;if(!i)sound('point')}})
      if(!q.air)buoys.forEach(function(b){if(!b[2]&&A(b[0]-q.s)<q.v*.6+8&&A(b[1]-q.x)<40){b[2]=1;q.v*=.35;q.turbo=0;if(!i){burst(512,560);sound('lose')}}})
      if(q.s>=length)q.done=time
    })
    for(var j=1;j<6;j++){
      var q=riders[j]
      if(!me.air&&!q.done&&A(q.s-me.s)<40&&A(q.x-me.x)<44){
        var side=me.x<q.x?-1:1
        me.x+=side*7;target+=side*5;q.x-=side*9
        if(me.s>q.s)me.v+=.8
        else q.v-=1
      }
    }
    if(me.done){
      var p=place()
      o.penalty=M.min(2,p-1)
      if(p>3)say('Miejsce '+p+'. Potrzebujesz pierwszej trójki.')
      end(p<=3)
    }
  }
  o.draw=function(){
    o.info='Miejsce  '+place()+' / 6    '+M.min(100,F(me.s/length*100))+'%'
    box(0,72,1024,696,grad(72,696,worlds[L%4][0],worlds[L%4][1]))
    var view=centre(me.s)*.8
    function screen(s,x){return [512+(centre(s)-view)+x,560-(s-me.s)*.62]}
    for(var i=0;i<9;i++){
      var ty=(i*170+me.s*.62)%900-60
      dot((i*317)%2?70+i%3*40:950-i%3*50,ty,46,'#2d8a63');dot((i*317)%2?70+i%3*40:950-i%3*50,ty-8,30,'#46ad7c')
    }
    function ribbon(w,color){
      c.strokeStyle=color;c.lineWidth=w;c.lineJoin='round';c.beginPath()
      for(var s=me.s-360;s<=me.s+830;s+=40){var p=screen(s,0);if(s==me.s-360)c.moveTo(p[0],p[1]);else c.lineTo(p[0],p[1])}
      c.stroke()
    }
    ribbon(WIDE*2+62,'#f7fbff');ribbon(WIDE*2+34,'#ff8f6b');ribbon(WIDE*2+16,worlds[L%4][2])
    for(i=0;i<14;i++){
      var ws=F(me.s/90)*90-270+i*90,p=screen(ws,sin(i*3+F(me.s/90)*3)*110)
      box(p[0]-3,p[1]-20,6,34,'rgba(255,255,255,.45)',3)
    }
    if(length-me.s<830){p=screen(length,0);box(p[0]-WIDE,p[1]-12,WIDE*2,24,gold,4);txt('META',p[0],p[1],22,navy)}
    boosts.forEach(function(b){
      if(b[0]<me.s-340||b[0]>me.s+830)return
      var p=screen(b[0],b[1])
      arrow(p[0],p[1],-PI/2,gold,28)
    })
    buoys.forEach(function(b){
      if(b[2]||b[0]<me.s-340||b[0]>me.s+830)return
      var p=screen(b[0],b[1])
      dot(p[0],p[1],23,white);dot(p[0],p[1],17,red);dot(p[0],p[1],7,white)
    })
    riders.slice().sort(function(a,b){return b.s-a.s}).forEach(function(q){
      if(A(q.s-me.s)>830||q.s<me.s-340)return
      var p=screen(q.s,q.x),lift=q.air?sin(q.air/42*PI)*70:0
      if(lift)dot(p[0],p[1],20,'rgba(0,0,0,.25)')
      p[1]-=lift
      dot(p[0],p[1],30,q==me?'#fff':'#dfeaf5');dot(p[0],p[1],19,'#49c4f0')
      dot(p[0],p[1]+3,16,q.ink);dot(p[0],p[1]-9,10,'#ffd9b0')
      if(q==me)arrow(p[0],p[1]-50,PI/2,gold,13)
    })
    if(countdown&&o.run)txt(M.ceil(countdown/20),512,320,110,gold)
    if(!o.run)promptBar('Przesuń palcem, żeby zacząć wyścig')
  }
  o.hint=function(){say('Strzałki przyspieszają, czerwone boje zwalniają. Skok nad zakrętem to skrót, jeśli wylądujesz na torze.')}
}
