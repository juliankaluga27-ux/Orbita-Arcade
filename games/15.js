games[15]=function(o){
  var b=board(8,8,79,196,102),a=seq(64,function(i){
    return (i%8+F(i/8))%2?(i<24?-1:i>=40?1:0):0
  }),sel=-1,side=1,only=null,tip=-1,hist=[],delay=0
  for(var j=0;j<L*2;j++){
    var r=checkMoves(a,side);
    if(!r.length)break;
    var m=r[rand(r.length)];
    a=checkPlay(a,m);
    while(m.length==3&&(r=checkMoves(a,side,m[1])).length){
      m=r[0];
      a=checkPlay(a,m)
    }
    side=-side
  }
  function play(m){
    if((side==1||o.local)&&only==null){
      hist.push([a,side]);
      if(hist.length>80)hist.shift()
    }
    ;
    a=checkPlay(a,m);
    tip=sel=-1
    if(m.length==3&&checkMoves(a,side,m[1]).length)sel=only=m[1];else{
      only=null;
      side=-side
    }
    if(!checkMoves(a,side,only).length){
      if(o.local)o.result=side<0?'Wygrywają jasne!':'Wygrywają ciemne!'
      return end(side<0)
    }
    if(side<0)delay=14
  }
  o.step=function(){
    if(side<0&&!o.local&&--delay<=0){
      var q=checkMoves(a,side,only);
      play(D?checkAI(a,side,D==1?3:5,only,-9999,9999)[1]:q[rand(q.length)]);
      dirty=true
    }
  }
  o.input=function(t,x,y){
    if(t||side<0&&!o.local)return;
    var i=b.at(x,y),q=checkMoves(a,side,only).filter(function(m){
      return m[0]==sel&&m[1]==i
    });
    if(q.length)play(q[0]);else if(only==null){
      sel=i;
      tip=-1
    }
  }
  o.hint=function(){
    if(side==1||o.local){
      var m=checkAI(a,side,4,only,-9999,9999)[1];
      sel=m[0];
      tip=m[1]
    }
  }
  o.draw=function(){
    o.info=only!=null&&(side>0||o.local)?'Kontynuuj bicie':o.local?(side>0?'Ruch: jasne':'Ruch: ciemne'):side<0?'Ruch rywala':'Twój ruch';
    b.base();
    a.forEach(function(p,i){
      b.tile(i,i==sel?gold:(i%8+F(i/8))%2?'#8f4c31':'#ffce99');
      if(p){
        dot(b.x(i),b.y(i)+4,32,'#311620');
        dot(b.x(i),b.y(i),31,p>0?white:navy);
        dot(b.x(i),b.y(i),23,p>0?'#e7bc83':'#43506a');
        if(A(p)==2)sprite(14,b.x(i),b.y(i),43)
      }
    })
    if(side==1||o.local)checkMoves(a,side,only).forEach(function(m){
      if(m[0]==sel)dot(b.x(m[1]),b.y(m[1]),m[1]==tip?24:12,m[1]==tip?gold:mint)
    })
    btn(849,364,151,55,'Cofnij',function(){
      if(hist.length){
        var back=hist.pop();
        a=back[0];
        side=back[1];
        sel=tip=-1;
        only=null
      }
    })
  }
}
