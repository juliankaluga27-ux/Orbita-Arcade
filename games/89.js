// A first-person maze: find the keys, solve the plates, collect treasure and avoid the robots.
games[89]=function(o,k){
  var S=open3d(),level=L+D*10,N=9+F(level/3)*2,R1=dice(8900+level*31),cells=[],i,j
  o.live=true
  if(!S){o.draw=function(){txt('Ta przeglądarka nie ma grafiki 3D, więc gry się nie uruchomią.',512,380,24,white,'center',740)};return}
  S.clean()
  if(N>25)N=25
  function at(x,y){return x<0||y<0||x>=N||y>=N?1:cells[y*N+x]}
  // 0 floor, 1 wall. A perfect maze with some extra openings, so that robots can be passed.
  cells=seq(N*N,function(){return 1})
  ;(function(){
    var stack=[[1,1]]
    cells[N+1]=0
    while(stack.length){
      var q=stack[stack.length-1],open=[[2,0],[-2,0],[0,2],[0,-2]].filter(function(d){var x=q[0]+d[0],y=q[1]+d[1];return x>0&&y>0&&x<N-1&&y<N-1&&cells[y*N+x]})
      if(!open.length){stack.pop();continue}
      var d=open[R1(open.length)]
      cells[(q[1]+d[1]/2)*N+q[0]+d[0]/2]=0
      cells[(q[1]+d[1])*N+q[0]+d[0]]=0
      stack.push([q[0]+d[0],q[1]+d[1]])
    }
    for(var n=0;n<N;n++){var x=1+R1(N-2),y=1+R1(N-2);if(cells[y*N+x]&&(!at(x-1,y)&&!at(x+1,y)&&at(x,y-1)&&at(x,y+1)||!at(x,y-1)&&!at(x,y+1)&&at(x-1,y)&&at(x+1,y)))cells[y*N+x]=0}
  })()
  // Distances from a field, as if the listed fields were walls.
  function spread(from,walls){
    var far=seq(N*N,function(){return -1}),list=[from]
    far[from]=0
    for(var n=0;n<list.length;n++)[1,-1,N,-N].forEach(function(d){var q=list[n]+d;if(!cells[q]&&far[q]<0&&!(walls&&walls[q])){far[q]=far[list[n]]+1;list.push(q)}})
    return far
  }
  var startAt=N+1,far=spread(startAt),exit=startAt
  // The exit is the furthest blind alley, because its gate closes the whole field.
  far.forEach(function(v,i){if(v>far[exit]&&[1,-1,N,-N].filter(function(s){return !cells[i+s]}).length==1)exit=i})
  function wayTo(goal,from){var d=spread(from),out=[goal];while(out[0]!=from){var q=out[0],n=[1,-1,N,-N].filter(function(s){return d[q+s]==d[q]-1})[0];out.unshift(q+n)}return out}
  var colors=['#ff5a5a','#4aa8ff','#ffd24a'],doors={},keys=[],main=wayTo(exit,startAt),count=level<2?1:level<8?2:3
  // A door cuts the way; its key lies on the near side. Loops around a door are walled up.
  for(i=0;i<count;i++){
    var spot=main[F(main.length*(i+1)/(count+1))+(i?0:1)],blocked={}
    Object.keys(doors).forEach(function(q){blocked[q]=1})
    blocked[spot]=1
    var guard=0
    while(spread(startAt,blocked)[exit]>=0&&guard++<40){
      // Close the extra opening that leads around.
      var near=spread(startAt,blocked),path=[exit],q0
      while(near[path[0]]>0){q0=path[0];path.unshift(q0+[1,-1,N,-N].filter(function(s){return near[q0+s]==near[q0]-1})[0])}
      var cut=path.filter(function(q){return main.indexOf(q)<0})
      if(!cut.length)break
      cells[cut[F(cut.length/2)]]=1
    }
    doors[spot]={k:i,open:0}
  }
  function region(n){var w={};Object.keys(doors).forEach(function(q){if(doors[q].k>=n)w[q]=1});return spread(startAt,w)}
  function pick(reach,least){
    var list=reach.map(function(v,i){return v>=least&&taken.indexOf(i)<0&&i!=exit&&main.indexOf(i)<0?i:-1}).filter(function(v){return v>=0})
    if(!list.length)list=reach.map(function(v,i){return v>0&&taken.indexOf(i)<0&&i!=exit&&!doors[i]?i:-1}).filter(function(v){return v>=0})
    var best=list[R1(list.length)]
    taken.push(best)
    return best
  }
  // Plates never stand in the only way anywhere, so nobody has to step on a wrong one.
  var plateAt={}
  function corner(){
    var all=region(count),list=shuffled(seq(N*N,function(i){return i}).filter(function(i){return all[i]>0&&taken.indexOf(i)<0&&i!=exit&&!doors[i]}))
    for(var n=0;n<list.length;n++){
      var fine=true
      for(var d=0;d<=count&&fine;d++){
        var w={},open=region(d)
        Object.keys(doors).forEach(function(q){if(doors[q].k>=d)w[q]=1})
        Object.keys(plateAt).forEach(function(q){w[q]=1});w[list[n]]=1
        var kept=spread(startAt,w)
        fine=open.every(function(v,i){return v<0||kept[i]>=0||w[i]&&[1,-1,N,-N].some(function(s){return kept[i+s]>=0})})
      }
      if(fine){plateAt[list[n]]=1;taken.push(list[n]);return list[n]}
    }
    return pick(spread(startAt),2)
  }
  function shuffled(list){for(var i=list.length-1;i>0;i--){var j=R1(i+1),q=list[i];list[i]=list[j];list[j]=q}return list}
  var taken=[startAt]
  for(i=0;i<count;i++)keys.push({at:pick(region(i),3),k:i,got:0})
  // Plates must be stepped on in order; they open the exit gate.
  var plates=level<3?[]:seq(level<12?3:4,function(n){return {at:corner(),n:n,on:0}}),gems=seq(4+F(level/4),function(){return {at:pick(spread(startAt),2),got:0}})
  var robots=seq(level<1?0:M.min(7,1+F(level/3)),function(n){
    var from=pick(spread(startAt),F(N*.7)),loop=[from],steps=4+R1(5)
    while(loop.length<steps){var q=loop[loop.length-1],next=[1,-1,N,-N].map(function(d){return q+d}).filter(function(p){return !cells[p]&&!doors[p]&&loop.indexOf(p)<0&&p!=startAt});if(!next.length)break;loop.push(next[R1(next.length)])}
    return {way:loop,i:0,d:1,x:loop[0]%N+.5,z:F(loop[0]/N)+.5,a:0,stun:0,see:0,chase:0}
  })
  var me={x:1.5,z:1.5,a:at(2,1)?0:PI/2,p:0,bob:0},hearts=3,stuns=2+F(level/6),hurt=0,flash=0,nextPlate=0,stick=thumbStick(),look=null,seen={},tipWay=null,hadHits=0,won=0
  var wall=new Solid(),looks=[['#8a7a68','#5d5147','#2a2622'],['#5f7f92','#40566a','#1c2833'],['#7a6a99','#544872','#211b33']][D],wc=looks.map(rgb)
  function shade(k,s){return k.map(function(v){return v*s})}
  for(j=0;j<N;j++)for(i=0;i<N;i++){
    var v=.86+((i*7+j*13)%5)*.05
    if(cells[j*N+i]){
      // Two rows of stones on each visible side.
      [[0,-1],[0,1],[-1,0],[1,0]].forEach(function(d){
        if(at(i+d[0],j+d[1]))return
        for(var row=0;row<3;row++)for(var s=0;s<2;s++){
          var a=s/2,b=(s+1)/2-.02,y0=row*.34,y1=row*.34+.32,t=v*(.85+((i*3+j*5+row*7+s*11)%7)*.05),k=shade(wc[0],t),e=.985
          function pt(u,y){return d[0]?[i+(d[0]>0?e:1-e),y,j+u]:[i+u,y,j+(d[1]>0?e:1-e)]}
          wall.quad(pt(a,y0),pt(b,y0),pt(b,y1),pt(a,y1),k)
        }
        function base(u,y){return d[0]?[i+(d[0]>0?.975:.025),y,j+u]:[i+u,y,j+(d[1]>0?.975:.025)]}
        wall.quad(base(0,0),base(1,0),base(1,1.02),base(0,1.02),shade(wc[0],.45))
      })
    }else{
      wall.quad([i+.02,0,j+.02],[i+.98,0,j+.02],[i+.98,0,j+.98],[i+.02,0,j+.98],shade(wc[1],v))
      wall.quad([i,-.01,j],[i+1,-.01,j],[i+1,-.01,j+1],[i,-.01,j+1],shade(wc[1],.5))
      wall.quad([i,1.02,j],[i+1,1.02,j],[i+1,1.02,j+1],[i,1.02,j+1],shade(wc[2],v))
      if((i*5+j*3)%11==0)wall.box(i+.5,.99,j+.5,.22,.05,.22,'#ffe6a8',1)
    }
  }
  var wallMesh=S.mesh(wall),keyMesh=S.mesh(new Solid().box(0,0,0,.05,.26,.05,[1,1,1],.5).box(.06,-.1,0,.09,.04,.05,[1,1,1],.5).box(.05,-.03,0,.07,.04,.05,[1,1,1],.5).box(0,.17,0,.17,.13,.06,[1,1,1],.5)),
    gemMesh=S.mesh(new Solid().cone(0,0,0,.1,.13,'#7dffe0',6).cone(0,0,0,.1,-.13,'#2fc8b0',6)),
    doorMesh=S.mesh(new Solid().box(0,.5,0,.98,1,.14,[.62,.62,.62]).box(0,.5,0,.7,.1,.18,[1,1,1],.6).box(.32,.48,0,.1,.16,.2,[1,1,1],.8)),
    gateMesh=S.mesh((function(){var q=new Solid();for(var n=-2;n<3;n++)q.box(n*.2,.5,0,.05,1,.05,'#c8d2dd');return q.box(0,.75,0,.95,.05,.07,'#c8d2dd').box(0,.25,0,.95,.05,.07,'#c8d2dd')})()),
    exitMesh=S.mesh(new Solid().box(0,.012,0,.8,.02,.8,'#55efd1',1).box(-.42,.5,0,.07,1,.3,'#55efd1',.7).box(.42,.5,0,.07,1,.3,'#55efd1',.7)),
    plateMesh=S.mesh(new Solid().box(0,.02,0,.6,.04,.6,[1,1,1],.35)),
    robotMesh=S.mesh(new Solid().box(0,.3,0,.34,.34,.26,'#b6c2d2').box(0,.56,0,.26,.18,.22,'#d9e2ee').box(0,.57,.115,.2,.06,.02,[1,.25,.2],1).box(-.2,.3,0,.06,.26,.1,'#7e8ca0').box(.2,.3,0,.06,.26,.1,'#7e8ca0').cone(0,0,0,.18,.13,'#56637a',8,.14).box(0,.7,0,.02,.12,.02,'#56637a').box(0,.77,0,.05,.05,.05,'#ffcf50',1))
  function solid(x,z){var q=F(z)*N+F(x);return at(F(x),F(z))||doors[q]&&!doors[q].open||q==exit&&gateShut()}
  function gateShut(){return nextPlate<plates.length}
  function free(x,z){return !solid(x-.2,z-.2)&&!solid(x+.2,z-.2)&&!solid(x-.2,z+.2)&&!solid(x+.2,z+.2)}
  function sees(r){
    var dx=me.x-r.x,dz=me.z-r.z,d=dist(dx,dz)
    if(d>6)return false
    for(var n=1;n<d*5;n++)if(solid(r.x+dx*n/(d*5),r.z+dz*n/(d*5)))return false
    return d<1.2||cos(M.atan2(dx,dz)-r.a)>.55
  }
  o.stun=function(){
    if(!stuns)return say('Nie masz już impulsów.')
    stuns--
    flash=8
    var hit=0
    robots.forEach(function(r){if(dist(r.x-me.x,r.z-me.z)<4.5){r.stun=170;r.chase=0;hit++}})
    sound('jump')
    if(!hit)say('W pobliżu nie ma robota.')
  }
  // Caught online: back to the start, but keys and opened doors stay.
  o.netFail=function(){hearts=3;me.x=me.z=1.5;hurt=60;say(both('Złapany! Wracasz na start.','Caught! Back to the start.'))}
  o.probe=function(){return {me:me,keys:keys,doors:doors,plates:plates,gems:gems,robots:robots,exit:exit,N:N,cells:cells,spread:spread,next:nextPlate,hearts:hearts,start:startAt}}
  o.goal=function(){
    // The next thing that can be reached: a key, a plate in order, or the exit.
    var shut={}
    Object.keys(doors).forEach(function(q){if(!doors[q].open&&!keys[doors[q].k].got)shut[q]=1})
    var reach=spread(F(me.z)*N+F(me.x),shut),q=keys.filter(function(q){return !q.got&&reach[q.at]>=0})[0]
    if(q)return [q.at,reach]
    if(gateShut()&&reach[plates[nextPlate].at]>=0)return [plates[nextPlate].at,reach]
    return [exit,reach]
  }
  o.walk=function(f,s,turn){
    me.a+=turn
    var dx=(sin(me.a)*f+cos(me.a)*s)*.062,dz=(cos(me.a)*f-sin(me.a)*s)*.062
    if(free(me.x+dx,me.z))me.x+=dx
    if(free(me.x,me.z+dz))me.z+=dz
    if(f||s)me.bob+=.28
  }
  o.step=function(){
    var q,i
    if(won)return
    if(hurt)hurt--
    if(flash)flash--
    o.walk(-stick.y,stick.x*.8,0)
    if(o.net){
      if(tick%15==0){var way=o.toExit||(o.toExit=spread(exit));o.far=M.max(o.far||1,way[startAt]);live.mine={p:limit(100-way[F(me.z)*N+F(me.x)]/o.far*100,0,99)}}
      o.net.live({x:R(me.x*100)/100,z:R(me.z*100)/100,a:R(me.a*100)/100,p:live.mine?R(live.mine.p):0})
    }
    q=F(me.z)*N+F(me.x)
    for(var y=-1;y<2;y++)for(var x=-1;x<2;x++)seen[q+y*N+x]=1
    keys.forEach(function(w){if(!w.got&&w.at==q){w.got=1;sound('win');say('Masz klucz. Otworzy drzwi w tym samym kolorze.')}})
    gems.forEach(function(w){if(!w.got&&w.at==q){w.got=1;sound('point')}})
    Object.keys(doors).forEach(function(p){var d=doors[p];if(!d.open&&keys[d.k].got&&dist(p%N+.5-me.x,F(p/N)+.5-me.z)<1.25){d.open=1;sound('jump')}})
    plates.forEach(function(w){
      if(w.at!=q)return w.last=0
      if(w.last)return
      w.last=1
      if(w.n==nextPlate){w.on=1;nextPlate++;sound('point');say(gateShut()?'Dobra płyta. Szukaj następnej.':'Brama do wyjścia jest otwarta!')}
      else if(w.n>nextPlate){nextPlate=0;plates.forEach(function(u){u.on=0});sound('lose');say('Zła kolejność. Zacznij od płyty z jedną kropką.')}
    })
    robots.forEach(function(r){
      if(r.stun){r.stun--;return}
      var see=sees(r)
      if(see){r.see++;if(r.see>12)r.chase=70}else{r.see=0;if(r.chase)r.chase--}
      var tx,tz,speed=.022+level*.0004
      if(r.chase){
        speed=.04+level*.0004
        if(see||dist(r.x-me.x,r.z-me.z)<1){tx=me.x;tz=me.z}
        else{
          var d=spread(q),here=F(r.z)*N+F(r.x),n=[1,-1,N,-N].filter(function(s){return d[here+s]>=0&&d[here+s]<d[here]&&!solid((here+s)%N+.5,F((here+s)/N)+.5)})[0]
          if(n===undefined){r.chase=0;return}
          tx=(here+n)%N+.5;tz=F((here+n)/N)+.5
        }
        r.lost=1
      }else{
        var goal=r.way[r.i]
        if(r.lost){
          // Back to the patrol by the shortest way.
          var back=spread(goal),now=F(r.z)*N+F(r.x)
          if(now==goal)r.lost=0
          else{var m=[1,-1,N,-N].filter(function(s){return back[now+s]>=0&&back[now+s]<back[now]})[0];if(m!==undefined)goal=now+m}
        }
        tx=goal%N+.5;tz=F(goal/N)+.5
        if(!r.lost&&dist(tx-r.x,tz-r.z)<.05){if(r.i+r.d<0||r.i+r.d>=r.way.length)r.d=-r.d;if(r.way.length>1)r.i+=r.d}
      }
      var ux=tx-r.x,uz=tz-r.z,l=dist(ux,uz)
      if(l>.01){
        var want=M.atan2(ux,uz),turn=M.atan2(sin(want-r.a),cos(want-r.a))
        r.a+=limit(turn,-.13,.13)
        if(A(turn)<.9){r.x+=ux/l*M.min(speed,l);r.z+=uz/l*M.min(speed,l)}
      }
      if(dist(r.x-me.x,r.z-me.z)<.45&&!hurt){
        hearts--;hadHits++
        hurt=50
        r.stun=80
        r.chase=0
        sound('lose')
        if(!hearts)end(false)
      }
    })
    if(mode!='play')return
    if(q==exit&&!gateShut()){won=1;o.penalty=(hadHits?1:0)+(gems.every(function(w){return w.got})?0:1);if(o.penalty>2)o.penalty=2;end(true)}
  }
  o.input=function(t,x,y,a,k){
    if(t==0){if(x<512&&y>200)stick.down(k,x,y);else look={k:k,x:x,y:y};return}
    if(stick.id===k){if(t==1)stick.move(k,x,y);else stick.up(k);return}
    if(look&&look.k===k){me.a+=(x-look.x)*.0065;me.p=limit(me.p-(y-look.y)*.004,-.6,.6);look.x=x;look.y=y;if(t==2)look=null}
  }
  o.cancelInput=function(){stick.id=null;stick.x=stick.y=0;look=null}
  o.hint=function(){var q=o.goal();var p=q[0],r=q[1],out=[p];while(r[out[0]]>1){var h=out[0];out.unshift(h+[1,-1,N,-N].filter(function(s){return r[h+s]==r[h]-1})[0])}tipWay=out;say('Mapa pokazuje drogę do następnego celu.')}
  o.draw=function(){
    var E=extra(),z=size3d(),eye=.52+sin(me.bob)*.012,w=frame3d()
    o.info=duo('Skarby  ','Gems  ')+gems.filter(function(q){return q.got}).length+' / '+gems.length+'    ❤ '+hearts
    S.begin({x:me.x,y:eye,z:me.z,yaw:me.a,pitch:me.p,fov:1.25,near:.04,far:13,fog:shade(wc[2],.35),light:.2+flash*.1,sunlight:.16,lamp:7.5},z[0],z[1])
    S.draw(wallMesh,0,0,0)
    Object.keys(doors).forEach(function(q){var d=doors[q],X=q%N,Z=F(q/N),side=at(X,Z-1)&&at(X,Z+1);S.draw(doorMesh,X+.5,d.open?.94:0,Z+.5,side?PI/2:0,0,0,1,rgb(colors[d.k]))})
    keys.forEach(function(q){if(!q.got)S.draw(keyMesh,q.at%N+.5,.42+sin(tick*.1)*.04,F(q.at/N)+.5,tick*.05,0,0,1.1,rgb(colors[q.k]))})
    gems.forEach(function(q){if(!q.got)S.draw(gemMesh,q.at%N+.5,.34,F(q.at/N)+.5,tick*.04,0,0,1)})
    plates.forEach(function(q){S.draw(plateMesh,q.at%N+.5,q.on?-.02:0,F(q.at/N)+.5,0,0,0,1,q.on?[.35,1,.75]:[1,.8,.3])})
    S.draw(exitMesh,exit%N+.5,0,F(exit/N)+.5,at(exit%N-1,F(exit/N))&&at(exit%N+1,F(exit/N))?0:PI/2)
    if(gateShut())S.draw(gateMesh,exit%N+.5,0,F(exit/N)+.5,at(exit%N-1,F(exit/N))&&at(exit%N+1,F(exit/N))?0:PI/2)
    robots.forEach(function(r){S.draw(robotMesh,r.x,r.stun?-.06:0,r.z,r.a,0,r.stun?.35:0,1,r.stun?[.5,.6,.9]:r.chase?[1.3,.75,.75]:null)})
    var mates=o.net?o.net.names.map(function(s,i){var q=i!=o.net.side&&o.net.other(i);return q&&q.data.x!==undefined?{x:q.data.x,z:q.data.z,a:q.data.a,s:s}:null}).filter(Boolean):[]
    mates.forEach(function(q){S.draw(robotMesh,q.x,0,q.z,q.a,0,0,.85,[.6,1.25,.8])})
    show3d(S)
    // Dots above the plates tell their order.
    plates.forEach(function(q){
      var X=q.at%N+.5,Z=F(q.at/N)+.5,d=dist(X-me.x,Z-me.z),p=S.spot(X,.3,Z),clear=d<4.5
      for(var n=1;clear&&n<d*6;n++)if(solid(me.x+(X-me.x)*n/(d*6),me.z+(Z-me.z)*n/(d*6)))clear=false
      if(!clear||p[2]<.2)return
      var px=w.x+(p[0]+1)/2*w.w,py=w.y+(p[1]+1)/2*w.h,r=limit(20/d,5,13)
      seq(q.n+1,function(n){dot(px+(n-q.n/2)*r*2.5,py,r,q.on?mint:gold)})
    })
    if(hurt>30)box(w.x,w.y,w.w,w.h,'rgba(255,40,40,'+(hurt-30)/60+')')
    // Map of the visited part.
    var ms=E?236:170,s=ms/N,mx=140,my=92
    box(mx-6,my-6,ms+12,ms+12,'rgba(8,14,26,.72)',10)
    for(var q=0;q<N*N;q++)if(seen[q]&&!cells[q])box(mx+q%N*s,my+F(q/N)*s,s+.5,s+.5,doors[q]&&!doors[q].open?colors[doors[q].k]:'#54708f')
    if(tipWay)tipWay.forEach(function(q){dot(mx+(q%N+.5)*s,my+(F(q/N)+.5)*s,s*.28,gold)})
    if(seen[exit])box(mx+exit%N*s,my+F(exit/N)*s,s,s,mint)
    robots.forEach(function(r){if(seen[F(r.z)*N+F(r.x)])dot(mx+r.x*s,my+r.z*s,s*.4,red)})
    mates.forEach(function(q){dot(mx+q.x*s,my+q.z*s,s*.45,'#7dffb0')})
    arrow(mx+me.x*s,my+me.z*s,PI/2-me.a,white,M.max(5,s*.8))
    var mk=E?410:340
    keys.forEach(function(q,i){box(mk+i*52,92,44,44,q.got?colors[q.k]:'rgba(20,28,44,.7)',10,colors[q.k]);var k=q.got?navy:colors[q.k],x=mk+22+i*52;c.strokeStyle=k;c.lineWidth=4;c.beginPath();c.arc(x,105,6,0,TA);c.stroke();line(x,111,x,128,k,4);line(x,126,x+8,126,k,4);line(x,119,x+6,119,k,4)})
    if(plates.length)txt(duo('Płyty ','Plates ')+nextPlate+'/'+plates.length,mk,158,E?25:20,white,'left')
    stick.draw(250,640+E)
    slab(E?712:752,660+E-(E?26:0),E?174:134,E?100:74,duo('Impuls','Pulse'),o.stun,stuns?mint:null,duo('zostało: ','left: ')+stuns)
    if(!tick||tick<120)txt(duo('Lewy kciuk: ruch. Prawy: rozglądanie.','Left thumb: move. Right thumb: look.'),512,(E?520:620)+E,E?26:22,white,'center',560)
  }
}
