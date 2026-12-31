games[80]=function(o){
  var endless=isEndless(),N=8,C=74,X=512-N*C/2,Y=88,b=board(N,N,C,X,Y),kinds=endless||L>1?6:5,g,kind=[],sel=-1,down=-1,tip=null,busy=0,chain=0,fresh=[],swap=null,moves=endless?30:[22,24,24,24,26,26,26,28,28,30][L],goals,flash=[]
  var inks=['#ff5a6e','#ffc93c','#36d399','#4aa3ff','#b86bff','#ff9a3d'],names=['a','b','c','d','e','f']
  // Special gems: 1 clears a row, 2 clears a column, 3 is a bomb, 4 is a star that takes one whole colour.
  o.score=0
  function lines(a){
    var out=[],r,i,n
    for(var d=0;d<2;d++)for(r=0;r<N;r++)for(i=0;i<N;i=n){
      var at=function(k){return d?k*N+r:r*N+k},v=a[at(i)]
      for(n=i+1;n<N&&v>=0&&v<6&&a[at(n)]==v;n++){}
      if(n-i>2)out.push(seq(n-i,function(k){return at(i+k)}))
      if(n==i)n++
    }
    return out
  }
  function next(i,j){return A(i%N-j%N)+A(F(i/N)-F(j/N))==1}
  function swapped(i,j){var a=g.slice(),t=a[i];a[i]=a[j];a[j]=t;return a}
  function works(i,j){return kind[i]==4||kind[j]==4||kind[i]&&kind[j]||lines(swapped(i,j)).length>0}
  o.moves=function(){
    var out=[]
    for(var i=0;i<N*N;i++)[1,N].forEach(function(d){var j=i+d;if(j<N*N&&next(i,j)&&works(i,j))out.push([i,j])})
    return out
  }
  function build(){
    do{
      g=seq(N*N,function(){return rand(kinds)})
      kind=seq(N*N,function(){return 0})
      var l,guard=0
      while((l=lines(g)).length&&guard++<200)l.forEach(function(q){g[q[1]]=rand(kinds)})
    }while(lines(g).length||o.moves().length<3)
  }
  build()
  goals=endless?[]:shuffle(seq(kinds,function(i){return i})).slice(0,L<3?1:L<7?2:3).map(function(k){return [k,L<3?16+L*3:L<7?15+L:14+L]})
  function blast(list){
    var set={},queue=list.slice()
    while(queue.length){
      var i=queue.pop(),x=i%N,y=F(i/N)
      if(set[i])continue
      set[i]=1
      if(kind[i]==1){flash.push([0,y,8]);seq(N,function(k){queue.push(y*N+k)})}
      if(kind[i]==2){flash.push([1,x,8]);seq(N,function(k){queue.push(k*N+x)})}
      if(kind[i]==3){for(var u=-1;u<2;u++)for(var v=-1;v<2;v++)if(x+u>=0&&y+v>=0&&x+u<N&&y+v<N)queue.push((y+v)*N+x+u);flash.push([2,i,8])}
      if(kind[i]==4&&g[i]==9){var col=rand(kinds);g.forEach(function(q,k){if(q==col)queue.push(k)})}
    }
    return Object.keys(set).map(Number)
  }
  function clear(list,gifts){
    list=blast(list)
    list.forEach(function(i){
      goals.forEach(function(q){if(q[0]==g[i]&&q[1])q[1]--})
      if(particles.length<50&&list.length<14)burst(b.x(i),b.y(i))
      g[i]=-1;kind[i]=0
    })
    ;(gifts||[]).forEach(function(q){g[q[0]]=q[1];kind[q[0]]=q[2]})
    chain++
    o.score+=list.length*10*chain
    if(chain>2)say('Seria x'+chain+'!')
    sound('point')
    busy=8
  }
  function fall(){
    fresh=[]
    for(var x=0;x<N;x++){
      var to=N-1
      for(var y=N-1;y>=0;y--)if(g[y*N+x]>=0){
        if(to!=y){g[to*N+x]=g[y*N+x];kind[to*N+x]=kind[y*N+x];g[y*N+x]=-1;kind[y*N+x]=0;fresh[to*N+x]=to-y}
        to--
      }
      for(y=to;y>=0;y--){g[y*N+x]=rand(kinds);kind[y*N+x]=0;fresh[y*N+x]=to+1}
    }
  }
  // Removes all rows of three or more. Longer rows leave a special gem where the player moved.
  function resolve(at){
    var l=lines(g),gifts=[],all=[]
    if(!l.length)return false
    l.forEach(function(q){all=all.concat(q)})
    l.forEach(function(q){
      var spot=at&&q.filter(function(i){return at.indexOf(i)>=0})[0]
      if(spot===undefined||spot===null)spot=q[q.length>>1]
      if(gifts.some(function(e){return q.indexOf(e[0])>=0}))return
      if(q.length>4)gifts.push([spot,9,4])
      else if(q.length==4)gifts.push([spot,g[spot],q[1]-q[0]==1?1:2])
      else if(l.some(function(p){return p!==q&&p.some(function(i){return q.indexOf(i)>=0&&(spot=i,true)})}))gifts.push([spot,g[spot],3])
    })
    clear(all,gifts)
    return true
  }
  o.play=function(i,j){
    if(busy||swap||!next(i,j))return false
    tip=null;sel=-1
    if(!works(i,j)){swap=[i,j,14,true];sound('jump');return false}
    swap=[i,j,8,false]
    return true
  }
  function finish(){
    var i=swap[0],j=swap[1],back=swap[3]
    swap=null
    if(back)return
    var t=g[i],k=kind[i]
    g[i]=g[j];kind[i]=kind[j];g[j]=t;kind[j]=k
    moves--
    chain=0
    if(kind[i]==4||kind[j]==4){
      var star=kind[i]==4?i:j,other=star==i?j:i,list=[star]
      if(kind[other]==4)list=seq(N*N,function(q){return q})
      else{g.forEach(function(q,n){if(q==g[other])list.push(n)});g[star]=8}
      return clear(list)
    }
    if(kind[i]&&kind[j]&&!lines(g).length)return clear([i,j])
    resolve([i,j])
  }
  o.probe=function(){return {g:g,kind:kind,busy:!!(busy||swap),moves:moves,goals:goals}}
  o.keep=function(){return busy||swap?null:{g:g,kind:kind,moves:moves,goals:goals,score:o.score}}
  o.restore=function(q){g=q.g;kind=q.kind;moves=q.moves;goals=q.goals;o.score=q.score}
  o.step=function(){
    if(flash.length){dirty=true;flash=flash.filter(function(f){return --f[2]>0})}
    if(swap){dirty=true;if(!--swap[2])finish();return}
    if(!busy)return
    dirty=true
    if(--busy)return
    if(g.indexOf(-1)>=0){fall();busy=11;return}
    fresh=[]
    if(resolve())return
    if(goals.length&&goals.every(function(q){return !q[1]}))return end(true)
    if(moves<=0){if(!endless)o.result='Koniec ruchów';return end(false)}
    if(!o.moves().length){
      // No move left: mix the same gems until there is one.
      var n=0
      do{var order=shuffle(seq(N*N,function(i){return i})),a=g.slice(),k=kind.slice();g=order.map(function(i){return a[i]});kind=order.map(function(i){return k[i]})}while((lines(g).length||!o.moves().length)&&n++<400)
      if(n>=400)build()
      say('Mieszam klejnoty!')
    }
  }
  o.input=function(t,x,y){
    if(busy||swap)return
    var i=b.at(x,y)
    if(!t){
      if(i>=0&&sel>=0&&next(sel,i)){var s=sel;down=-1;o.play(s,i);return}
      sel=down=i
      return
    }
    if(down<0)return
    // Swipe towards a neighbour.
    var dx=x-b.x(down),dy=y-b.y(down)
    if(M.max(A(dx),A(dy))>C*.62){
      var u=down%N+(A(dx)>A(dy)?dx>0?1:-1:0),v=F(down/N)+(A(dx)>A(dy)?0:dy>0?1:-1),from=down
      down=-1
      if(u>=0&&v>=0&&u<N&&v<N)o.play(from,v*N+u)
    }
    if(t==2)down=-1
  }
  o.best=function(){
    var top=null
    o.moves().forEach(function(m){
      var a=swapped(m[0],m[1]),z=0
      lines(a).forEach(function(l){z+=l.length*l.length+(goals.some(function(q){return q[1]&&q[0]==a[l[0]]})?12:0);l.forEach(function(i){if(kind[i])z+=14})})
      if(kind[m[0]]==4||kind[m[1]]==4)z+=40;else if(kind[m[0]]&&kind[m[1]])z+=35
      z+=F(m[0]/N)*.3
      if(!top||z>top[0])top=[z,m]
    })
    return top&&top[1]
  }
  o.hint=function(){if(!busy&&!swap)tip=o.best()}
  function gem(v,k,x,y,s){
    if(v<0)return
    if(k==4){
      for(var i=0;i<5;i++){var a=tick/40+i*TA/5;dot(x+cos(a)*s*.55,y+sin(a)*s*.55,s*.33,inks[i])}
      dot(x,y,s*.55,white);txt('★',x,y+1,s*1.1,gold)
      return
    }
    var sides=[4,3,6,8,5,0][v],turn=[PI/4,-PI/2,0,PI/8,-PI/2,0][v]
    function shape(r,color){
      if(!sides)return dot(x,y,r,color)
      c.fillStyle=color;c.beginPath()
      for(var i=0;i<sides;i++){var a=turn+i*TA/sides;c.lineTo(x+cos(a)*r*(sides==3?1.12:1),y+(sides==3?s*.12:0)+sin(a)*r*(sides==3?1.12:1))}
      c.closePath();c.fill()
    }
    shape(s,'rgba(0,0,20,.28)');shape(s*.94,inks[v]);shape(s*.6,'rgba(255,255,255,.24)')
    dot(x-s*.3,y-s*.36,s*.13,'rgba(255,255,255,.85)')
    if(k==1||k==2){for(i=-1;i<2;i++)if(k==1)line(x-s*.8,y+i*s*.36,x+s*.8,y+i*s*.36,white,3);else line(x+i*s*.36,y-s*.8,x+i*s*.36,y+s*.8,white,3)}
    if(k==3){dot(x,y,s*.4,navy);dot(x+s*.22,y-s*.4,s*.12,gold)}
  }
  o.draw=function(){
    o.info=endless?'Punkty '+o.score+'    Ruchy '+moves:'Ruchy  '+moves
    b.base()
    for(var i=0;i<N*N;i++)if((i%N+F(i/N))%2)box(b.x(i)-C/2,b.y(i)-C/2,C,C,'rgba(255,255,255,.045)',4)
    if(sel>=0&&!busy)box(b.x(sel)-C/2+2,b.y(sel)-C/2+2,C-4,C-4,'rgba(255,255,255,.2)',12,white)
    if(tip)tip.forEach(function(i){box(b.x(i)-C/2+2,b.y(i)-C/2+2,C-4,C-4,'rgba(255,207,80,.25)',12,gold)})
    c.save();c.beginPath();c.rect(X-6,Y-6,N*C+12,N*C+12);c.clip()
    g.forEach(function(v,i){
      var x=b.x(i),y=b.y(i)
      if(fresh[i])y-=fresh[i]*C*M.max(0,busy-2)/9
      if(swap&&(i==swap[0]||i==swap[1])){
        var j=i==swap[0]?swap[1]:swap[0],p=swap[3]?.35*sin(PI*(14-swap[2])/14):1-swap[2]/8
        x+=(b.x(j)-x)*p;y+=(b.y(j)-y)*p
      }
      gem(v,kind[i],x,y,C*.42)
    })
    flash.forEach(function(f){
      c.globalAlpha=f[2]/9
      if(f[0]==0)box(X,b.y(f[1]*N)-14,N*C,28,white,14)
      else if(f[0]==1)box(b.x(f[1])-14,Y,28,N*C,white,14)
      else dot(b.x(f[1]),b.y(f[1]),C*1.5,white)
      c.globalAlpha=1
    })
    c.restore()
    if(goals.length){
      txt('Zbierz',868,170,20,'#afc3dc')
      goals.forEach(function(q,n){gem(q[0],0,868,222+n*96,28);txt(q[1]||'✓',868,268+n*96,24,q[1]?white:mint)})
    }
  }
}
