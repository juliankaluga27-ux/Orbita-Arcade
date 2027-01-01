games[23]=function(o){
  var b=board(11,11,57,198.5,102),track=[],colors=[red,'#45b991','#5097ff',gold],pawns=seq(4,function(){
    return [-1,-1,-1,-1]
  }),turn=0,dice=0,delay=0,tip=-1
  // Online: the colours of the players, in the order of the room.
  var team=o.net?o.net.count==2?[0,2]:seq(o.net.count,function(i){return i}):null,asked=false,said=null
  function rot(p,n){
    var x=p[0],y=p[1];
    while(n--){
      var t=x;
      x=10-y;
      y=t
    }
    return x+y*11
  }
  var arc=[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0]]
  for(var h=0;h<4;h++)arc.forEach(function(p){
    track.push(rot(p,h))
  })
  function cell(t,j){
    var p=pawns[t][j];
    return p<0?rot([1+j%2,1+F(j/2)],t):p<40?track[(p+10*t)%40]:rot([1+p-40,5],t)
  }
  function options(){
    var out=[];
    pawns[turn].forEach(function(p,i){
      var q=p<0?0:p+dice;
      if((p>=0||dice==6)&&q<=43&&pawns[turn].indexOf(q)<0)out.push(i)
    });
    return out
  }
  function advance(again){
    tip=-1;
    dice=0;
    // The one who moves says who is next, because others may hear about a player's exit a little later.
    if(said!==null)turn=said;else if(!again)turn=following(turn);
    said=null
    delay=human(turn)?0:13;
    dirty=true
  }
  function following(t){do{t=(t+1)%4}while(team&&(team.indexOf(t)<0||!o.net.stays(team.indexOf(t))&&team.some(function(q,i){return q!=t&&o.net.stays(i)})));return t}
  o.netTurn=function(){return team.indexOf(turn)}
  o.netReady=function(){return !delay}
  o.netEvent=function(type,d){if(type=='roll'&&!dice){asked=false;thrown(d.result[0])}}
  o.netMove=function(q){said=q.n;if(q.pass){dice=0;advance(false)}else play(q.i)}
  function roll(){
    if(dice||asked)return;
    if(o.net){asked=true;return o.net.send('roll',{sides:6,count:1},true)}
    thrown(rand(6)+1)
  }
  function thrown(n){
    dice=n;
    // The Hacket helper is a little luckier, but only against bots.
    if(quiet()&&!turn&&!o.local&&dice<6&&rand(5)==0)dice=6
    dirty=true;
    if(!options().length){
      delay=19;
      dice=-dice
    }else if(!human(turn))delay=16
  }
  function play(i){
    if(o.net){var n=dice==6?turn:following(turn);o.net.done({i:i,n:n},team.indexOf(n))}
    var p=pawns[turn];
    p[i]=p[i]<0?0:p[i]+dice;
    var k=cell(turn,i)
    if(p[i]<40)pawns.forEach(function(row,t){
      if(t!=turn)row.forEach(function(v,j){
        if(v>=0&&v<40&&cell(t,j)==k)row[j]=-1
      })
    })
    if(p.every(function(v){
      return v>=40
    })){
      if(team)o.winner=team.indexOf(turn)
      if(o.local)o.result=['Wygrywa czerwony!','Wygrywa zielony bot','Wygrywa niebieski!','Wygrywa żółty bot'][turn]
      return end(turn==0)
    }
    advance(dice==6)
  }
  function human(t){return team?team.indexOf(t)>=0:t==0||o.local&&t==2}
  // How many rival pawns could capture a pawn standing at progress v of colour t.
  function hunters(t,v){
    var n=0
    if(v<0||v>39)return 0
    for(var k=0;k<4;k++)if(k!=t)pawns[k].forEach(function(q){
      if(q<0||q>39)return
      var gap=(v+10*t-q-10*k+80)%40
      if(gap>0&&gap<7&&q+gap<40)n++
    })
    return n
  }
  function best(){
    var row=pawns[turn]
    function rank(k){
      var p=row[k],v=p<0?0:p+dice,r=p<0?32:dice
      if(v<40)for(var t=0;t<4;t++)if(t!=turn){
        var victim=pawns[t].indexOf((v+10*turn-10*t+40)%40)
        // Sending home a pawn that is nearly there hurts the most.
        if(victim>=0)r+=45+pawns[t][victim]
      }
      if(v>39&&p<40)r+=38
      if(p>39)r-=12
      return r+hunters(turn,p)*(8+p*.7)-hunters(turn,v)*(8+v*.7)
    }
    return options().sort(function(i,j){return rank(j)-rank(i)||row[j]-row[i]})[0]
  }
  o.step=function(){
    if(o.net&&!o.net.stays(team.indexOf(turn))&&!o.net.queued()){
      var s=o.net.turnNow()
      if(s>=0&&team[s]!=turn){turn=team[s];dice=delay=0;asked=false;dirty=true}
    }
    if(delay&&!--delay){
      if(dice<0){
        // Online the player who cannot move passes the turn on.
        if(!o.net)return advance(false)
        if(o.net.mine()&&!o.net.queued()){o.net.done({pass:1,n:following(turn)},team.indexOf(following(turn)));advance(false)}
      }else if(!dice)roll();else if(!human(turn)){
        var a=options();
        play(rand(100)<[45,80,100][o.local?1:D]?best():a[rand(a.length)])
      }
    }
  }
  o.input=function(t,x,y){
    if(t||!human(turn)||dice<=0)return;
    var k=b.at(x,y);
    options().some(function(i){
      if(cell(turn,i)==k){
        play(i);
        return true
      }
    })
  }
  o.hint=function(){
    if(!human(turn)||dice<0)return;
    if(!dice)roll();
    if(dice>0)tip=best()
  }
  o.draw=function(){
    o.info=(o.local?['Ruch: czerwony','Zielony bot','Ruch: niebieski','Żółty bot']:['Twój ruch','Zielony','Niebieski','Żółty'])[turn]+(dice?'    '+A(dice):'');
    b.base();
    track.forEach(function(k,i){
      b.tile(k,i%10==0?colors[F(i/10)]:white)
    })
    pawns.forEach(function(p,t){
      for(var j=0;j<4;j++){
        b.tile(rot([1+j,5],t),colors[t]);
        b.tile(rot([1+j%2,1+F(j/2)],t),'#304665')
      }
      p.forEach(function(v,i){
        var k=cell(t,i);
        dot(b.x(k),b.y(k),25,navy);
        dot(b.x(k),b.y(k),20,colors[t]);
        txt(i+1,b.x(k),b.y(k),21,navy);
        if(quiet()&&!turn&&!t&&dice>0&&best()==i)whisper(b.x(k)-17,b.y(k)+17)
        if(human(turn)&&t==turn&&dice>0&&options().indexOf(i)>=0)dot(b.x(k)+15,b.y(k)-16,tip==i?13:7,tip==i?gold:mint)
      })
    })
    btn(842,310,156,61,dice?String(A(dice)):'Rzuć',function(){
      if(human(turn)&&!dice&&(!o.net||o.net.mine()))roll()
    },human(turn)?gold:null)
  }
}
