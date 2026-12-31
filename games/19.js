games[19]=function(o){
  var b=board(4,4,156,200,105),a=seq(16,function(){
    return 0
  }),hist=[],goal=[128,512,2048][D],tip=-1
  function add(){
    var free=[];
    a.forEach(function(v,i){
      if(!v)free.push(i)
    });
    if(free.length)a[free[rand(free.length)]]=rand(10)?2:4
  }
  function slide(src,d){
    var t=src.slice()
    for(var r=0;r<4;r++){
      var idx=seq(4,function(k){
        var u=d<0?k:3-k;
        return A(d)==1?r*4+u:u*4+r
      })
      var row=idx.map(function(i){
        return src[i]
      }).filter(Boolean)
      for(var j=0;j<row.length-1;j++)if(row[j]==row[j+1]){
        row[j]*=2;
        row.splice(j+1,1)
      }
      idx.forEach(function(i,k){
        t[i]=row[k]||0
      })
    }
    return t
  }
  var dirs=[-1,1,-30,30]
  function best(){
    var val=-1,dir=-1;
    dirs.forEach(function(d,i){
      var t=slide(a,d);
      if(t.join()==a.join())return
      var rank=t.filter(function(v){
        return !v
      }).length*40+M.max(t[0],t[3],t[12],t[15]);
      if(rank>val){
        val=rank;
        dir=i
      }
    });
    return dir
  }
  add();
  add();
  if(L>4)add()
  swipe(o,function(d){
    var t=slide(a,d);
    if(t.join()==a.join())return;
    hist.push(a);
    if(hist.length>60)hist.shift();
    a=t;
    add();
    tip=-1;
    if(M.max.apply(null,a)>=goal)end(true);else if(best()<0)end(false)
  })
  o.keep=function(){return [a,hist]}
  o.restore=function(q){a=q[0];hist=q[1]}
  o.hint=function(){
    tip=best();
    say('Spróbuj ruchu '+['w lewo','w prawo','w górę','w dół'][tip])
  }
  o.draw=function(){
    o.info='Cel  '+goal;
    b.base();
    a.forEach(function(v,i){
      b.tile(i,v?palette[(R(M.log(v)/M.LN2)-1)%6]:navy);
      if(v)txt(v,b.x(i),b.y(i),v>999?46:58)
    });
    btn(842,328,155,59,'Cofnij',function(){
      if(hist.length)a=hist.pop()
    })
  }
}
