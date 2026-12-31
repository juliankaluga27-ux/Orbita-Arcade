games[78]=function(o){
  // # wall, ~ water, : sand, S start, H hole, < > ^ v slopes. A mover is [x, y, width, height, distance x, distance y, period].
  var holes=[
    ['...............|...............|...............|...............|...............|...............|..S.........H..|...............|...............|...............|...............|...............|...............',[]],
    ['...............|...............|...............|.......#.......|.......#.......|.......#.......|..S....#....H..|.......#.......|.......#.......|.......#.......|...............|...............|...............',[]],
    ['...............|............H..|...............|...............|########.......|########.......|...............|...............|...............|.......########|...............|..S............|...............',[]],
    ['...............|...............|.....~~~~~.....|.....~~~~~.....|.....~~~~~.....|.....~~~~~.....|..S..~~~~~..H..|.....~~~~~.....|.....~~~~~.....|...............|...............|...............|...............',[]],
    ['...............|...............|...............|.....::::......|....::::::.....|....::::::.....|..S.::::::..H..|....::::::.....|....::::::.....|.....::::......|...............|...............|...............',[]],
    ['###############|#.............#|#.............#|#..#######....#|#..#.....#....#|#..#..H..#....#|#..#.....#....#|#..###.###....#|#.............#|#.............#|#...S.........#|#.............#|###############',[]],
    ['...............|...............|...............|...............|...............|...............|..S.........H..|...............|...............|...............|...............|...............|...............',[[7,2,.7,4,0,5,120]]],
    ['...............|............H..|...............|......>>>......|......>>>......|......>>>......|......>>>......|......>>>......|......>>>......|...............|..S............|...............|...............',[]],
    ['#######........|......#........|......#.....H..|..S...#........|......#........|......#..######|...............|...............|######.........|.....#..#######|.....#.........|.....#.........|...............',[]],
    ['...............|.......~~~.....|..H....~~~.....|.......~~~.....|...#####~~.....|........~~.....|........~~.....|........~~.....|........~~.....|...............|...............|..S............|...............',[]],
    ['...............|.vvv...........|.vvv.......H...|.vvv...........|.......####....|.......#.......|..S....#.......|.......#..^^^..|.......#..^^^..|.......#..^^^..|...............|...............|...............',[]],
    ['...............|...............|...............|.....#...#.....|.....#...#.....|.....#...#.....|..S..#...#..H..|.....#...#.....|.....#...#.....|.....#...#.....|...............|...............|...............',[[7,1,.7,3,0,8,150]]],
    ['~~~~~~~~~~~~~~~|~.............~|~.............~|~..~~~~~~~....~|~..~~~~~~~....~|~......H.~....~|~........~....~|~..~~~~~~~....~|~.............~|~.............~|~....S........~|~.............~|~~~~~~~~~~~~~~~',[]],
    ['...............|..S............|...............|#########......|...............|.......:::.....|......:::::....|.......:::.....|......#########|...............|...............|............H..|...............',[[2,5.2,3,.6,4,0,140]]],
    ['.......#.......|.......#.......|..S....#....H..|.......#.......|...............|...<<<<<<<<<...|...<<<<<<<<<...|...............|...............|.......#.......|.......#.......|.......#.......|.......#.......',[]],
    ['...............|...#.....#.....|...............|......#.....#..|...............|...#.....#.....|..S.........H..|......#.....#..|...............|...#.....#.....|...............|......#.....#..|...............',[[9,3,.6,2,0,6,110]]],
    ['###############|#.....#.......#|#..S..#...H...#|#.....#.......#|#.....#.......#|#.....#####.###|#.............#|#.............#|#...~~~~~~....#|#...~~~~~~....#|#.............#|#.............#|###############',[[10.8,5,1.4,.6,-1.6,0,90]]],
    ['...............|............H..|..........^^^^^|..........^^^^^|...............|~~~~~~~~~~.....|...............|...............|.....~~~~~~~~~~|...............|...............|..S............|...............',[]],
    ['...............|...:::...:::...|...:::...:::...|...............|......###......|......###......|..S...###...H..|......###......|......###......|...............|...:::...:::...|...:::...:::...|...............',[[3.6,2,.6,3,0,6,100],[10.8,8,.6,3,0,-6,100]]],
    ['###############|#.............#|#..S..........#|#.............#|#########.....#|#.......~.....#|#.............#|#.....#########|#.............#|#.....~.......#|#########.....#|#..........H..#|###############',[[5,5,.7,2,4,0,130]]]
  ],pars=[2,2,3,3,3,3,2,3,3,3,3,3,4,5,3,3,4,4,3,5]
  var C=50,X=137,Y=88,N=15,k=L%20,map=holes[k][0].replace(/\|/g,''),movers=holes[k][1],par=pars[k],ball,hole,start,last,strokes=0,drag=null,sinking=0,clock=0,tip=null,fell=0
  o.live=true
  function mid(q){var i=map.indexOf(q);return {x:X+(i%N+.5)*C,y:Y+(F(i/N)+.5)*C}}
  start=mid('S');hole=mid('H')
  ball={x:start.x,y:start.y,u:0,v:0}
  last={x:ball.x,y:ball.y}
  function tile(x,y){var i=F((x-X)/C),j=F((y-Y)/C);return i<0||j<0||i>=N||j>=13?'#':map.charAt(j*N+i)}
  function moverAt(m,t){var s=(1-cos(t*TA/m[6]))/2;return {x:X+(m[0]+m[4]*s)*C,y:Y+(m[1]+m[5]*s)*C,w:m[2]*C,h:m[3]*C}}
  // One small step; returns 1 in the hole, 2 in the water.
  function roll(q,t){
    var ground=tile(q.x,q.y),rub=ground==':'?.955:.9915,slope={'>':[1,0],'<':[-1,0],'^':[0,-1],'v':[0,1]}[ground]
    q.u*=rub;q.v*=rub
    if(slope){q.u+=slope[0]*.035;q.v+=slope[1]*.035}
    q.x+=q.u;q.y+=q.v
    var i=F((q.x-X)/C),j=F((q.y-Y)/C),r=10
    function bump(x,y,w,h,mu,mv){
      var nx=limit(q.x,x,x+w),ny=limit(q.y,y,y+h),dx=q.x-nx,dy=q.y-ny,d=dist(dx,dy)
      if(d>=r)return
      if(!d){dx=q.x-(x+w/2);dy=q.y-(y+h/2);if(A(dx)/w>A(dy)/h){dx=dx<0?-1:1;dy=0;nx=dx<0?x:x+w;ny=q.y}else{dy=dy<0?-1:1;dx=0;ny=dy<0?y:y+h;nx=q.x}d=1}
      dx/=d;dy/=d
      q.x=nx+dx*r;q.y=ny+dy*r
      var s=(q.u-(mu||0))*dx+(q.v-(mv||0))*dy
      if(s<0){q.u-=1.78*s*dx;q.v-=1.78*s*dy}
    }
    // Neighbouring tiles first, corners last, so a flat wall has no seams.
    ;[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(d){
      var a=i+d[0],b=j+d[1],x=X+a*C,y=Y+b*C
      if(tile(x+5,y+5)=='#')bump(x,y,C,C)
    })
    movers.forEach(function(m){var p=moverAt(m,t),n=moverAt(m,t+.25);bump(p.x,p.y,p.w,p.h,n.x-p.x,n.y-p.y)})
    if(tile(q.x,q.y)=='~')return 2
    var d=dist(q.x-hole.x,q.y-hole.y),speed=dist(q.u,q.v)
    if(d<13&&speed<2.6)return 1
    if(d<17&&speed<2.6){q.u+=(hole.x-q.x)*.03;q.v+=(hole.y-q.y)*.03}
    if(speed<.05&&!slope){q.u=q.v=0}
    return 0
  }
  function still(q){return !q.u&&!q.v}
  o.probe=function(){return {ball:ball,hole:hole,still:still(ball)&&!sinking&&!fell,strokes:strokes,par:par,map:map,clock:clock,C:C,X:X,Y:Y}}
  // Where a stroke ends, without playing it. Used by hints and by the test that finds the par.
  o.simulate=function(q,a,power,t){
    q={x:q.x,y:q.y,u:cos(a)*power,v:sin(a)*power}
    for(var n=0;n<2400;n++){
      t+=.25
      var e=roll(q,t)
      if(e)return {end:e,x:q.x,y:q.y}
      if(still(q))break
    }
    return {end:0,x:q.x,y:q.y}
  }
  // Distance to the hole around walls and water, field by field.
  var way=null
  o.distance=function(q){
    if(!way){
      var h=map.indexOf('H'),list=[h]
      way={};way[h]=0
      while(list.length){
        var i=list.shift()
        ;[1,-1,N,-N].forEach(function(d){
          var j=i+d
          if(j<0||j>=N*13||(d==1&&j%N==0)||(d==-1&&i%N==0)||way[j]!==undefined||'#~'.indexOf(map.charAt(j))>=0)return
          way[j]=way[i]+1
          list.push(j)
        })
      }
    }
    var w=way[F((q.y-Y)/C)*N+F((q.x-X)/C)]
    return (w===undefined?99:w)*C+dist(q.x-hole.x,q.y-hole.y)*.2
  }
  o.shoot=function(a,power){
    if(!still(ball)||sinking||fell)return false
    last={x:ball.x,y:ball.y}
    ball.u=cos(a)*power;ball.v=sin(a)*power
    strokes++
    tip=null
    sound('jump')
    return true
  }
  o.keep=function(){return still(ball)&&!sinking&&!fell?{ball:ball,strokes:strokes}:null}
  o.restore=function(q){ball=q.ball;strokes=q.strokes}
  o.step=function(){
    if(sinking){if(!--sinking){o.penalty=M.max(0,M.min(2,strokes-par));o.result=strokes==1?'Jednym uderzeniem!':strokes<par?'Świetny dołek!':undefined;end(true)}return}
    if(fell){if(!--fell){ball={x:last.x,y:last.y,u:0,v:0}}clock++;return}
    for(var n=0;n<4;n++){
      if(still(ball)&&!movers.length)break
      var e=roll(ball,clock+n*.25)
      if(e==1){ball={x:hole.x,y:hole.y,u:0,v:0};sinking=22;burst(hole.x,hole.y);break}
      if(e==2){fell=26;strokes++;say('Woda! Dodatkowe uderzenie.');sound('lose');break}
    }
    clock++
    if(!sinking&&!fell&&still(ball)&&strokes>=par+6){o.result='Za dużo uderzeń';end(false)}
  }
  o.input=function(t,x,y){
    if(!still(ball)||sinking||fell){drag=null;return}
    if(!t){drag=[x,y,x,y];return}
    if(!drag)return
    drag[2]=x;drag[3]=y
    if(t==2){
      var dx=drag[0]-x,dy=drag[1]-y,d=dist(dx,dy)
      drag=null
      if(d>16)o.shoot(M.atan2(dy,dx),M.min(1,d/210)*6.2)
    }
  }
  o.advice=function(q,t){
    var best=null
    for(var a=0;a<48;a++)for(var p=1;p<5;p++){
      var e=o.simulate(q,a*TA/48,p*1.5,t),z=e.end==1?-1e4+p:e.end==2?1e5:o.distance(e)
      if(!best||z<best[0])best=[z,a*TA/48,p*1.5]
    }
    // A closer look around the best direction.
    var a0=best[1],p0=best[2]
    for(a=-3;a<4;a++)for(p=-2;p<3;p++){
      var s=limit(p0+p*.35,.4,6.2)
      e=o.simulate(q,a0+a*.03,s,t);z=e.end==1?-1e4+s:e.end==2?1e5:o.distance(e)
      if(z<best[0])best=[z,a0+a*.03,s]
    }
    return best
  }
  o.hint=function(){if(still(ball)&&!sinking&&!fell)tip=o.advice(ball,clock)}
  function pointer(a,power,color){
    var n=power/6.2*150+20
    for(var i=1;i<9;i++)dot(ball.x+cos(a)*n*i/9,ball.y+sin(a)*n*i/9,4,color)
    arrow(ball.x+cos(a)*n,ball.y+sin(a)*n,a,color,12)
  }
  o.draw=function(){
    o.info='Uderzenia  '+strokes+'    Norma '+par
    box(X-14,Y-12,N*C+28,13*C+24,'#6b4a35',16)
    for(var i=0;i<N*13;i++){
      var x=X+i%N*C,y=Y+F(i/N)*C,q=map.charAt(i)
      c.fillStyle=q=='#'?'#8a5a33':q=='~'?'#3f8fe0':q==':'?'#ecd59a':(i%N+F(i/N))%2?'#4fb868':'#49af61'
      c.fillRect(x,y,C+.5,C+.5)
      if(q=='#'){c.fillStyle='#a8713f';c.fillRect(x+3,y+3,C-6,C-14)}
      if(q=='~')line(x+10,y+16+sin((tick+i*9)/12)*4,x+34,y+16+sin((tick+i*9)/12)*4,'rgba(255,255,255,.4)',3)
      if('<>^v'.indexOf(q)>=0)arrow(x+C/2,y+C/2,{'>':0,'<':PI,'^':-PI/2,'v':PI/2}[q],'rgba(255,255,255,'+(.25+.2*sin(tick/8))+')',12)
    }
    dot(hole.x,hole.y,17,'#1d3b26')
    line(hole.x,hole.y,hole.x,hole.y-46,white,4)
    c.fillStyle=red;c.beginPath();c.moveTo(hole.x,hole.y-48);c.lineTo(hole.x+28,hole.y-38);c.lineTo(hole.x,hole.y-27);c.fill()
    movers.forEach(function(m){var p=moverAt(m,clock);box(p.x,p.y,p.w,p.h,'#d9534f',6,'#fff')})
    var s=sinking?sinking/22:fell?fell/26:1
    dot(ball.x+2,ball.y+4,10*s,'rgba(0,0,0,.3)');dot(ball.x,ball.y,10*s,white)
    if(drag){var dx=drag[0]-drag[2],dy=drag[1]-drag[3],d=dist(dx,dy);if(d>16)pointer(M.atan2(dy,dx),M.min(1,d/210)*6.2,white)}
    else if(tip)pointer(tip[1],tip[2],gold)
    if(!strokes&&!drag&&!tip)txt('Odciągnij palec i puść, żeby uderzyć',512,Y+12.3*C,21,white)
  }
}
