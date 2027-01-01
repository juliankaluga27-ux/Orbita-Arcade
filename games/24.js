games[24]=function(o){
  var s=52,x0=512-4*s,y0=100,p=58,edges={},used={},lines=[],turn=0,delay=0,tip=-1,plan=null,cutoff=0,late=false,coach=null
  function x(i){return x0+i%9*s}
  function y(i){return y0+F(i/9)*s}
  function edge(i,j){return i<j?i*200+j:j*200+i}
  function wall(i){
    var v=F(i/9)
    return i%9==0||i%9==8||((v==1||v==11)&&i%9!=4)
  }
  var near=seq(117,function(i){
    var out=[]
    if(i<9||i>=108)return out
    for(var v=-1;v<=1;v++)for(var u=-1;u<=1;u++){
      var j=i+u+9*v
      if(!u&&!v||i%9+u<0||i%9+u>8)continue
      if((j<9||j>=108)&&i%9!=4)continue
      if(wall(i)&&wall(j)&&(!u||!v))continue
      out.push(j)
    }
    return out
  }),walls=seq(117,wall)
  function opts(i){return near[i].filter(function(j){return !edges[edge(i,j)]})}
  // Moves needed to reach each goal mouth; a touched point gives a free extra move.
  function distances(){
    var cost={},now=[p],later,d=0,up=30,down=30
    cost[p]=0
    while(now.length&&(up==30||down==30)){
      later=[]
      for(var k=0;k<now.length;k++){
        var i=now[k]
        if(cost[i]!=d)continue
        if(i==13)up=M.min(up,d)
        if(i==103)down=M.min(down,d)
        var row=near[i]
        for(var n=0;n<row.length;n++){
          var j=row[n]
          if(j<9||j>=108||edges[edge(i,j)])continue
          var c2=d+(used[j]||walls[j]?0:1)
          if(cost[j]===undefined||cost[j]>c2){cost[j]=c2;if(c2==d)now.push(j);else later.push(j)}
        }
      }
      now=later
      d++
    }
    return [up,down]
  }
  // Value for the side to move. A bounce costs one unit of depth, a change of turn two.
  function search(side,depth,alpha,beta){
    if(Date.now()>cutoff){late=true;return 0}
    var list=opts(p)
    if(!list.length)return -900-depth
    if(depth<=0){
      var q=distances(),row=F(p/9)-6
      return side?(q[0]-q[1])*12+row*3+6:(q[1]-q[0])*12-row*3+6
    }
    if(side)list.reverse()
    for(var i=0;i<list.length;i++){
      var z=tryMove(list[i],side,depth,alpha,beta)
      if(late)return 0
      if(z>alpha)alpha=z
      if(alpha>=beta)break
    }
    return alpha
  }
  function tryMove(j,side,depth,alpha,beta){
    if(j<9)return side?-1000-depth:1000+depth
    if(j>=108)return side?1000+depth:-1000-depth
    var from=p,was=used[from],bounce=used[j]||walls[j],k=edge(from,j)
    edges[k]=1
    used[from]=1
    p=j
    var z=bounce?search(side,depth-1,alpha,beta):-search(1-side,depth-2,-beta,-alpha)
    p=from
    edges[k]=0
    used[from]=was
    return z
  }
  function newPlan(side,deepest,ms){
    return {side:side,depth:2,deepest:deepest,ends:Date.now()+ms,i:0,top:-9999,pick:-1,moves:opts(p).map(function(j){return {j:j,z:0}}),best:-1}
  }
  // Works for a short slice of a frame, so the screen keeps moving. True when the move is chosen.
  function work(q,slice){
    var until=Date.now()+slice
    if(q.moves.length==1){q.best=q.moves[0].j;return true}
    while(Date.now()<until){
      var m=q.moves[q.i]
      late=false
      cutoff=q.best<0?Infinity:M.min(q.ends,Date.now()+130)
      var z=tryMove(m.j,q.side,q.depth,q.top,9999)
      if(late)return true
      m.z=z
      if(z>q.top){q.top=z;q.pick=m.j}
      if(++q.i<q.moves.length)continue
      q.best=q.pick<0?q.moves[0].j:q.pick
      if(A(q.top)>899||q.depth>=q.deepest||Date.now()>q.ends)return true
      q.moves.sort(function(a,b){return b.z-a.z})
      q.depth+=2
      q.i=0
      q.top=-9999
      q.pick=-1
    }
    return false
  }
  function solve(side,deepest,ms){
    if(!opts(p).length)return -1
    var q=newPlan(side,deepest,ms)
    while(!work(q,50)){}
    return q.best
  }
  o.solve=solve
  o.probe=function(){return {p:p,turn:turn,opts:opts(p),used:used,wall:wall}}
  o.play=play
  o.netTurn=function(){return turn}
  o.netMove=play
  function play(j){
    edges[edge(p,j)]=1
    lines.push([p,j,turn])
    used[p]=1
    p=j
    if(o.net)o.net.done(j,used[j]||wall(j)?turn:1-turn)
    tip=-1
    coach=null
    dirty=true
    function finish(won){
      o.winner=won?0:1
      if(o.local)o.result=won?'Wygrywa zielony!':'Wygrywa czerwony!'
      end(won)
    }
    if(p<9||p>=108)return finish(p<9)
    if(!used[j]&&!wall(j))turn=1-turn
    else if(opts(p).length)sound('jump')
    if(!opts(p).length)return finish(turn==1)
    if(turn&&!o.local)delay=9
  }
  o.step=function(){
    if(plan){
      if(!work(plan,20))return
      var j=plan.best,free=opts(p)
      plan=null
      if(!D&&rand(4)==0)j=free[rand(free.length)]
      play(j)
    }else if(delay&&!--delay)plan=newPlan(1,[2,6,30,30,60][D],[200,500,1300,1300,3200][D])
  }
  o.input=function(t,X,Y){
    if(!t&&(!turn||o.local))opts(p).some(function(i){
      if(dist(X-x(i),Y-y(i))<26){
        play(i)
        return true
      }
    })
  }
  o.hint=function(){
    if(!turn||o.local)tip=solve(turn,12,220)
  }
  o.draw=function(){
    var mine=!turn||o.local
    o.info=o.local?(turn?'Ruch: czerwony, w dół':'Ruch: zielony, w górę'):turn?'Ruch rywala':'Atakuj w górę'
    box(x0,y0+s,8*s,10*s,'#165c52',0,white)
    line(x0,y0+6*s,x0+8*s,y0+6*s,'rgba(255,255,255,.25)',3)
    box(x0+3*s,y0,2*s,s,mint,4)
    box(x0+3*s,y0+11*s,2*s,s,red,4)
    for(var i=9;i<108;i++)dot(x(i),y(i),4,white)
    lines.forEach(function(e){line(x(e[0]),y(e[0]),x(e[1]),y(e[1]),e[2]?red:mint,5)})
    if(lines.length){var e=lines[lines.length-1];line(x(e[0]),y(e[0]),x(e[1]),y(e[1]),gold,3)}
    if(mine&&(!o.net||o.net.mine()))opts(p).forEach(function(j){
      // A ring marks a point that gives another move.
      if(used[j]||wall(j)){c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.arc(x(j),y(j),14,0,TA);c.stroke()}
      dot(x(j),y(j),j==tip?17:9,j==tip?gold:turn?'#ffb3b0':'#8ed5ff')
    })
    if(quiet()&&!turn){
      if(coach===null)coach=solve(0,10,120)
      if(coach>=0)whisper(x(coach),y(coach))
    }
    dot(x(p),y(p),17,navy)
    dot(x(p),y(p),13,white)
  }
}
