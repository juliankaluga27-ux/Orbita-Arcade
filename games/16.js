games[16]=function(o){
  var a=[0,0,0,0,0,0,0,0,0],b=board(3,3,200,212,117),w=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],tip=-1,delay=0
  function res(){
    for(var j=0;j<8;j++){
      var r=w[j],v=a[r[0]];
      if(v&&v==a[r[1]]&&v==a[r[2]])return v
    }
    return a.indexOf(0)<0?2:0
  }
  var turn=1
  function ai(p,d){
    var v=res();
    if(v||!d)return [v==2?0:v*p*(10+d)];
    var best=[-99];
    a.forEach(function(t,i){
      if(!t){
        a[i]=p;
        var z=-ai(-p,d-1)[0];
        a[i]=0;
        if(z>best[0])best=[z,i]
      }
    });
    return best
  }
  if(L%2)a[[4,0,2,6,8][F(L/2)]]=-1;else if(L){
    a[[0,1,4,8][L/2-1]]=1;
    a[[4,4,2,0][L/2-1]]=-1
  }
  o.netTurn=function(){return turn==1?0:1}
  o.netMove=function(i){if(!a[i])move(i,turn)}
  function move(i,p){
    if(o.net)o.net.done(i,turn==1?1:0)
    a[i]=p;
    tip=-1;
    var v=res();
    if(v==2){
      o.penalty=2;
      if(o.local)o.result='Remis'
      o.winner=-1
      end(true)
    }else if(v){
      o.winner=v==1?0:1
      if(o.local)o.result=v==1?'Wygrywa kółko!':'Wygrywa krzyżyk!'
      end(v==1)
    }else if(o.local)turn=-turn;else if(p==1)delay=13
  }
  o.step=function(){
    if(delay&&!--delay){
      var q=seq(9,function(i){
        return i
      }).filter(function(i){
        return !a[i]
      });
      var depth=[2,4,9][D],top=-99,good=[]
      q.forEach(function(i){
        a[i]=-1
        var z=-ai(1,depth-1)[0]
        a[i]=0
        if(z>top){top=z;good=[]}
        if(z==top)good.push(i)
      })
      move(!D&&rand(2)?q[rand(q.length)]:good[rand(good.length)],-1);
      dirty=true
    }
  }
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(!delay&&!t&&i>=0&&!a[i])move(i,turn)
  }
  o.hint=function(){
    if(!delay)tip=ai(turn,9)[1]
  }
  o.draw=function(){
    o.info=o.local?(turn==1?'Ruch: kółko':'Ruch: krzyżyk'):delay?'Ruch rywala':'Remis = 1 ★';
    b.base();
    var secret=quiet()&&!delay&&turn==1?ai(1,9)[1]:-1
    a.forEach(function(v,i){
      b.tile(i,i==tip?gold:'#25365d');
      var x=b.x(i),y=b.y(i);
      if(i==secret)whisper(x+70,y+70)
      if(v==1){
        dot(x,y,62,mint);
        dot(x,y,45,'#25365d')
      }else if(v==-1){
        line(x-48,y-48,x+48,y+48,red,17);
        line(x+48,y-48,x-48,y+48,red,17)
      }
    })
  }
}
