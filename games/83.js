// Draw dominoes to 50 points. One player at each side, seven tiles each.
games[83]=function(o){
  var GOAL=50,hands,stock,chain,left,right,turn=1,points={},wait=0,sel=-1,tip=null,pause=0,passes=0,starter=1,note='',lead=0,rounds=0,own=o.net&&o.net.side==1?-1:1
  points[1]=points[-1]=0
  function round(){
    var all=[]
    for(var i=0;i<7;i++)for(var j=i;j<7;j++)all.push([i,j])
    if(o.net)seed=(o.net.seed+7919*++rounds)%2000000000
    all=shuffle(all)
    hands={}
    hands[1]=all.splice(0,7);hands[-1]=all.splice(0,7)
    stock=all;chain=[];left=right=-1;passes=0;sel=-1;tip=null
    turn=starter
    starter=-starter
    o.missing={}
    if(turn<0&&!o.local)wait=30
  }
  function fits(d,end){return !chain.length||d[0]==end||d[1]==end}
  // Moves are [number of the tile in the hand, side]; side -1 is the left end, 1 the right end.
  o.moves=function(side){
    var out=[]
    hands[side].forEach(function(d,i){
      if(!chain.length){out.push([i,1]);return}
      if(fits(d,left))out.push([i,-1])
      if(fits(d,right)&&(left!=right||!fits(d,left)))out.push([i,1])
    })
    return out
  }
  function pips(h){return h.reduce(function(n,d){return n+d[0]+d[1]},0)}
  o.choose=function(level){
    var list=o.moves(turn),hand=hands[turn]
    if(!list.length)return null
    if(level==0)return list[rand(list.length)]
    var best=null
    list.forEach(function(m){
      var d=hand[m[0]],z=(d[0]+d[1])*.9+(d[0]==d[1]?3+d[0]*.3:0),a=left,b=right,rest=hand.filter(function(q,i){return i!=m[0]})
      if(!chain.length){a=d[0];b=d[1]}
      else if(m[1]<0)a=d[0]==left?d[1]:d[0]
      else b=d[0]==right?d[1]:d[0]
      if(level>1){
        // Keep numbers that the hand still has, and leave ends that the other side lacked before.
        z+=rest.filter(function(q){return fits2(q,a,b)}).length*2.2
        var lack=o.missing[-turn]||[]
        if(lack.indexOf(a)>=0)z+=5
        if(lack.indexOf(b)>=0)z+=5
        if(level>2){
          var out=[]
          chain.forEach(function(q){out.push(q)})
          rest.concat([d]).forEach(function(q){out.push(q)})
          // How many tiles that are still unseen could the other side use?
          var unseen=0,usable=0
          for(var i=0;i<7;i++)for(var j=i;j<7;j++){
            if(out.some(function(q){return M.min(q[0],q[1])==i&&M.max(q[0],q[1])==j}))continue
            unseen++
            if(i==a||i==b||j==a||j==b)usable++
          }
          z-=unseen?usable/unseen*14:0
        }
      }
      z+=rand(100)/200
      if(!best||z>best[0])best=[z,m]
    })
    return best[1]
  }
  function fits2(d,a,b){return d[0]==a||d[1]==a||d[0]==b||d[1]==b}
  o.netTurn=function(){return turn>0?0:1}
  o.netReady=function(){return !pause&&!wait}
  o.netMove=function(q){if(q.m)o.play(q.m);else o.draws()}
  o.play=function(m){
    if(o.net)o.net.done({m:m},(hands[turn].length==1?starter:-turn)>0?0:1)
    var d=hands[turn].splice(m[0],1)[0]
    tip=null;sel=-1;passes=0
    if(!chain.length){chain.push([d[0],d[1]]);left=d[0];right=d[1]}
    else if(m[1]<0){if(d[1]!=left)d=[d[1],d[0]];chain.unshift(d);left=d[0]}
    else{if(d[0]!=right)d=[d[1],d[0]];chain.push(d);right=d[1]}
    sound('tap')
    dirty=true
    if(!hands[turn].length)return score(turn,pips(hands[-turn]))
    pass()
  }
  function pass(){turn=-turn;lead=0;if(turn<0&&!o.local)wait=26}
  o.draws=function(){
    if(o.moves(turn).length)return false
    if(o.net)o.net.done({d:1},(stock.length?turn:passes?starter:-turn)>0?0:1)
    o.missing[turn]=[left,right]
    if(stock.length){hands[turn].push(stock.pop());sound('tap');dirty=true;return true}
    say((o.local?'Gracz '+(turn>0?1:2):turn>0?'Ty':'Bot')+': brak ruchu')
    if(++passes>1){
      var a=pips(hands[1]),b=pips(hands[-1])
      return score(a==b?0:a<b?1:-1,A(a-b)),true
    }
    pass()
    return true
  }
  function score(who,n){
    if(who)points[who]+=n
    note=who?(o.local?'Rundę wygrywa gracz '+(who>0?1:2):who>0?'Wygrywasz rundę':'Rundę wygrywa bot')+': +'+n:'Runda bez punktów'
    sound(who>0||o.local?'point':'lose')
    pause=95
    if(points[1]>=GOAL||points[-1]>=GOAL){if(o.local)o.result=points[1]>points[-1]?'Wygrywa gracz 1!':'Wygrywa gracz 2!'}
  }
  round()
  o.probe=function(){return {hands:hands,chain:chain,left:left,right:right,turn:turn,points:points,stock:stock,busy:!!(wait||pause)}}
  o.keep=function(){return wait||pause?null:{h:hands[1],k:hands[-1],stock:stock,chain:chain,left:left,right:right,turn:turn,a:points[1],b:points[-1],starter:starter}}
  o.restore=function(q){hands[1]=q.h;hands[-1]=q.k;stock=q.stock;chain=q.chain;left=q.left;right=q.right;turn=q.turn;points[1]=q.a;points[-1]=q.b;starter=q.starter;wait=0}
  o.step=function(){
    if(pause){
      dirty=true
      if(!--pause){if(points[1]>=GOAL||points[-1]>=GOAL){o.winner=points[1]>points[-1]?0:1;return end(points[1]>points[-1])}round()}
      return
    }
    if(wait&&!--wait){
      dirty=true
      var m=o.choose(D)
      if(m)o.play(m);else{o.draws();if(turn<0&&!wait&&!pause)wait=16}
    }
  }
  function size(n){return M.min(76,740/n)}
  function hx(i,n){return 512+(i-(n-1)/2)*size(n)}
  o.input=function(t,x,y){
    if(t||wait||pause||turn<0&&!o.local)return
    var hand=hands[turn],n=hand.length
    if(y>606&&y<730){
      var i=F((x-hx(0,n))/size(n)+.5)
      if(!hand[i])return
      var list=o.moves(turn).filter(function(m){return m[0]==i})
      if(!list.length){sel=-1;say('Ta kostka nie pasuje do końców.');return}
      if(list.length==1)o.play(list[0]);else sel=i
      return
    }
    if(sel>=0&&y>150&&y<540){var m=[sel,x<512?-1:1];o.play(m)}
  }
  o.hint=function(){
    if(wait||pause||turn<0&&!o.local)return
    tip=o.choose(3)
    if(!tip)say(stock.length?'Nie masz pasującej kostki. Dobierz.':'Nie masz ruchu. Spasuj.')
  }
  function tile(d,x,y,s,up,edge,hidden){
    // s is half of the longer side; up draws it standing.
    c.save();c.translate(x,y);if(up)c.rotate(PI/2)
    box(-s+1,-s/2+3,s*2,s,'rgba(0,0,0,.3)',s*.16)
    box(-s,-s/2,s*2,s,hidden?'#3b5d9a':'#fffaf0',s*.16,edge||'#b9ad95')
    if(!hidden){
      line(0,-s*.36,0,s*.36,'#b9ad95',2)
      ;[0,1].forEach(function(k){
        var q=d[k],cx=k?s/2:-s/2,g=s*.25,spots={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,1,2,6,7,8]}[q]||[]
        spots.forEach(function(p){dot(cx+(p%3-1)*g,(F(p/3)-1)*g,s*.085,['','#d8393f','#2f62c9','#2f9255','#6d3fa8','#c9711a','#1b2540'][q])})
      })
    }
    c.restore()
  }
  o.draw=function(){
    o.info=(o.local?'Gracz 1  ':'Ty  ')+points[1]+'     '+(o.local?'Gracz 2  ':'Bot  ')+points[-1]
    box(126,76,772,690,'#1f6b57',18)
    // The chain runs in rows, turning at the edges like a snake.
    var n=chain.length,per=n>18?9:n>10?7:6,s=n>18?38:n>10?48:54,rows=M.ceil(n/per)||1
    chain.forEach(function(d,i){
      var r=F(i/per),k=i%per,back=r%2,w=s*2+4,x=512+((back?per-1-k:k)-(M.min(n,per)-1)/2)*w,y=344+(r-(rows-1)/2)*(s+22)
      if(rows>1)x=512+((back?per-1-k:k)-(per-1)/2)*w
      tile(back?[d[1],d[0]]:d,x,y,s,false,i==0||i==n-1?gold:null)
      if(k==per-1&&i<n-1)line(x+(back?-s+8:s-8),y+s/2,x+(back?-s+8:s-8),y+s/2+22,'rgba(255,255,255,.5)',5)
    })
    if(!n)txt(turn>0?'Zacznij dowolną kostką':'',512,344,24,'rgba(255,255,255,.75)')
    else txt('Końce:  '+left+'  i  '+right,512,560,20,'#bfe6d8')
    var other=o.net?-own:o.local?-turn:-1,mineSide=-other,hand=hands[mineSide],hide=hands[other]
    hide.forEach(function(d,i){tile(d,512+(i-(hide.length-1)/2)*M.min(44,560/hide.length),124,pause&&!o.local?30:28,true,null,!pause)})
    txt((o.local?'Gracz '+(other>0?1:2):'Bot')+': '+hide.length,190,190,18,'#bfe6d8')
    txt('Do dobrania: '+stock.length,820,190,18,'#bfe6d8')
    var ok=turn==mineSide&&!pause?o.moves(turn).map(function(m){return m[0]}):[]
    hand.forEach(function(d,i){
      var can=ok.indexOf(i)>=0
      c.globalAlpha=can||turn!=mineSide||pause?1:.5
      tile(d,hx(i,hand.length),668-(i==sel?16:0),M.min(50,size(hand.length)*.92),true,tip&&tip[0]==i||i==sel?gold:can?mint:null)
      c.globalAlpha=1
    })
    if(sel>=0||tip&&n){
      ;[-1,1].forEach(function(q){if(sel>=0||tip[1]==q)txt((q<0?'◀ ':'')+(q<0?left:right)+(q>0?' ▶':''),512+q*300,500,34,gold)})
      if(sel>=0)txt('Dotknij lewej albo prawej strony',512,590,19,gold)
    }
    if(pause)box(262,300,500,90,'rgba(10,20,45,.9)',20,gold),txt(note,512,346,26,white)
    else if(turn==mineSide&&!wait&&!ok.length)btn(392,582,240,54,stock.length?'Dobierz kostkę':'Pas',function(){o.draws()},gold)
    if(quiet()&&turn>0&&ok.length&&mode=='play'){if(o.seen!=n){o.seen=n;o.spy=o.choose(4)}if(o.spy&&hand[o.spy[0]])whisper(hx(o.spy[0],hand.length)+18,622)}
  }
}
