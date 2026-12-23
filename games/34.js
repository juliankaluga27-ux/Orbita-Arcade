games[34]=function(o){
  // solid [x,y,w,h]; drop [x,y,w,h,from,to]; spike [x,floor,w,from,to] (from<0: always up); crush [x,w,from,to]; door [x,floor]
  var rooms=[
    {solid:[[0,640,420,130],[540,640,484,130]],drop:[[420,640,120,130,395,540]],door:[[930,640]]},
    {solid:[[0,640,1024,130]],spike:[[340,640,50,-1,0],[575,640,50,440,640]],door:[[930,640]]},
    {solid:[[0,640,450,130],[560,640,464,130]],spike:[[250,640,50,780,1024]],door:[[930,640],[70,640]]},
    {solid:[[0,640,1024,130]],crush:[[290,100,215,390],[600,110,520,710]],spike:[[770,640,46,700,850]],door:[[950,640]]},
    {solid:[[0,640,230,130],[300,545,130,26],[510,450,130,26],[850,430,174,340]],drop:[[690,430,110,26,675,820]],door:[[950,430]]},
    {solid:[[0,640,200,130],[860,640,164,130]],drop:[[200,640,130,130,195,330],[330,640,130,130,325,460],[540,640,130,130,535,670],[670,640,190,130,700,860]],door:[[950,640]]},
    {solid:[[0,640,300,130],[380,640,300,130],[760,640,264,130]],spike:[[500,640,46,800,1024]],door:[[930,640],[90,640],[540,640]]},
    {solid:[[0,640,1024,130],[420,540,150,100]],spike:[[590,640,60,-1,0],[250,640,46,170,330]],crush:[[690,90,610,800]],door:[[930,640]]},
    {solid:[[0,640,190,130],[270,560,90,26],[600,470,100,26],[850,560,174,210]],drop:[[440,500,90,26,425,545]],spike:[[640,470,36,560,710]],door:[[950,560],[100,640]]},
    {solid:[[0,640,260,130],[350,640,330,130],[760,640,264,130]],drop:[[680,640,80,130,660,770]],spike:[[430,640,46,350,520],[850,640,44,770,900]],crush:[[560,80,480,650]],door:[[950,640],[60,640]]},
    // Second pack: saws, springs and rooms with swapped controls.
    {solid:[[0,640,1024,130]],saw:[[300,616,720,616,160]],door:[[950,640]]},
    {solid:[[0,640,300,130],[560,640,464,130]],spring:[[225,640,56]],spike:[[700,640,46,600,760]],door:[[950,640]]},
    {flip:1,solid:[[0,640,1024,130]],spike:[[400,640,50,-1,0],[620,640,46,520,700]],door:[[950,640]]},
    {solid:[[0,640,1024,130],[600,410,424,30]],spring:[[470,640,56]],saw:[[660,386,840,386,150]],door:[[960,410]]},
    {solid:[[0,640,220,130],[460,640,130,130],[820,640,204,130]],drop:[[220,640,240,130,300,460],[590,640,230,130,680,820]],saw:[[525,330,525,600,130]],door:[[950,640]]},
    {solid:[[0,640,1024,130]],crush:[[240,90,160,340],[460,90,380,560],[680,90,600,780]],door:[[930,640],[70,640],[930,640]]},
    {flip:1,solid:[[0,640,420,130],[520,640,504,130]],saw:[[600,616,860,616,140]],door:[[950,640],[80,640]]},
    {solid:[[0,640,1024,130],[330,470,150,26],[640,330,384,26]],spring:[[180,640,56],[400,470,56]],spike:[[760,330,40,-1,0]],door:[[960,330]]},
    {solid:[[0,640,1024,130]],saw:[[180,616,460,616,150],[560,616,840,616,130]],spike:[[490,640,40,-1,0]],door:[[950,640]]},
    {solid:[[0,640,260,130],[340,640,240,130],[850,640,174,130]],spring:[[500,640,56],[856,640,50]],drop:[[260,640,80,130,240,340]],saw:[[715,250,715,560,170]],crush:[[380,80,300,460]],door:[[950,640],[80,640]]}
  ]
  var room=rooms[L+D*10],drops=room.drop||[],spikes=room.spike||[],crushes=room.crush||[],deaths=0,facing=1,wait=0,saws=room.saw||[],springs=room.spring||[]
  // The state is plain data, so a test can search it for a way through every room.
  function fresh(){
    return {t:0,x:55,y:640,v:0,on:true,door:0,d:drops.map(function(){return 0}),s:spikes.map(function(q){return q[3]<0?99:0}),c:crushes.map(function(){return 0}),dead:false,won:false}
  }
  function copy(s){
    return {t:s.t,x:s.x,y:s.y,v:s.v,on:s.on,door:s.door,d:s.d.slice(),s:s.s.slice(),c:s.c.slice(),dead:s.dead,won:s.won}
  }
  function near(s,from,to){return s.x>=from&&s.x<=to}
  function advance(s,direction,jump){
    var i,q,old=s.y,oldX=s.x
    function blocks(fn){
      room.solid.forEach(fn)
      drops.forEach(function(q,i){if(s.d[i]<7)fn(q)})
    }
    s.t++
    if(room.flip)direction=-direction
    s.x=limit(s.x+direction*6.4,16,1008)
    blocks(function(q){
      if(s.y>q[1]+1&&s.y-40<q[1]+q[3]&&s.x+14>q[0]&&s.x-14<q[0]+q[2])s.x=oldX
    })
    if(jump&&s.on)s.v=-15.6
    s.y+=s.v+=.92
    s.on=false
    if(s.v>=0)blocks(function(q){
      if(s.x+14>q[0]&&s.x-14<q[0]+q[2]&&old<=q[1]+.01&&s.y>=q[1]){s.y=q[1];s.v=0;s.on=true}
    })
    for(i=0;i<springs.length;i++){q=springs[i];if(s.on&&s.y==q[1]&&s.x>q[0]&&s.x<q[0]+q[2]){s.v=-23;s.on=false}}
    for(i=0;i<saws.length;i++){q=sawAt(saws[i],s.t);if(dist(s.x-q[0],s.y-20-q[1])<38)s.dead=true}
    for(i=0;i<drops.length;i++){q=drops[i];if(s.d[i]||near(s,q[4],q[5])&&s.y<=q[1]+1)s.d[i]++}
    for(i=0;i<spikes.length;i++){
      q=spikes[i]
      if(s.s[i]||near(s,q[3],q[4]))s.s[i]++
      if(s.s[i]>8&&s.x+10>q[0]&&s.x-10<q[0]+q[2]&&s.y>q[1]-30&&s.y<=q[1]+4)s.dead=true
    }
    for(i=0;i<crushes.length;i++){
      q=crushes[i]
      if(s.c[i]||near(s,q[2],q[3]))s.c[i]++
      if(s.c[i]&&s.c[i]<34&&s.x+14>q[0]&&s.x-14<q[0]+q[1]&&crushY(s.c[i])>s.y-38)s.dead=true
    }
    if(s.y>800)s.dead=true
    var door=room.door[s.door]
    if(A(s.x-door[0])<(s.door<room.door.length-1?95:24)&&A(s.y-door[1])<60){
      if(s.door<room.door.length-1)s.door++
      else if(s.on)s.won=true
    }
    return s
  }
  function sawAt(q,t){
    var k=.5-cos(t/q[4]*TA)/2
    return [q[0]+(q[2]-q[0])*k,q[1]+(q[3]-q[1])*k]
  }
  function crushY(t){return M.min(640,84+t*t*1.5)}
  var s=fresh(),jump=false
  o.live=true
  if(room.flip)say('Uwaga: tutaj lewo to prawo!')
  o.sim={room:room,fresh:fresh,copy:copy,advance:advance}
  o.input=function(t,X){if(!t&&X>550)jump=true}
  o.step=function(){
    if(wait){if(!--wait){s=fresh();jump=false}return}
    var direction=0,door=s.door
    heldKeys().forEach(function(X){if(X<550)direction=X<163?-1:1})
    if(direction)facing=room.flip?-direction:direction
    if(jump&&s.on)sound('jump')
    advance(s,direction,jump)
    if(jump&&!s.on)jump=false
    if(s.door!=door)say('Drzwi uciekły!')
    if(s.dead){
      deaths++
      burst(s.x,M.min(740,s.y-20))
      sound('lose')
      wait=22
    }else if(s.won){
      o.penalty=deaths>12?2:deaths>4?1:0
      end(true)
    }
  }
  o.hint=function(){
    o.help=true
    say('Kropki pokazują miejsca, w których czają się pułapki.')
  }
  o.draw=function(){
    o.info='Próba  '+(deaths+1)
    box(0,72,1024,696,D?grad(72,696,'#123b44','#2f6b5f'):grad(72,696,'#2b2350','#5a3a6e'))
    for(var i=0;i<18;i++)box(i%6*180+(F(i/6)%2)*80-40,110+F(i/6)*170,120,70,'rgba(255,255,255,.035)',8)
    room.door.forEach(function(q,i){
      if(i!=s.door)return
      box(q[0]-27,q[1]-78,54,78,'#7a4a25',10,gold)
      dot(q[0]+13,q[1]-36,5,gold)
      dot(q[0],q[1]-92,8,mint)
    })
    function brick(q,shift){
      box(q[0],q[1]+shift,q[2],q[3],D?'#4d7f79':'#8d5b86',3)
      box(q[0],q[1]+shift,q[2],9,D?'#9fe0c8':'#d49ac0',2)
    }
    spikes.forEach(function(q,i){
      var h=M.min(30,M.max(0,s.s[i]-4)*7)
      for(var x=q[0];h&&x<q[0]+q[2]-6;x+=16){
        c.fillStyle='#e8eef7';c.beginPath();c.moveTo(x,q[1]);c.lineTo(x+8,q[1]-h);c.lineTo(x+16,q[1]);c.fill()
      }
      if(o.help)dot(q[0]+q[2]/2,q[1]+22,7,red)
    })
    room.solid.forEach(function(q){brick(q,0)})
    drops.forEach(function(q,i){
      var t=s.d[i]
      if(t<40)brick(q,t<7?t%2*3:(t-7)*(t-7)*1.4)
      if(o.help)dot(q[0]+q[2]/2,q[1]+22,7,gold)
    })
    crushes.forEach(function(q,i){
      var t=s.c[i],y=!t?84:t<34?crushY(t):M.max(84,640-(t-34)*20)
      box(q[0],72,q[1],y-72,'#4b5568',3,'#1c2436')
      if(t){box(q[0],y-24,q[1],24,red,4)}
      if(o.help)dot(q[0]+q[1]/2,664,7,mint)
    })
    springs.forEach(function(q){box(q[0],q[1]-12,q[2],12,gold,5,navy)})
    saws.forEach(function(q){
      line(q[0],q[1],q[2],q[3],'rgba(255,255,255,.18)',4)
      var p=sawAt(q,s.t)
      for(var k=0;k<8;k++)dot(p[0]+cos(k*TA/8+tick*.2)*22,p[1]+sin(k*TA/8+tick*.2)*22,6,'#dfe7f2')
      dot(p[0],p[1],21,'#aeb9ca');dot(p[0],p[1],7,navy)
    })
    if(room.flip)txt('LEWO ⇄ PRAWO'.replace('⇄','/'),512,120,24,'rgba(255,255,255,.55)')
    if(!wait){
      var x=s.x,y=s.y
      box(x-14,y-34,28,30,'#ffd27a',9,'#5e3d1d')
      dot(x+facing*5,y-22,4,navy)
      line(x,y-34,x,y-42,'#5e3d1d',3);dot(x,y-44,5,mint)
      box(x-12,y-6,9,6,navy,2);box(x+3,y-6,9,6,navy,2)
    }
    paintPads(touchPanel[34])
  }
}
