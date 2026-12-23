games[42]=function(o){
  var N=8,S=60,b=board(N,N,S,272,88),a=seq(64,function(){return 0}),tray=[],drag=null,tip=null,combo=0,placed=0,stars={},goal=120+L*25+D*120,flash=[]
  var shapes=['1','11','111','1111','11111','1/1','1/1/1','1/1/1/1','11/11','111/111','111/111/111','10/11','01/11','11/10','11/01','100/100/111','001/001/111','111/100/100','010/111','111/010','110/011','011/110','10/10/11','01/01/11'].map(function(q){
    var cells=[]
    q.split('/').forEach(function(row,y){row.split('').forEach(function(z,x){if(z=='1')cells.push([x,y])})})
    return cells
  })
  function fits(cells,x,y){
    return cells.every(function(q){
      var j=x+q[0],k=y+q[1]
      return j>=0&&k>=0&&j<N&&k<N&&!a[k*N+j]
    })
  }
  function room(cells){
    for(var i=0;i<64;i++)if(fits(cells,i%N,F(i/N)))return i
    return -1
  }
  function deal(){
    tray=seq(3,function(){
      // Prefer shapes that fit now. The 3x3 block and the long bar stay rare.
      for(var k=0,q;k<8;k++){
        q=shapes[rand(shapes.length)]
        if(room(q)>=0&&(q.length<5||!rand(3)))break
      }
      return {cells:q,ink:1+rand(6)}
        })
    // Every fourth set brings a bomb; now and then a star waits on an empty field.
    if(++placed%4==0)tray[rand(3)]={cells:shapes[0],ink:3,bomb:true}
    var spot=rand(64)
    if(placed>1&&!a[spot])stars[spot]=1
    if(!tray.some(function(q){return room(q.cells)>=0})){
      var small=shapes.filter(function(q){return room(q)>=0})
      if(small.length)tray[rand(3)].cells=small[rand(small.length)]
    }
  }
  function full(cells){
    var lines=[]
    for(var i=0;i<N;i++){
      var row=seq(N,function(k){return i*N+k}),column=seq(N,function(k){return k*N+i})
      if(row.every(function(j){return cells[j]}))lines.push(row)
      if(column.every(function(j){return cells[j]}))lines.push(column)
    }
    return lines
  }
  o.moves=function(){
    var out=[]
    tray.forEach(function(q,n){
      if(q)for(var i=0;i<64;i++)if(fits(q.cells,i%N,F(i/N))){
        var t=a.slice()
        q.cells.forEach(function(z){t[i+z[1]*N+z[0]]=1})
        var lines=full(t)
        lines.forEach(function(l){l.forEach(function(j){t[j]=0})})
        var holes=0
        t.forEach(function(v,j){if(!v&&(j%N==0||t[j-1])&&(j%N==N-1||t[j+1]))holes++;if(!v&&(j<N||t[j-N])&&(j>=56||t[j+N]))holes++})
        out.push({n:n,x:i%N,y:F(i/N),rank:lines.length*40-holes*5-t.filter(Boolean).length+F(i/N)*.2})
      }
    })
    return out.sort(function(p,q){return q.rank-p.rank})
  }
  o.place=function(n,x,y){
    var q=tray[n]
    if(!q||!fits(q.cells,x,y))return false
    q.cells.forEach(function(z){a[(y+z[1])*N+x+z[0]]=q.ink})
    tray[n]=null
    tip=null
    o.score+=q.cells.length
    q.cells.forEach(function(z){
      var i=(y+z[1])*N+x+z[0]
      if(stars[i]){delete stars[i];o.score+=15;burst(b.x(i),b.y(i));say('Gwiazda: +15')}
    })
    if(q.bomb){
      var blown=0
      for(var v=-1;v<2;v++)for(var u=-1;u<2;u++){
        var X=x+u,Y=y+v
        if(X>=0&&Y>=0&&X<N&&Y<N){if(a[Y*N+X])blown++;a[Y*N+X]=0;flash.push([Y*N+X,10])}
      }
      o.score+=blown*2
      o.live=true
      burst(b.x(y*N+x),b.y(y*N+x))
    }
    var lines=full(a)
    if(lines.length){
      combo++
      lines.forEach(function(l){l.forEach(function(j){a[j]=0;flash.push([j,10])})})
      o.score+=lines.length*lines.length*10*M.min(combo,5)
      burst(512,330)
      if(lines.length>1||combo>1)say('Linie '+lines.length+(combo>1?'   Seria ×'+M.min(combo,5):''))
      o.live=true
    }else combo=0
    if(!isEndless()&&o.score>=goal){end(true);return true}
    if(!tray.some(Boolean))deal()
    if(!tray.some(function(q){return q&&room(q.cells)>=0}))end(false)
    return true
  }
  function wide(q){return M.max.apply(null,q.cells.map(function(z){return z[0]}))+1}
  function tall(q){return M.max.apply(null,q.cells.map(function(z){return z[1]}))+1}
  function spot(){
    var q=tray[drag.n]
    return [R((drag.x-wide(q)*S/2-272)/S),R((drag.y-tall(q)*S-46-88)/S)]
  }
  deal()
  o.cancelInput=function(){drag=null}
  o.input=function(t,x,y,start,k){
    if(!t){
      var n=F((x-152)/240)
      if(y>585&&n>=0&&n<3&&tray[n]&&!drag)drag={n:n,x:x,y:y,k:k}
      return
    }
    if(!drag||drag.k!=k)return
    drag.x=x
    drag.y=y
    if(t==2){
      var p=spot(),n=drag.n
      drag=null
      o.place(n,p[0],p[1])
    }
  }
  o.step=function(){
    flash=flash.filter(function(q){return --q[1]>0})
    if(!flash.length)o.live=false
    else dirty=true
  }
  o.hint=function(){
    tip=o.moves()[0]||null
    say('Podświetlone pola to dobre miejsce dla jednego z kształtów.')
  }
  o.draw=function(){
    o.info=isEndless()?'Wynik  '+o.score:o.score+' / '+goal
    b.base()
    a.forEach(function(v,i){b.tile(i,v?palette[v-1]:'#22334d');if(v)box(b.x(i)-24,b.y(i)-25,48,10,'rgba(255,255,255,.2)',4)})
    Object.keys(stars).forEach(function(i){if(!a[i])sprite(14,b.x(+i),b.y(+i),38)})
    flash.forEach(function(q){b.tile(q[0],'rgba(255,255,255,'+q[1]/12+')')})
    if(tip)tray[tip.n].cells.forEach(function(z){b.tile((tip.y+z[1])*N+tip.x+z[0],'rgba(85,239,209,.6)')})
    if(drag){
      var p=spot(),q=tray[drag.n]
      if(fits(q.cells,p[0],p[1]))q.cells.forEach(function(z){b.tile((p[1]+z[1])*N+p[0]+z[0],'rgba(255,255,255,.35)')})
    }
    tray.forEach(function(q,n){
      box(156+n*240,592,232,158,fade,18,tip&&tip.n==n?mint:null)
      if(!q||drag&&drag.n==n)return
      var s=30,x=272+n*240-wide(q)*s/2,y=671-tall(q)*s/2,ok=room(q.cells)>=0
      q.cells.forEach(function(z){box(x+z[0]*s,y+z[1]*s,s-2,s-2,ok?palette[q.ink-1]:'#4a5466',5)})
      if(q.bomb){dot(272+n*240,674,25,'#1a1e2c');txt('BUM',272+n*240,674,17,gold)}
    })
    if(drag)q.cells.forEach(function(z){box(drag.x-wide(q)*S/2+z[0]*S+2,drag.y-tall(q)*S-46+z[1]*S+2,S-4,S-4,palette[q.ink-1],8,white)})
  }
}
