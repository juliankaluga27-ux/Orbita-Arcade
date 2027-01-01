games[55]=function(o){
  var N=10,big=board(N,N,57,152,122),small=board(N,N,15,734,222),FLEET=[4,3,3,2,2,2,1,1,1,1],who=0,phase='place',delay=0,tip=-1,held=null,last=[-1,-1],info=''
  // Each side: ships as [x, y, vertical, length] and the shots it has received (1 water, 2 hit, 3 sunk).
  var sides=[{ships:[],shots:empty()},{ships:[],shots:empty()}]
  function empty(){return seq(N*N,function(){return 0})}
  function cells(s){return seq(s[3],function(k){return (s[1]+(s[2]?k:0))*N+s[0]+(s[2]?0:k)})}
  function around(i,fn){
    for(var y=-1;y<2;y++)for(var x=-1;x<2;x++){
      var X=i%N+x,Y=F(i/N)+y
      if(X>=0&&Y>=0&&X<N&&Y<N)fn(Y*N+X)
    }
  }
  // Ships may not touch, not even with corners.
  function fits(s,ships){
    if(s[0]<0||s[1]<0||s[0]+(s[2]?1:s[3])>N||s[1]+(s[2]?s[3]:1)>N)return false
    var taken={}
    ships.forEach(function(q){if(q!=s)cells(q).forEach(function(i){around(i,function(j){taken[j]=1})})})
    return cells(s).every(function(i){return !taken[i]})
  }
  function scatter(){
    for(;;){
      var ships=[],ok=true
      for(var n=0;n<FLEET.length&&ok;n++)for(var t=0;;t++){
        var s=[rand(N),rand(N),rand(2),FLEET[n]]
        if(fits(s,ships)){ships.push(s);break}
        if(t>200){ok=false;break}
      }
      if(ok)return ships
    }
  }
  if(o.net)seed=(seed+977*(o.net.side+1)+Date.now()%9999)%2000000000
  sides[0].ships=scatter()
  sides[1].ships=scatter()
  function shipAt(side,i){return side.ships.filter(function(s){return cells(s).indexOf(i)>=0})[0]}
  function shoot(i){
    var side=sides[1-who],s=shipAt(side,i)
    if(side.shots[i])return false
    last[1-who]=i
    tip=-1
    dirty=true
    if(!s){side.shots[i]=1;sound('tap');return 'water'}
    side.shots[i]=2
    if(cells(s).every(function(j){return side.shots[j]==2})){
      cells(s).forEach(function(j){side.shots[j]=3;around(j,function(k){if(!side.shots[k])side.shots[k]=1})})
      sound('win')
      if(side.ships.every(function(q){return side.shots[cells(q)[0]]==3})){
        if(o.local)o.result=who?'Wygrywa gracz 2!':'Wygrywa gracz 1!'
        if(o.net)o.winner=who?1-o.net.side:o.net.side
        end(!who)
        return 'end'
      }
      return 'sunk'
    }
    sound('point')
    return 'hit'
  }
  // Counts how many ways the remaining ships could cover every field. Better bots trust the count more.
  o.aim=function(shots,skill){
    var left=FLEET.slice(),heat=empty(),hurt=[],i
    var gone={}
    shots.forEach(function(v,i){
      if(v==2)hurt.push(i)
      if(v!=3||gone[i])return
      var n=0,d=i%N<9&&shots[i+1]==3?1:N
      for(var j=i;j<N*N&&shots[j]==3;j+=d){gone[j]=1;n++;if(d==1&&j%N==9)break}
      left.splice(left.indexOf(n),1)
    })
    left.forEach(function(length){
      for(var v=0;v<(length>1?2:1);v++)for(var y=0;y<N;y++)for(var x=0;x<N;x++){
        if(x+(v?1:length)>N||y+(v?length:1)>N)continue
        var list=cells([x,y,v,length]),hits=0,ok=true
        for(var k=0;k<list.length;k++){if(shots[list[k]]==1||shots[list[k]]==3){ok=false;break}if(shots[list[k]]==2)hits++}
        if(!ok||hurt.length&&hits<hurt.length||hits==length)continue
        list.forEach(function(j){if(!shots[j])heat[j]+=1+length*.2})
      }
    })
    var free=[],best=-1,pick=-1
    shots.forEach(function(v,i){if(!v)free.push(i)})
    if(!hurt.length&&rand(100)>=skill)return free[rand(free.length)]
    if(hurt.length&&rand(100)<(skill<20?55:skill<60?28:0))return free[rand(free.length)]
    // Weaker bots waste some shots on fields where a ship hardly fits.
    if(rand(100)<(skill<20?34:skill<60?15:skill<90?5:0))return free.slice().sort(function(p,q){return heat[p]-heat[q]})[rand(M.min(6,free.length))]
    free.forEach(function(i){
      var h=heat[i]*(1+rand(10)*.012)
      if(h>best){best=h;pick=i}
    })
    return pick
  }
  function skill(){return [0,45,80,100,100][D]}
  function botAim(){
    var shots=sides[0].shots
    // The master compares several looks and remembers where players like to hide: near the edges.
    if(D==4&&shots.indexOf(2)<0){
      var one=o.aim(shots,100),two=o.aim(shots,100)
      function edge(i){return M.min(i%N,9-i%N,F(i/N),9-F(i/N))}
      return edge(two)<edge(one)?two:one
    }
    return o.aim(shots,skill())
  }
  o.probe=function(){return {sides:sides,who:who,phase:phase}}
  // Online: side 0 is always the player of this device. Fleets travel once; the other one stays hidden on the screen.
  var fleets=0
  o.netTurn=function(){return who?1-o.net.side:o.net.side}
  o.netFree=function(){return phase!='play'}
  o.netEvent=function(type,d,i){
    if(type!='fleet')return
    var k=i==o.net.side?0:1
    if(fleets&1<<k)return
    sides[k].ships=d
    fleets|=1<<k
    if(!k)phase='wait'
    if(fleets==3){phase='play';who=o.net.side;dirty=true}
  }
  o.netReady=function(){return !delay}
  o.netMove=function(i,side){who=side==o.net.side?0:1;var r=shoot(i);if(r&&r!='end'){if(r=='water')who=1-who}}
  o.begin=function(){
    if(o.net){if(phase=='place'){phase='wait';o.net.send('fleet',sides[0].ships,true)}return}
    if(o.local&&who==0&&phase=='place'){who=1;phase='pass';info='placing';return}
    who=0
    phase=o.local?'pass':'play'
    info=''
  }
  function after(result){
    if(result!='water'||mode!='play')return
    if(o.net){who=1-who;return}
    if(o.local){phase='turn';delay=26}
    else{who=1-who;if(who)delay=20}
  }
  o.fire=function(i){if(o.net){if(phase!='play'||who||sides[1].shots[i])return;o.net.done(i,shipAt(sides[1],i)?o.net.side:1-o.net.side)}if(phase=='play'&&!delay&&(!who||o.local)){var r=shoot(i);if(r)after(r)}}
  o.step=function(){
    if(!delay||--delay)return
    dirty=true
    if(phase=='turn'){who=1-who;phase='pass';return}
    if(who&&!o.local){
      var r=shoot(botAim())
      if(r=='water')who=0
      else if(r!='end')delay=20
    }
  }
  o.input=function(t,x,y){
    if(phase=='pass'){if(!t&&y>90)phase=info=='placing'?'place':'play';return}
    var i=big.at(x,y)
    if(phase=='place'){
      var mine=sides[who].ships
      if(!t&&i>=0){
        var s=shipAt(sides[who],i)
        held=s?{s:s,from:s.slice(),dx:i%N-s[0],dy:F(i/N)-s[1],moved:false}:null
      }
      if(!held)return
      if(t==1&&i>=0){
        held.s[0]=limit(i%N-held.dx,0,N-(held.s[2]?1:held.s[3]))
        held.s[1]=limit(F(i/N)-held.dy,0,N-(held.s[2]?held.s[3]:1))
        if(held.s[0]!=held.from[0]||held.s[1]!=held.from[1])held.moved=true
      }
      if(t==2){
        if(!held.moved){
          // A tap turns the ship; near an edge it slides back onto the board.
          held.s[2]=1-held.s[2]
          held.s[0]=M.min(held.s[0],N-(held.s[2]?1:held.s[3]))
          held.s[1]=M.min(held.s[1],N-(held.s[2]?held.s[3]:1))
        }
        if(!fits(held.s,mine)){for(var k=0;k<4;k++)held.s[k]=held.from[k];say('Statki nie mogą się stykać.')}
        held=null
      }
      return
    }
    if(!t&&i>=0)o.fire(i)
  }
  o.cancelInput=function(){if(held){for(var k=0;k<4;k++)held.s[k]=held.from[k];held=null}}
  o.hint=function(){if(phase=='play'&&!delay)tip=o.aim(sides[1-who].shots,100)}
  function hull(b,s,size,bad){
    var x=b.x(s[1]*N+s[0]),y=b.y(s[1]*N+s[0]),w=size*(s[2]?1:s[3]),h=size*(s[2]?s[3]:1),m=size*.12
    box(x-size/2+m,y-size/2+m,w-m*2,h-m*2,bad?red:'#8ea3bd',size*.36,'#e6eef8')
    for(var k=0;size>30&&k<s[3];k++)dot(x+(s[2]?0:k*size),y+(s[2]?k*size:0),size*.13,navy)
  }
  function mark(b,i,v,size){
    var x=b.x(i),y=b.y(i)
    if(v==1)dot(x,y,size*.12,'rgba(255,255,255,.75)')
    if(v>1){dot(x,y,size*.36,v==3?'#a82f3d':'#ff7a45');dot(x,y,size*.18,v==3?'#ff9aa3':'#ffe08a')}
  }
  o.draw=function(){
    var name=o.local?'Gracz '+(who+1):who?'Rywal celuje':'Twój strzał'
    o.info=phase=='place'?(o.local?name+': ':'')+'Ustaw flotę':phase=='pass'?name:name
    if(phase=='wait')o.info='Czekam na flotę rywala'
    if(phase=='pass'){
      box(132,86,760,660,fade,24)
      txt('Podaj urządzenie: gracz '+(who+1),512,360,36,gold)
      txt(info=='placing'?'Teraz ustawisz swoją flotę.':'Druga osoba nie patrzy na ekran.',512,418,23,white)
      txt('Dotknij, gdy będziesz gotowy.',512,466,23,mint)
      return
    }
    box(143,113,588,588,'#10365c',12,'#4b86b8')
    var enemy=sides[1-who===1||!o.local?1:0],own=sides[o.local?who:0],place=phase=='place'
    var target=o.local?sides[1-who]:enemy
    seq(N*N,function(i){big.tile(i,(i%N+F(i/N))%2?'#1a5585':'#1d5d90')})
    if(place)sides[who].ships.forEach(function(s){hull(big,s,57,!fits(s,sides[who].ships))})
    else{
      target.ships.forEach(function(s){if(target.shots[cells(s)[0]]==3)hull(big,s,57)})
      target.shots.forEach(function(v,i){mark(big,i,v,57)})
      if(last[o.local?1-who:1]>=0){var i=last[o.local?1-who:1];c.strokeStyle=gold;c.lineWidth=3;c.strokeRect(big.x(i)-27,big.y(i)-27,54,54)}
      if(tip>=0)dot(big.x(tip),big.y(tip),15,gold)
      if(quiet()&&!who&&!delay&&!o.local){var ship=sides[1].ships.filter(function(s){return sides[1].shots[cells(s)[0]]!=3})[0];if(ship)whisper(big.x(cells(ship)[0])+22,big.y(cells(ship)[0])+22)}
      box(728,216,162,162,'#10365c',6,'#4b86b8')
      txt('Twoja flota',809,196,18,white)
      own.ships.forEach(function(s){hull(small,s,15)})
      own.shots.forEach(function(v,i){mark(small,i,v,17)})
      txt('Zostało rywalowi',809,416,17,white)
      var y=444
      ;[4,3,2,1].forEach(function(n){
        var left=target.ships.filter(function(s){return s[3]==n&&target.shots[cells(s)[0]]!=3}).length
        for(var k=0;k<n;k++)box(746+k*18,y-7,15,14,left?'#8ea3bd':'#3a4a63',4)
        txt('× '+left,866,y,18,left?white:'#6d7f99')
        y+=31
      })
    }
    if(place){
      btn(900,300,112,58,'Losuj',function(){sides[who].ships=scatter()})
      btn(900,372,112,58,'Gotowe',function(){o.begin()},gold)
      txt('Przesuń statek palcem. Dotknij, żeby go obrócić.',437,724,20,white,'center',560)
    }
  }
}
