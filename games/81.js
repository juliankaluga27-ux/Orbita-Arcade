games[81]=function(o){
  var N=[5,6,8][D],C=F(560/N),X=512-N*C/2,Y=100,b=board(N,N,C,X,Y),cars,gone=0,tip=-1,ride=null,bump=null,mistakes=0,hist=[],total,wrong=[8,6,5][D]
  var inks=['#ff6965','#ffcf50','#55c7ee','#8a6cf0','#4fd08f','#ff9f4a','#f07fc0','#9fb4c9'],W=[[1,0],[0,1],[-1,0],[0,-1]]
  // Built backwards: every new car can leave past the cars that are already there, so taking them out in reverse order always works.
  function build(){
    var used=seq(N*N,function(){return -1}),list=[],fail=0,goal=F(N*N*(.7+L*.018))
    var filled=0
    while(filled<goal&&fail<900){
      var d=rand(4),size=2+rand(N>5&&!rand(3)?2:1),x=rand(N),y=rand(N),cells=seq(size,function(k){return [x-W[d][0]*k,y-W[d][1]*k]})
      var ok=cells.every(function(q){return q[0]>=0&&q[1]>=0&&q[0]<N&&q[1]<N&&used[q[1]*N+q[0]]<0})
      for(var u=x+W[d][0],v=y+W[d][1];ok&&u>=0&&v>=0&&u<N&&v<N;u+=W[d][0],v+=W[d][1])if(used[v*N+u]>=0)ok=false
      if(!ok){fail++;continue}
      cells.forEach(function(q){used[q[1]*N+q[0]]=list.length})
      list.push({d:d,cells:cells.map(function(q){return q[1]*N+q[0]}),color:rand(8),out:false})
      filled+=size
    }
    return list
  }
  // Interesting lots start with few cars that can leave.
  function free(i,list){
    list=list||cars
    var car=list[i],x=car.cells[0]%N,y=F(car.cells[0]/N),d=W[car.d]
    if(car.out)return null
    for(x+=d[0],y+=d[1];x>=0&&y>=0&&x<N&&y<N;x+=d[0],y+=d[1])for(var k=0;k<list.length;k++)if(!list[k].out&&list[k].cells.indexOf(y*N+x)>=0)return k
    return -1
  }
  var best=1e9
  seq(24,function(){
    var list=build(),open=list.filter(function(q,i){return free(i,list)===-1}).length/list.length-list.length*.012*(D+1)
    if(open<best){best=open;cars=list}
  })
  total=cars.length
  o.go=function(i){
    if(ride||bump||!cars[i]||cars[i].out)return false
    var k=free(i)
    tip=-1
    if(k>=0){
      mistakes++
      bump=[i,k,16]
      sound('lose')
      if(wrong-mistakes>0)say('Droga zajęta. Zostało pomyłek: '+(wrong-mistakes))
      return false
    }
    hist.push(i)
    ride=[i,0]
    cars[i].out=true
    gone++
    sound('jump')
    return true
  }
  o.undo=function(){if(ride||!hist.length)return;cars[hist.pop()].out=false;gone--}
  o.probe=function(){return {cars:cars,free:free,busy:!!(ride||bump),gone:gone,total:total}}
  o.keep=function(){return ride||bump?null:{cars:cars,gone:gone,mistakes:mistakes,hist:hist,total:total}}
  o.restore=function(q){cars=q.cars;gone=q.gone;mistakes=q.mistakes;hist=q.hist;total=q.total}
  o.step=function(){
    if(ride){dirty=true;ride[1]+=2+ride[1]*.16;if(ride[1]>760){ride=null;if(gone==total){o.penalty=M.min(2,mistakes);end(true)}}}
    if(bump){dirty=true;if(!--bump[2]){bump=null;if(mistakes>=wrong){o.result='Za dużo stłuczek';end(false)}}}
  }
  o.input=function(t,x,y){
    if(t)return
    var q=b.at(x,y)
    if(q<0)return
    for(var i=0;i<cars.length;i++)if(!cars[i].out&&cars[i].cells.indexOf(q)>=0)return o.go(i)
  }
  o.hint=function(){for(var i=cars.length-1;i>=0;i--)if(free(i)===-1){tip=i;return}}
  function drawCar(i,shift){
    var car=cars[i],n=car.cells.length,h=car.cells[0],t=car.cells[n-1],x=(b.x(h)+b.x(t))/2,y=(b.y(h)+b.y(t))/2,w=n*C-12,s=C-14,d=W[car.d]
    c.save();c.translate(x+d[0]*shift,y+d[1]*shift);c.rotate(car.d*PI/2)
    ;[[-.32,-1],[.28,-1],[-.32,1],[.28,1]].forEach(function(q){box(w*q[0]-s*.13,q[1]*s*.5-s*.09,s*.28,s*.18,'#16203a',4)})
    box(-w/2,-s/2+3,w,s,'rgba(0,0,0,.3)',s*.28)
    box(-w/2,-s/2,w,s,inks[car.color],s*.28,tip==i?gold:bump&&bump[1]==i?white:null)
    box(-w*.3,-s*.36,w*.5,s*.72,'rgba(20,30,60,.45)',s*.18)
    box(-w*.22,-s*.36,w*.3,s*.72,inks[car.color],s*.12)
    dot(w/2-5,-s*.28,s*.09,'#fff6c9');dot(w/2-5,s*.28,s*.09,'#fff6c9')
    arrow(w*.3+s*.02,0,0,'rgba(255,255,255,.95)',s*.17)
    c.restore()
  }
  o.draw=function(){
    o.info='Auta  '+gone+' / '+total
    box(126,76,772,690,'#4d9a5b',18)
    box(X-46,Y-20,N*C+92,N*C+66,'#59647c',22)
    seq(12,function(i){box(X-36+i*(N*C+72)/12,Y+N*C+20,22,5,'rgba(255,255,255,.6)',2)})
    box(X-6,Y-6,N*C+12,N*C+12,'#414b61',8)
    seq(N+1,function(i){line(X+i*C,Y,X+i*C,Y+N*C,'rgba(255,255,255,.09)',2);line(X,Y+i*C,X+N*C,Y+i*C,'rgba(255,255,255,.09)',2)})
    ;[[170,130],[856,150],[164,640],[860,620],[172,380],[854,400]].forEach(function(q,i){dot(q[0],q[1]+5,24+i%3*3,'rgba(0,0,0,.18)');dot(q[0],q[1],24+i%3*3,'#2f7d45');dot(q[0]-7,q[1]-7,10,'#58b870')})
    if(tip>=0){var t=cars[tip].cells[0],u=W[cars[tip].d];line(b.x(t),b.y(t),b.x(t)+u[0]*N*C,b.y(t)+u[1]*N*C,'rgba(255,207,80,.35)',8)}
    cars.forEach(function(q,i){if(!q.out)drawCar(i,bump&&bump[0]==i?sin(bump[2]/16*PI)*C*.16:0)})
    if(ride)drawCar(ride[0],ride[1])
    txt('Pomyłki  '+mistakes+' / '+wrong,512,744,19,white)
    btn(910,120,104,58,'Cofnij',o.undo)
  }
}
