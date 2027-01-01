// Dots and boxes. Lines are numbered: horizontal ones first, then vertical ones.
games[82]=function(o){
  var N=[4,5,5,5,6][D],C=F(520/N),X=512-N*C/2,Y=158,H=N*(N+1),lines=seq(2*H,function(){return 0}),own=seq(N*N,function(){return 0}),turn=1,wait=0,tip=-1,last=-1,hover=-1
  var count={}
  count[1]=count[-1]=0
  function sides(i){var x=i%N,y=F(i/N);return [y*N+x,(y+1)*N+x,H+y*(N+1)+x,H+y*(N+1)+x+1]}
  var around=seq(N*N,sides),touch=seq(2*H,function(l){return seq(N*N,function(i){return i}).filter(function(i){return around[i].indexOf(l)>=0})})
  function missing(a,i){return 4-around[i].reduce(function(n,l){return n+(a[l]?1:0)},0)}
  function empties(a){var out=[];for(var i=0;i<a.length;i++)if(!a[i])out.push(i);return out}
  function captures(a,l){return touch[l].filter(function(i){return missing(a,i)==1}).length}
  function safe(a,l){return touch[l].every(function(i){return missing(a,i)>2})}
  // Boxes the other side takes after a line that gives something away.
  function gift(a,l){
    a=a.slice();a[l]=1
    var n=0,go=true
    while(go){go=false;for(var i=0;i<N*N;i++)if(missing(a,i)==1){around[i].forEach(function(q){if(!a[q]){n+=captures(a,q);a[q]=1}});go=true}}
    return n
  }
  // Exact play near the end: the best difference of boxes for the side to move.
  var memo,nodes
  function solve(a,left,alpha,beta){
    if(!left.length)return 0
    var key=left.join(),known=memo[key]
    if(known!==undefined)return known
    if(++nodes>26000)return 0
    // Always take a box whose fourth line joins no other almost full box.
    var best=-99,full=true,floor=alpha
    var list=left.slice().sort(function(p,q){return captures(a,q)-captures(a,p)})
    for(var k=0;k<list.length;k++){
      var l=list[k],n=captures(a,l),rest=left.filter(function(q){return q!=l})
      a[l]=1
      var z=n?n+solve(a,rest,alpha-n,beta-n):-solve(a,rest,-beta,-alpha)
      a[l]=0
      if(z>best)best=z
      if(z>alpha)alpha=z
      if(alpha>=beta){full=false;break}
      if(n&&touch[l].every(function(i){return missing(a,i)!=2}))break
    }
    if(full&&best>floor)memo[key]=best
    return best
  }
  o.choose=function(level){
    var a=lines,left=empties(a),take=left.filter(function(l){return captures(a,l)}),calm=left.filter(function(l){return safe(a,l)})
    if(level==0&&rand(3)==0)return left[rand(left.length)]
    if(level>1&&left.length<=(level==4?16:12)){
      memo={};nodes=0
      var best=-99,pick=left[0]
      left.forEach(function(l){
        var n=captures(a,l),rest=left.filter(function(q){return q!=l})
        a[l]=1
        var z=n?n+solve(a,rest,-99,99):-solve(a,rest,-99,99)
        a[l]=0
        if(z>best){best=z;pick=l}
      })
      if(nodes<=26000)return pick
    }
    if(take.length){
      // Leaving the last two boxes of a chain keeps the move with the other side.
      if(level==4&&!calm.length&&left.length>8){
        var chain=0,b=a.slice(),order=[],go=true
        while(go){go=false;for(var i=0;i<left.length;i++)if(!b[left[i]]&&captures(b,left[i])){chain+=captures(b,left[i]);order.push(left[i]);b[left[i]]=1;go=true}}
        if(chain==2&&order.length==2&&empties(b).length>3&&M.min.apply(M,empties(b).map(function(l){return gift(b,l)}))>2){
          // Close the chain from its far end instead of taking both.
          var end2=touch[order[1]].length>1||captures(a,order[1])==0?order[1]:-1
          if(end2>=0&&!captures(a,end2))return end2
        }
      }
      return take.sort(function(p,q){return captures(a,q)-captures(a,p)})[0]
    }
    if(calm.length)return calm[rand(calm.length)]
    // The normal level does not count how many boxes it gives away.
    if(level<2)return left[rand(left.length)]
    var costs=left.map(function(l){return [gift(a,l),l]}).sort(function(p,q){return p[0]-q[0]})
    return costs[0][1]
  }
  o.play=function(l){
    if(l<0||lines[l]||wait&&turn<0&&!o.local&&!o.bot)return false
    var got=touch[l].filter(function(i){return missing(lines,i)==1})
    lines[l]=turn
    if(o.net)o.net.done(l,(got.length?turn:-turn)>0?0:1)
    last=l
    tip=-1
    got.forEach(function(i){own[i]=turn;count[turn]++;burst(cx(i),cy(i))})
    sound(got.length?'point':'tap')
    if(count[1]+count[-1]==N*N){
      o.winner=count[1]==count[-1]?-1:count[1]>count[-1]?0:1
      if(count[1]==count[-1]){o.result='Remis';return end(false),true}
      if(o.local)o.result=count[1]>count[-1]?'Wygrywa gracz 1!':'Wygrywa gracz 2!'
      end(count[1]>count[-1])
      return true
    }
    if(!got.length)turn=-turn
    if(turn<0&&!o.local)wait=got.length?14:22
    return true
  }
  function cx(i){return X+(i%N+.5)*C}
  function cy(i){return Y+(F(i/N)+.5)*C}
  function ends(l){
    if(l<H)return [X+l%N*C,Y+F(l/N)*C,X+(l%N+1)*C,Y+F(l/N)*C]
    l-=H
    return [X+l%(N+1)*C,Y+F(l/(N+1))*C,X+l%(N+1)*C,Y+(F(l/(N+1))+1)*C]
  }
  o.probe=function(){return {lines:lines,own:own,turn:turn,count:count,wait:wait}}
  o.keep=function(){return wait?null:{lines:lines,own:own,turn:turn,a:count[1],b:count[-1]}}
  o.restore=function(q){lines=q.lines;own=q.own;turn=q.turn;count[1]=q.a;count[-1]=q.b}
  o.netTurn=function(){return turn>0?0:1}
  o.netMove=function(l){o.play(l)}
  o.step=function(){if(wait&&!--wait){o.bot=true;o.play(o.choose(D));o.bot=false;dirty=true}}
  function near(x,y){
    var best=-1,far=C*.36
    for(var l=0;l<lines.length;l++){
      if(lines[l])continue
      var e=ends(l),d=dist(x-limit(x,e[0],e[2]),y-limit(y,e[1],e[3]))
      if(d<far){far=d;best=l}
    }
    return best
  }
  o.input=function(t,x,y){
    if(turn<0&&!o.local){hover=-1;return}
    hover=near(x,y)
    if(t==2){var l=hover;hover=-1;if(l>=0)o.play(l)}
  }
  o.hint=function(){if(turn>0||o.local)tip=o.choose(M.max(2,D))}
  o.draw=function(){
    o.info=(o.local?'Gracz 1  ':'Ty  ')+count[1]+'     '+(o.local?'Gracz 2  ':'Bot  ')+count[-1]
    box(X-40,Y-40,N*C+80,N*C+80,'#f6eedc',22)
    own.forEach(function(q,i){if(q){box(cx(i)-C/2+5,cy(i)-C/2+5,C-10,C-10,q>0?'#bfe8ff':'#ffd3cd',8);txt(q>0?'★':'●',cx(i),cy(i)+2,C*.4,q>0?'#2d8fd0':'#e0594d')}})
    lines.forEach(function(q,l){
      var e=ends(l)
      if(q)line(e[0],e[1],e[2],e[3],l==last?q>0?'#1467a8':'#b3261e':q>0?'#2d8fd0':'#e0594d',10)
      else line(e[0],e[1],e[2],e[3],l==tip?gold:l==hover?(turn>0?'#2d8fd0':'#e0594d'):'rgba(27,37,64,.1)',l==tip||l==hover?10:4)
    })
    for(var i=0;i<(N+1)*(N+1);i++)dot(X+i%(N+1)*C,Y+F(i/(N+1))*C,9,navy)
    if(quiet()&&turn>0&&!wait&&mode=='play'){if(o.seen!=last){o.seen=last;o.spy=o.choose(4)}var e=ends(o.spy);whisper((e[0]+e[2])/2,(e[1]+e[3])/2)}
    txt(turn>0?o.local?'Ruch gracza 1':'Twój ruch':o.local?'Ruch gracza 2':'Bot myśli…',512,Y-60,20,turn>0?'#8fd0f5':'#ffb3ab')
  }
}
