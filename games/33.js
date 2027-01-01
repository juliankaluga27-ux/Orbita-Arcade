games[33]=function(o){
  var W=7,H=6,b=board(W,H,94,171,132),a=seq(42,function(){return 0}),order=[3,2,4,1,5,0,6]
  var lines=[],through=seq(42,function(){return []}),delay=0,finish=0,winner=0,won=null,fall=null,tip=-1,plan=null,turn=1,coach=-1,coachFor='',cut=0,late=false,count=0
  // Tokens of both players in every line and the running board value for the player.
  var mine=[],theirs=[],sum=0,worth=[0,1,5,24,0]
  for(var y=0;y<H;y++)for(var x=0;x<W;x++)[[1,0],[0,1],[1,1],[1,-1]].forEach(function(d){
    var ex=x+d[0]*3,ey=y+d[1]*3
    if(ex<W&&ey<H&&ey>=0)lines.push(seq(4,function(k){return (y+d[1]*k)*W+x+d[0]*k}))
  })
  lines.forEach(function(q,n){mine[n]=theirs[n]=0;q.forEach(function(i){through[i].push(n)})})
  function landing(col){
    for(var i=35+col;i>=0;i-=W)if(!a[i])return i
    return -1
  }
  function put(i,p,d){
    var list=through[i]
    a[i]=d>0?p:0
    for(var j=0;j<list.length;j++){
      var n=list[j]
      sum-=theirs[n]?mine[n]?0:-worth[theirs[n]]:worth[mine[n]]
      if(p==1)mine[n]+=d
      else theirs[n]+=d
      sum+=theirs[n]?mine[n]?0:-worth[theirs[n]]:worth[mine[n]]
    }
  }
  function lineAt(i){
    var list=through[i],full=a[i]==1?mine:theirs
    for(var j=0;j<list.length;j++)if(full[list[j]]==4)return lines[list[j]]
    return null
  }
  // Best column for player p and its score.
  function tryColumn(col,p,depth,alpha,beta){
    var i=landing(col)
    put(i,p,1)
    var z=lineAt(i)?1000+depth:depth?-search(-p,depth-1,-beta,-alpha)[0]:sum*p
    put(i,p,-1)
    return z
  }
  function search(p,depth,alpha,beta){
    if(cut&&(++count&127)==0&&Date.now()>cut)late=true
    if(late)return [0,-1]
    var best=[-9999,-1]
    for(var j=0;j<W;j++){
      if(landing(order[j])<0)continue
      var z=tryColumn(order[j],p,depth,alpha,beta)
      if(z>best[0])best=[z,order[j]]
      if(z>alpha)alpha=z
      if(alpha>=beta)break
    }
    return best[1]<0?[0,-1]:best
  }
  o.best=function(p,depth){return search(p,depth,-9999,9999)[1]}
  o.cells=function(){return a.slice()}
  function drop(col,p){
    var i=landing(col)
    if(i<0||fall||finish)return false
    if(o.net)o.net.done(col,p==1?1:0)
    put(i,p,1)
    tip=-1
    fall={i:i,y:88,v:0,p:p}
    o.live=true
    return true
  }
  function landed(){
    var i=fall.i,p=fall.p
    fall=null
    won=lineAt(i)
    if(won){winner=p;finish=34}
    else if(a.indexOf(0)<0)finish=20
    else if(o.local)turn=-p
    else if(p==1)delay=8
    if(!finish)o.live=false
  }
  // Later stages start from a few random moves, with no quick win for either side.
  for(var pairs=F(L/2);pairs>0;){
    var added=[],ok=true
    ;[1,-1].forEach(function(p){
      var i=landing(rand(W))
      if(i<0)return
      put(i,p,1)
      added.push([i,p])
      if(lineAt(i))ok=false
    })
    if(ok&&added.length==2&&search(1,1,-9999,9999)[0]<900&&search(-1,1,-9999,9999)[0]<900)pairs--
    else while(added.length){var last=added.pop();put(last[0],last[1],-1)}
  }
  if(L%2&&!o.local)delay=14
  o.netTurn=function(){return turn==1?0:1}
  o.netReady=function(){return !fall&&!finish}
  o.netMove=function(col){drop(col,turn)}
  o.play=function(col){return !delay&&!plan&&drop(col,turn)}
  o.step=function(){
    if(fall){
      fall.y+=fall.v+=5
      if(fall.y>=b.y(fall.i))landed()
      dirty=true
    }else if(finish){
      if(!--finish){
        if(!winner)o.penalty=2
        o.winner=winner==1?0:winner?1:-1
        if(o.local)o.result=winner?winner==1?'Wygrywa zielony!':'Wygrywa czerwony!':'Remis'
        end(winner!=-1)
      }
    }else if(plan){
      // One column per frame keeps the screen responsive on the oldest iPad.
      var next=order[plan.n++]
      if(landing(next)>=0){
        // A deeper look has a time limit; the finished shallower one stays valid.
        cut=plan.kept?Date.now()+(D==4?170:90):0
        late=false
        var z=tryColumn(next,-1,plan.depth,plan.z,9999)
        cut=0
        if(late){late=false;plan.col=plan.kept[0];plan.z=plan.kept[1];plan.n=W;plan.depth=99}
        else if(z>plan.z){plan.z=z;plan.col=next}
      }
      if(plan.n<W)return
      // A quick device looks further ahead; a slow one answers with what it has.
      var spent=Date.now()-plan.began
      if(plan.depth<[1,4,11,11,20][D]&&spent<[0,60,110,110,700][D]&&A(plan.z)<900){
        order.sort(function(q,r){return (r==plan.col)-(q==plan.col)||A(q-3)-A(r-3)})
        plan={n:0,z:-9999,col:-1,depth:plan.depth+1,began:Date.now(),kept:[plan.col,plan.z]}
        return
      }
      var col=plan.col,sure=plan.z>900
      plan=null
      // The easy rival sometimes picks a random column, but never misses its own win.
      if(!D&&!sure&&rand(3)==0){
        var free=order.filter(function(q){return landing(q)>=0})
        col=free[rand(free.length)]
      }
      drop(col,-1)
      dirty=true
    }else if(delay&&!--delay)plan={n:0,z:-9999,col:-1,depth:[1,3,5,5,6][D],began:Date.now()}
  }
  o.input=function(t,x,y){
    if(!t&&x>=171&&x<829&&y>84)o.play(F((x-171)/94))
  }
  o.hint=function(){
    if(delay||plan||fall||finish)return
    tip=o.best(turn,4)
    say('Spróbuj kolumny '+(tip+1))
  }
  o.draw=function(){
    o.info=finish?(winner==1?'Cztery w rzędzie!':winner?(o.local?'Cztery w rzędzie!':'Rywal ułożył czwórkę'):'Remis'):o.local?(turn==1?'Ruch: zielony':'Ruch: czerwony'):delay||plan||fall&&fall.p==1?'Ruch rywala':'Twój ruch'
    b.base()
    if(quiet()&&turn==1&&!delay&&!plan&&!fall&&!finish){
      var now=a.join('')
      if(coachFor!=now){coachFor=now;coach=o.best(1,5)}
      if(coach>=0)whisper(171+(coach+.5)*94,b.y(35)+53)
    }
    if(tip>=0)arrow(171+(tip+.5)*94,108,PI/2,gold,20)
    a.forEach(function(v,i){
      var x=b.x(i),y=b.y(i),empty=!v||fall&&fall.i==i
      box(x-45,y-45,90,90,'#2a5296',8)
      dot(x,y,38,empty?'#101e33':v==1?mint:red)
      if(!empty){
        dot(x,y,26,v==1?'#36c9ae':'#d94c4c')
        if(v==-1)dot(x,y,11,red)
        if(won&&won.indexOf(i)>=0){dot(x,y,17,white)}
      }
    })
    if(fall){
      var fx=b.x(fall.i)
      dot(fx,fall.y,38,fall.p==1?mint:red)
      dot(fx,fall.y,26,fall.p==1?'#36c9ae':'#d94c4c')
    }
  }
}
