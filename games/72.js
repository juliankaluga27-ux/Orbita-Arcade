games[72]=function(o){
  var W=100,H=132,count=D?3:1,list=klondikeDeals[D?1:0],deal=classic(72)&&!o.daily?list[10+rand(M.max(1,list.length-10))]:list[o.daily?10+rand(M.max(1,list.length-10)):L]
  var hist=[],drag=null,tip=null,moved=0,s=setUp(deal||1),flying=false
  function setUp(n){
    var deck=dealDeck(n,seq(52,function(i){return i})),cols=seq(7,function(i){var part=deck.splice(0,i+1);return {down:part.slice(0,i),up:part.slice(i)}})
    return {stock:deck,waste:[],found:[0,0,0,0],cols:cols}
  }
  function cx(i){return 136+i*109}
  function step(col){
    var room=520-H,need=col.down.length*13+M.max(0,col.up.length-1)*33
    return need>room?room/need:1
  }
  function cy(i,k,up){var col=s.cols[i],f=step(col);return 234+(up?col.down.length*13+k*33:k*13)*f}
  function fitsColumn(card,i){
    var up=s.cols[i].up,top=up[up.length-1]
    return up.length?cardRank(top)==cardRank(card)+1&&cardRed(top)!=cardRed(card):!s.cols[i].down.length&&cardRank(card)==12
  }
  function fitsHome(card){return s.found[cardSuit(card)]==cardRank(card)}
  // Moves: ['deal'], ['waste',to] and [from column, index, to]; to is a column number or 7 for the foundations.
  function cardsOf(m){return m[0]=='waste'?s.waste.slice(-1):s.cols[m[0]].up.slice(m[1])}
  o.moves=function(){
    var out=[],top=s.waste[s.waste.length-1],i,k,j
    function targets(card,from,k,last,make){
      if(last&&fitsHome(card))out.push(make(7))
      for(var j=0;j<7;j++)if(j!=from&&fitsColumn(card,j)){
        // Moving a king from an open empty column changes nothing.
        if(from>=0&&!k&&!s.cols[from].down.length&&cardRank(card)==12)continue
        out.push(make(j))
        if(cardRank(card)==12)break
      }
    }
    if(top!==undefined)targets(top,-1,0,true,function(j){return ['waste',j]})
    for(i=0;i<7;i++)for(k=0;k<s.cols[i].up.length;k++)(function(i,k){targets(s.cols[i].up[k],i,k,k==s.cols[i].up.length-1,function(j){return [i,k,j]})})(i,k)
    for(k=0;k<4;k++)if(s.found[k])for(j=0;j<7;j++)if(fitsColumn(k*13+s.found[k]-1,j)&&s.cols[j].up.length)out.push(['home',k,j])
    if(s.stock.length||s.waste.length)out.push(['deal'])
    return out
  }
  o.play=function(m,silent){
    if(!silent){hist.push(JSON.stringify(s));if(hist.length>300)hist.shift()}
    tip=null
    moved++
    if(m[0]=='deal'){
      if(s.stock.length)for(var i=0;i<count&&s.stock.length;i++)s.waste.push(s.stock.pop())
      else{s.stock=s.waste.reverse();s.waste=[]}
    }else{
      var part,to=m[m.length-1]
      if(m[0]=='waste')part=[s.waste.pop()]
      else if(m[0]=='home'){part=[m[1]*13+s.found[m[1]]-1];s.found[m[1]]--}
      else{
        var col=s.cols[m[0]]
        part=col.up.splice(m[1])
        if(!col.up.length&&col.down.length)col.up=[col.down.pop()]
      }
      if(to==7)s.found[cardSuit(part[0])]++
      else s.cols[to].up=s.cols[to].up.concat(part)
    }
    if(!silent){sound(m[m.length-1]==7?'point':'tap');dirty=true}
    if(s.found[0]+s.found[1]+s.found[2]+s.found[3]==52){flying=false;if(!silent)end(true);return}
  }
  o.probe=function(){return {s:s,moves:o.moves()}}
  // Everything is face up and the stock is used: the rest needs no thinking.
  function clear(){return !s.stock.length&&s.waste.length<2&&s.cols.every(function(q){return !q.down.length})}
  o.worth=function(m){
    if(m[0]=='deal')return 1
    if(m[0]=='home')return -5
    var to=m[m.length-1],card=cardsOf(m)[0],r=cardRank(card)
    if(to==7){
      // Low cards may go at once; higher ones when both cards of the other colour are safe.
      var other=s.found.filter(function(n,k){return cardRed(k*13)!=cardRed(card)})
      return r<2||M.min(other[0],other[1])>=r-1?90:30
    }
    if(m[0]=='waste')return r==12?45:40
    if(!m[1])return s.cols[m[0]].down.length?60+s.cols[m[0]].down.length:s.waste.concat(s.stock).some(function(k){return cardRank(k)==12})||s.cols.some(function(q){return q.down.length&&cardRank(q.up[0])==12})?25:-3
    // Splitting a run pays only when the card under it can go up.
    return fitsHome(s.cols[m[0]].up[m[1]-1])?35:-4
  }
  function best(){return o.moves().map(function(m){return [o.worth(m),m]}).sort(function(a,b){return b[0]-a[0]})[0]}
  o.hint=function(){
    var b=best()
    if(b&&b[0]>0){tip=b[1];if(tip[0]=='deal')say('Dobierz kartę.')}else say('Cofnij kilka ruchów i spróbuj inaczej.')
  }
  o.step=function(){
    if(flying&&tick%3==0){
      var m=o.moves().filter(function(q){return q[q.length-1]==7})[0]
      if(m)o.play(m);else if(s.stock.length||s.waste.length)o.play(['deal']);else flying=false
    }
  }
  function find(x,y){
    if(y<228){
      if(x<cx(0)+W+4)return ['deal']
      if(x<cx(3)-4)return s.waste.length?['waste']:null
      var k=F((x-cx(3)+4)/109)
      return k>=0&&k<4&&s.found[k]?['home',k]:null
    }
    var i=F((x-cx(0)+4)/109),col=s.cols[i]
    if(!col)return null
    for(var j=col.up.length-1;j>=0;j--)if(y>=cy(i,j,true)&&y<cy(i,j,true)+H+(j==col.up.length-1?20:0))return [i,j]
    return null
  }
  function target(x,y){
    if(y<228)return x>cx(3)-20?7:-1
    var i=F((x-cx(0)+4)/109)
    return i>=0&&i<7?i:-1
  }
  o.input=function(t,x,y,a){
    if(flying)return
    if(!t){
      var q=find(x,y)
      drag=q&&{from:q,x:x,y:y,sx:x,sy:y}
      return
    }
    if(!drag)return
    drag.x=x;drag.y=y
    if(t==1)return
    var d=drag,from=d.from,list=o.moves().filter(function(m){return m[0]==from[0]&&(m[0]=='deal'||m[0]=='waste'||m[1]==from[1])})
    drag=null
    if(dist(d.x-d.sx,d.y-d.sy)>14){
      if(from[0]=='deal')return
      var to=target(d.x,d.y),hit=list.filter(function(m){return m[m.length-1]==to})[0]
      // A king may go to any empty column, not only the first one found.
      if(!hit&&to>=0&&to<7&&from[0]!='home'&&from[0]!==to&&fitsColumn(cardsOf(from)[0],to))hit=from[0]=='waste'?['waste',to]:[from[0],from[1],to]
      if(hit)o.play(hit)
      return
    }
    if(from[0]=='deal'&&!s.stock.length&&!s.waste.length)return
    if(from[0]=='home')return
    list.sort(function(m,n){return o.worth(n)-o.worth(m)})
    if(list.length)o.play(list[0]);else say('Ta karta nie ma teraz ruchu.')
  }
  o.undo=function(){if(hist.length&&!flying){s=JSON.parse(hist.pop());tip=null;moved++}}
  o.keep=function(){return {s:s,moved:moved,deal:deal}}
  o.restore=function(q){s=q.s;moved=q.moved;deal=q.deal}
  o.draw=function(){
    o.info='Ruchy  '+moved+'    Rozdanie '+deal
    box(126,76,772,690,'#17694f',18)
    var lit=function(name,k){return tip&&tip[0]===name&&(k===undefined||tip[1]===k)?gold:null},taken=drag&&dist(drag.x-drag.sx,drag.y-drag.sy)>14?drag.from:null
    if(s.stock.length)drawCard(0,cx(0),84,W,H,false);else{cardPlace(cx(0),84,W,H);txt('↻',cx(0)+W/2,150,46,'rgba(255,255,255,.6)')}
    if(lit('deal'))box(cx(0)-3,81,W+6,H+6,'rgba(255,207,80,.2)',11,gold)
    txt(s.stock.length||'',cx(0)+W/2,206,17,white)
    var shown=s.waste.slice(-count)
    if(!shown.length)cardPlace(cx(1),84,W,H)
    shown.forEach(function(k,i){if(!(taken&&taken[0]=='waste'&&i==shown.length-1))drawCard(k,cx(1)+i*30,84,W,H,true,i==shown.length-1?lit('waste'):null)})
    s.found.forEach(function(n,k){
      n-=taken&&taken[0]=='home'&&taken[1]==k?1:0
      if(n)drawCard(k*13+n-1,cx(3+k),84,W,H,true);else cardPlace(cx(3+k),84,W,H,k)
    })
    s.cols.forEach(function(col,i){
      if(!col.down.length&&!col.up.length)cardPlace(cx(i),234,W,H)
      col.down.forEach(function(k,j){drawCard(k,cx(i),cy(i,j),W,H,false)})
      col.up.forEach(function(k,j){if(!(taken&&taken[0]===i&&j>=taken[1]))drawCard(k,cx(i),cy(i,j,true),W,H,true,tip&&tip[0]===i&&j>=tip[1]?gold:null)})
      if(tip&&tip[0]!='deal'&&tip[tip.length-1]===i)arrow(cx(i)+W/2,cy(i,M.max(0,col.up.length-1),true)+H+18,-PI/2,gold,14)
    })
    if(tip&&tip[tip.length-1]===7)txt('▲',cx(3)+W/2+109*cardSuit(cardsOf(tip)[0]),226,22,gold)
    if(taken)(taken[0]=='home'?[taken[1]*13+s.found[taken[1]]-1]:cardsOf(taken)).forEach(function(k,j){drawCard(k,drag.x-W/2,drag.y-34+j*33,W,H,true,mint)})
    btn(910,120,104,58,'Cofnij',o.undo)
    if(clear()&&!flying)btn(910,200,104,58,'Dokończ',function(){flying=true},gold)
  }
}
