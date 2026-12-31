games[76]=function(o){
  var endless=isEndless(),X=162,Y=92,Q=25,ROW=43,COLS=14,END=630,off=0,grid=[],kinds=endless?4:M.min(6,3+F((L+2)/3)),shot=null,aim=null,now,next,misses=0,falls=[],pops=[],dropped=0,sunk=0,over=0
  var inks=['#ff6965','#ffcf50','#4fd6a5','#5b9dff','#c583ff','#ff9f4a'],marks='●▲■◆+★'
  // Kinds 0-5 are colours, 6 is a bomb, 7 matches every colour.
  o.score=0
  function cols(r){return (r+off)%2?COLS-1:COLS}
  function px(r,i){return X+Q+i*2*Q+((r+off)%2?Q:0)}
  function py(r){return Y+Q+r*ROW+sunk}
  function fresh(r){return seq(cols(r),function(i){return i&&rand(3)?-2:rand(kinds)}).map(function(v,i,a){if(v==-2)a[i]=v=a[i-1];return v})}
  function begin(){for(var r=0;r<(endless?6:5+F(L/3));r++)grid[r]=fresh(r)}
  begin()
  function inGame(){var set={};grid.forEach(function(row){row.forEach(function(v){if(v>=0&&v<6)set[v]=1})});return Object.keys(set).map(Number)}
  function pick(){
    if(rand(endless?16:22)==0)return 6+rand(2)
    var set=inGame()
    return set.length?set[rand(set.length)]:rand(kinds)
  }
  now=pick();next=pick()
  function near(r,i){
    var s=(r+off)%2?0:-1
    return [[r,i-1],[r,i+1],[r-1,i+s],[r-1,i+s+1],[r+1,i+s],[r+1,i+s+1]].filter(function(q){return q[0]>=0&&q[0]<=grid.length&&q[1]>=0&&q[1]<cols(q[0])})
  }
  function at(r,i){return grid[r]&&grid[r][i]!==undefined?grid[r][i]:-1}
  function group(r,i,v){
    var seen={},list=[[r,i]],out=[]
    seen[r+','+i]=1
    while(list.length){
      var q=list.pop()
      out.push(q)
      near(q[0],q[1]).forEach(function(n){if(!seen[n]&&at(n[0],n[1])==v){seen[n]=1;list.push(n)}})
    }
    return out
  }
  function loose(){
    var seen={},list=[],out=[]
    ;(grid[0]||[]).forEach(function(v,i){if(v>=0){seen['0,'+i]=1;list.push([0,i])}})
    while(list.length){var q=list.pop();near(q[0],q[1]).forEach(function(n){if(!seen[n]&&at(n[0],n[1])>=0){seen[n]=1;list.push(n)}})}
    grid.forEach(function(row,r){row.forEach(function(v,i){if(v>=0&&!seen[r+','+i])out.push([r,i])})})
    return out
  }
  // Flies in small steps until it touches a bubble or the ceiling. Returns the path and the landing place.
  function fly(a){
    var x=512,y=706,dx=cos(a)*7,dy=sin(a)*7,path=[[x,y]]
    for(var n=0;n<600;n++){
      x+=dx;y+=dy
      if(x<X+Q){x=2*(X+Q)-x;dx=-dx}
      if(x>X+2*Q*COLS-Q){x=2*(X+2*Q*COLS-Q)-x;dx=-dx}
      path.push([x,y])
      if(y<py(0)||touching(x,y))break
    }
    var best=null,far=1e9
    for(var r=0;r<=grid.length;r++)for(var i=0;i<cols(r);i++)if(at(r,i)<0&&(!r||near(r,i).some(function(q){return at(q[0],q[1])>=0}))){
      var d=dist(px(r,i)-x,py(r)-y)
      if(d<far){far=d;best=[r,i]}
    }
    return {path:path,at:best}
  }
  function touching(x,y){
    var r0=F((y-Y-Q-sunk)/ROW)
    for(var r=M.max(0,r0-1);r<=M.min(grid.length-1,r0+2);r++)for(var i=0;i<grid[r].length;i++)if(grid[r][i]>=0&&dist(px(r,i)-x,py(r)-y)<Q*1.72)return true
    return false
  }
  function remove(list,falling){
    list.forEach(function(q){
      var v=at(q[0],q[1])
      if(v<0)return
      if(falling)falls.push([px(q[0],q[1]),py(q[0]),(rand(9)-4)*.6,-2-rand(4),v]);else pops.push([px(q[0],q[1]),py(q[0]),8,v])
      grid[q[0]][q[1]]=-1
    })
  }
  function land(q,v){
    var r=q[0],i=q[1],list
    if(!grid[r])grid[r]=seq(cols(r),function(){return -1})
    if(v==7){
      var around=near(r,i).map(function(n){return at(n[0],n[1])}).filter(function(n){return n>=0&&n<6}),top=0
      v=around.length?around[0]:rand(kinds)
      around.forEach(function(k){grid[r][i]=k;var n=group(r,i,k).length;if(n>top){top=n;v=k}})
    }
    grid[r][i]=v
    if(v==6){list=[[r,i]];near(r,i).forEach(function(n){list.push(n);near(n[0],n[1]).forEach(function(m){list.push(m)})})}
    else{list=group(r,i,v);if(list.length<3)list=[]}
    if(list.length){
      remove(list)
      var down=loose()
      remove(down,true)
      o.score+=list.length*10+down.length*20
      dropped+=down.length
      sound('point')
      if(down.length>5)say('Lawina! +'+down.length*20)
    }else{
      sound('tap')
      if(++misses>=(endless?5:7)){misses=0;addRow()}
    }
    while(grid.length&&grid[grid.length-1].every(function(n){return n<0}))grid.pop()
    if(!grid.length){
      if(!endless)return end(true)
      o.score+=500
      say('Czysto! +500')
      begin()
    }
    if(py(grid.length-1)+Q>END)over=30
  }
  function addRow(){
    if(endless&&o.score>1500)kinds=5
    if(endless&&o.score>4000)kinds=6
    off=1-off
    grid.unshift([])
    grid[0]=fresh(0)
    sunk=-ROW
  }
  o.shoot=function(a){
    if(shot||over)return false
    a=limit(a,-PI+.14,-.14)
    var f=fly(a)
    if(!f.at)return false
    shot={path:f.path,at:f.at,k:0,v:now}
    now=next
    next=pick()
    aim=null
    sound('jump')
    return true
  }
  // The angle that removes the most bubbles.
  o.best=function(){
    var top=-1,angle=-PI/2
    for(var a=-PI+.16;a<-.15;a+=.035){
      var q=fly(a).at,n=0
      if(!q)continue
      if(now>5)n=near(q[0],q[1]).filter(function(m){return at(m[0],m[1])>=0}).length
      else{
        var made=!grid[q[0]]
        if(made)grid[q[0]]=seq(cols(q[0]),function(){return -1})
        grid[q[0]][q[1]]=now
        n=group(q[0],q[1],now).length
        n=n>2?n+4:n-q[0]*.05
        if(made)grid.pop();else grid[q[0]][q[1]]=-1
      }
      if(n>top){top=n;angle=a}
    }
    return angle
  }
  o.probe=function(){return {grid:grid,shot:shot,left:grid.reduce(function(n,row){return n+row.filter(function(v){return v>=0}).length},0)}}
  o.keep=function(){return shot||over?null:{grid:grid,off:off,now:now,next:next,misses:misses,score:o.score,kinds:kinds}}
  o.restore=function(q){grid=q.grid;off=q.off;now=q.now;next=q.next;misses=q.misses;o.score=q.score;kinds=q.kinds}
  o.step=function(){
    if(sunk){sunk=M.min(0,sunk+6);dirty=true}
    if(over){dirty=true;if(!--over)return end(false)}
    if(falls.length||pops.length){
      dirty=true
      falls=falls.filter(function(f){f[0]+=f[2];f[1]+=f[3];f[3]+=1.1;return f[1]<790})
      pops=pops.filter(function(p){return --p[2]>0})
    }
    if(shot){
      dirty=true
      shot.k+=4
      if(shot.k>=shot.path.length-1){var s=shot;shot=null;land(s.at,s.v)}
    }
  }
  o.input=function(t,x,y){
    if(shot||over)return
    if(!t&&y>674&&A(x-512)>60&&A(x-512)<150){var k=now;now=next;next=k;aim=null;return}
    if(t<2&&y<690){aim=M.atan2(y-706,x-512);return}
    if(t<2)aim=null
    if(t==2&&aim!==null)o.shoot(aim)
  }
  o.hint=function(){if(!shot)aim=o.best()}
  function bubble(x,y,v,r){
    r=r||Q-1
    if(v==6){dot(x,y,r,'#27304a');dot(x-r*.3,y-r*.3,r*.25,'#8492b8');line(x+r*.4,y-r*.6,x+r*.8,y-r,gold,4);return}
    if(v==7){for(var i=0;i<6;i++){c.fillStyle=inks[i];c.beginPath();c.moveTo(x,y);c.arc(x,y,r,i*PI/3,(i+1)*PI/3);c.fill()}}
    else{dot(x,y,r,inks[v]);txt(marks.charAt(v),x,y+1,r*.85,'rgba(20,30,60,.35)')}
    dot(x-r*.35,y-r*.38,r*.24,'rgba(255,255,255,.7)')
  }
  o.draw=function(){
    o.info=endless?'Punkty '+o.score:'Bąbelki  '+o.probe().left
    box(X-12,78,COLS*2*Q+24,686,grad(78,686,'#1c2f5c','#101b38'),18)
    c.save();c.beginPath();c.rect(X-12,82,COLS*2*Q+24,680);c.clip()
    line(X,END,X+COLS*2*Q,END,over?red:'rgba(255,105,101,.45)',3)
    grid.forEach(function(row,r){row.forEach(function(v,i){if(v>=0)bubble(px(r,i),py(r),v)})})
    var a=aim===null&&quiet()&&!shot?null:aim
    if(a!==null&&!shot)fly(limit(a,-PI+.14,-.14)).path.forEach(function(p,i){if(i%5==3)dot(p[0],p[1],4,'rgba(255,255,255,.65)')})
    pops.forEach(function(p){c.globalAlpha=p[2]/8;bubble(p[0],p[1],p[3],Q+8-p[2]);c.globalAlpha=1})
    falls.forEach(function(f){bubble(f[0],f[1],f[4])})
    if(shot){var p=shot.path[M.min(shot.k,shot.path.length-1)];bubble(p[0],p[1],shot.v)}
    c.restore()
    dot(512,706,36,'rgba(255,255,255,.12)')
    if(!over)bubble(512,706,now,shot?18:Q)
    bubble(610,716,next,17)
    txt('Następna',700,717,17,'#afc3dc')
    seq((endless?5:7)-misses,function(i){dot(196+i*22,717,6,mint)})
    if(aim===null&&!shot&&!o.score)txt('Wyceluj palcem i puść',512,664,22,white)
  }
}
