games[24]=function(o){
  var s=52,x0=512-4*s,y0=100,p=58,edges={},used={},lines=[],turn=0,delay=0,tip=-1
  function x(i){
    return x0+i%9*s
  }
  function y(i){
    return y0+F(i/9)*s
  }
  function edge(i,j){
    return M.min(i,j)*200+M.max(i,j)
  }
  function wall(i){
    var v=F(i/9);
    return i%9==0||i%9==8||((v==1||v==11)&&i%9!=4)
  }
  function opts(i){
    var a=[];
    for(var u=-1;u<=1;u++)for(var v=-1;v<=1;v++){
      var j=i+u+9*v;
      if(!u&&!v||i%9+u<0||i%9+u>8||edges[edge(i,j)])continue
      if(j<9||j>=108){
        if(i%9!=4||A(j%9-4)>1)continue
      }
      if(wall(i)&&wall(j)&&(!u||!v))continue;
      a.push(j)
    }
    return a
  }
  function best(){
    var a=opts(p);
    function rank(j){
      var z=turn?F(j/9):12-F(j/9);
      return (z==12?1000:z==0?-1000:10*z)+(wall(j)||used[j]?6:0)-A(j%9-4)
    }
    return a.sort(function(i,j){
      return rank(j)-rank(i)
    })[0]
  }
  function play(j){
    edges[edge(p,j)]=1;
    lines.push([p,j,turn]);
    used[p]=1;
    p=j;
    tip=-1;
    dirty=true;
    if(p<9||p>=108)return end(p<9)
    if(!used[j]&&!wall(j))turn=1-turn;
    if(!opts(p).length)return end(turn==1);
    if(turn)delay=14
  }
  o.step=function(){
    if(turn&&!--delay){
      var a=opts(p);
      play(rand(4)<=D+1?best():a[rand(a.length)])
    }
  }
  o.input=function(t,X,Y){
    if(!t&&!turn)opts(p).some(function(i){
      if(dist(X-x(i),Y-y(i))<26){
        play(i);
        return true
      }
    })
  }
  o.hint=function(){
    if(!turn)tip=best()
  }
  o.draw=function(){
    o.info=turn?'Ruch rywala':'Atakuj w górę';
    box(x0,y0+s,8*s,10*s,'#165c52',0,white);
    box(x0+3*s,y0,2*s,s,mint,4);
    box(x0+3*s,y0+11*s,2*s,s,red,4)
    for(var i=9;i<108;i++)dot(x(i),y(i),4,white);
    lines.forEach(function(e){
      line(x(e[0]),y(e[0]),x(e[1]),y(e[1]),e[2]?red:mint,5)
    })
    if(!turn)opts(p).forEach(function(j){
      dot(x(j),y(j),j==tip?17:9,j==tip?gold:'#8ed5ff')
    });
    dot(x(p),y(p),17,navy);
    dot(x(p),y(p),13,white)
  }
}
