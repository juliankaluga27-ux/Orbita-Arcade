games[23]=function(o){
  var b=board(11,11,57,198.5,102),track=[],colors=[red,'#45b991','#5097ff',gold],pawns=seq(4,function(){
    return [-1,-1,-1,-1]
  }),turn=0,dice=0,delay=0,tip=-1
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
    if(!again)turn=(turn+1)%4;
    delay=turn?13:0;
    dirty=true
  }
  function roll(){
    if(dice)return;
    dice=rand(6)+1;
    dirty=true;
    if(!options().length){
      delay=19;
      dice=-dice
    }else if(turn)delay=16
  }
  function play(i){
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
    }))return end(turn==0);
    advance(dice==6)
  }
  function best(){
    return options().sort(function(i,j){
      function rank(k){
        var p=pawns[turn][k],v=p<0?0:p+dice,r=p<0?35:v;
        for(var t=0;t<4;t++)if(t!=turn&&v<40&&pawns[t].indexOf((v+10*turn-10*t+40)%40)>=0)r+=70;
        return r
      }
      return rank(j)-rank(i)
    })[0]
  }
  o.step=function(){
    if(delay&&!--delay){
      if(dice<0)advance(false);else if(!dice)roll();else if(turn){
        var a=options();
        play(rand(3)<=D?best():a[rand(a.length)])
      }
    }
  }
  o.input=function(t,x,y){
    if(t||turn||dice<=0)return;
    var k=b.at(x,y);
    options().some(function(i){
      if(cell(0,i)==k){
        play(i);
        return true
      }
    })
  }
  o.hint=function(){
    if(turn||dice<0)return;
    if(!dice)roll();
    if(dice>0)tip=best()
  }
  o.draw=function(){
    o.info=['Twój ruch','Zielony','Niebieski','Żółty'][turn]+(dice?'    '+A(dice):'');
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
        if(!turn&&!t&&dice>0&&options().indexOf(i)>=0)dot(b.x(k)+15,b.y(k)-16,tip==i?13:7,tip==i?gold:mint)
      })
    })
    btn(842,310,156,61,dice?String(A(dice)):'Rzuć',function(){
      if(!turn&&!dice)roll()
    },turn?null:gold)
  }
}
