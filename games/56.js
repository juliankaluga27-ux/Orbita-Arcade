games[56]=function(o){
  var b=board(8,8,78,200,104),a=seq(64,function(){return 0}),turn=1,delay=0,tip=-1,plan=null,last=-1,fresh=[],age=0,cut=0,late=false,count=0,coach=-1,coachFor=null
  a[27]=a[36]=-1
  a[28]=a[35]=1
  var worth=[100,-22,10,6,6,10,-22,100,-22,-42,-3,-2,-2,-3,-42,-22,10,-3,3,1,1,3,-3,10,6,-2,1,1,1,1,-2,6]
  worth=worth.concat(seq(32,function(i){return worth[(3-F(i/8))*8+i%8]}))
  // For every field, the lines running from it in eight directions.
  var rays=seq(64,function(i){
    var out=[]
    for(var y=-1;y<2;y++)for(var x=-1;x<2;x++)if(x||y){
      var line=[],X=i%8+x,Y=F(i/8)+y
      while(X>=0&&Y>=0&&X<8&&Y<8){line.push(Y*8+X);X+=x;Y+=y}
      if(line.length>1)out.push(line)
    }
    return out
  })
  function flips(i,p){
    var out=[]
    if(a[i])return out
    for(var r=0;r<rays[i].length;r++){
      var ray=rays[i][r],k=0
      while(k<ray.length&&a[ray[k]]==-p)k++
      if(k&&k<ray.length&&a[ray[k]]==p)for(var j=0;j<k;j++)out.push(ray[j])
    }
    return out
  }
  function options(p){
    var out=[]
    for(var i=0;i<64;i++){var f=flips(i,p);if(f.length)out.push({i:i,f:f,z:worth[i]})}
    return out
  }
  function put(m,p){a[m.i]=p;for(var j=0;j<m.f.length;j++)a[m.f[j]]=p}
  function take(m,p){a[m.i]=0;for(var j=0;j<m.f.length;j++)a[m.f[j]]=-p}
  function total(p){var n=0;for(var i=0;i<64;i++)n+=a[i]*p;return n}
  function evaluate(p,mine){
    var v=0,left=0
    for(var i=0;i<64;i++){if(a[i])v+=a[i]*worth[i];else left++}
    // Fields next to a taken corner are no longer dangerous.
    ;[[0,1,8,9],[7,6,15,14],[56,57,48,49],[63,62,55,54]].forEach(function(q){if(a[q[0]])for(var j=1;j<4;j++)v+=a[q[j]]*(j==3?52:32)})
    return v*p+(mine-options(-p).length)*9+(left<14?total(p)*2:0)
  }
  function search(p,depth,alpha,beta,passed){
    if((++count&63)==0&&cut&&Date.now()>cut)late=true
    if(late)return 0
    var list=options(p)
    if(!list.length){
      if(passed){var n=total(p);return n?n*100+(n>0?5000:-5000):0}
      return -search(-p,depth,-beta,-alpha,true)
    }
    if(depth<=0)return evaluate(p,list.length)
    if(depth>1)list.sort(function(q,r){return r.z-q.z})
    for(var k=0;k<list.length;k++){
      put(list[k],p)
      var z=-search(-p,depth-1,-beta,-alpha,false)
      take(list[k],p)
      if(late)return 0
      if(z>alpha)alpha=z
      if(alpha>=beta)break
    }
    return alpha
  }
  function newPlan(p,deepest,ms){return {p:p,moves:options(p).sort(function(q,r){return r.z-q.z}),depth:1,deepest:deepest,ends:Date.now()+ms,k:0,top:-1e6,pick:null,best:null}}
  // Thinks in short slices between frames; true when the move is ready.
  function work(q,slice){
    var until=Date.now()+slice
    if(q.moves.length<2){q.best=q.moves[0];return true}
    while(Date.now()<until){
      var m=q.moves[q.k]
      cut=q.best?M.min(q.ends,Date.now()+140):0
      late=false
      put(m,q.p)
      var z=-search(-q.p,q.depth-1,-1e6,-q.top,false)
      take(m,q.p)
      if(late)return true
      m.z=z
      if(z>q.top){q.top=z;q.pick=m}
      if(++q.k<q.moves.length)continue
      q.best=q.pick
      if(q.depth>=q.deepest||Date.now()>q.ends)return true
      q.moves.sort(function(r,s){return s.z-r.z})
      q.depth++
      q.k=0
      q.top=-1e6
    }
    return false
  }
  o.solve=function(p,deepest,ms){
    var q=newPlan(p,deepest,ms)
    if(!q.moves.length)return -1
    while(!work(q,40)){}
    return q.best.i
  }
  o.probe=function(){return {a:a,turn:turn,options:options(turn).map(function(m){return m.i}),busy:!!plan||!!delay}}
  o.play=function(i){
    var f=flips(i,turn)
    if(!f.length)return false
    put({i:i,f:f},turn)
    last=i
    fresh=f
    age=9
    tip=-1
    sound('point')
    dirty=true
    turn=-turn
    if(o.net)o.net.done(i,(options(turn).length?turn:-turn)>0?0:1)
    if(!options(turn).length){
      turn=-turn
      if(!options(turn).length){
        var n=total(1)
        if(!n)o.penalty=2
        o.winner=n?n>0?0:1:-1
        if(o.local)o.result=n?n>0?'Wygrywają białe!':'Wygrywają czarne!':'Remis'
        end(n>=0)
        return true
      }
      say(o.local?(turn>0?'Czarne':'Białe')+' nie mają ruchu.':turn>0?'Rywal nie ma ruchu. Grasz jeszcze raz.':'Nie masz ruchu. Rywal gra jeszcze raz.')
    }
    if(turn<0&&!o.local)delay=15
    return true
  }
  o.netTurn=function(){return turn>0?0:1}
  o.netMove=function(i){o.play(i)}
  o.step=function(){
    if(age){age--;dirty=true}
    if(plan){
      if(!work(plan,20))return
      var m=plan.best,list=options(-1)
      plan=null
      if(!D&&rand(3)==0)m=list[rand(list.length)]
      o.play(m.i)
    }else if(delay&&!--delay)plan=newPlan(-1,[1,3,30,30,60][D],[200,400,900,900,2600][D])
  }
  o.input=function(t,x,y){
    if(t||delay||plan||turn<0&&!o.local)return
    var i=b.at(x,y)
    if(i>=0)o.play(i)
  }
  o.hint=function(){if(!delay&&!plan)tip=o.solve(turn,20,250)}
  o.draw=function(){
    var w=0,k=0
    a.forEach(function(v){if(v>0)w++;if(v<0)k++})
    o.info='Białe  '+w+'   :   '+k+'  Czarne'
    b.base()
    seq(64,function(i){b.tile(i,i==last?'#2f9274':(i%8+F(i/8))%2?'#1f6d58':'#23775f')})
    a.forEach(function(v,i){
      if(!v)return
      var x=b.x(i),y=b.y(i),s=age&&fresh.indexOf(i)>=0?A(age-4.5)/4.5:1
      c.save();c.translate(x,y);c.scale(M.max(.1,s),1)
      dot(0,4,31,'rgba(0,0,0,.3)')
      dot(0,0,30,(age>4&&fresh.indexOf(i)>=0?-v:v)>0?'#fdf6e8':'#1a2238');dot(0,-3,22,(age>4&&fresh.indexOf(i)>=0?-v:v)>0?white:'#2c3757')
      c.restore()
    })
    if(!plan&&!delay&&(turn>0||o.local)&&(!o.net||o.net.mine()))options(turn).forEach(function(m){dot(b.x(m.i),b.y(m.i),m.i==tip?17:8,m.i==tip?gold:'rgba(255,255,255,.55)')})
    if(quiet()&&turn>0&&!plan&&!delay){
      var now=a.join()
      if(coachFor!=now){coachFor=now;coach=o.solve(1,20,130)}
      if(coach>=0)whisper(b.x(coach)+30,b.y(coach)+30)
    }
    txt(o.local?(turn>0?'Ruch: białe':'Ruch: czarne'):turn>0?'Twój ruch, grasz białymi':'Rywal myśli…',512,752,21,mint)
  }
}
