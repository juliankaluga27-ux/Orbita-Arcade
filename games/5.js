games[5]=function(o){
  var land={},tail=[],p=312,d=0,next=0,goal=23+L*2+D*5,en=seq(2+D,function(i){
    return [i*121+67,1]
  })
  for(var i=8;i<13;i++)for(var j=10;j<15;j++)land[i*30+j]=1
  swipe(o,function(q){
    if(q!=-d)next=q
  })
  function fill(){
    tail.forEach(function(k){
      land[k]=1
    });
    tail=[];
    var q=[],seen={}
    function add(k){
      if(!land[k]&&!seen[k]){
        seen[k]=1;
        q.push(k)
      }
    }
    for(var k=0;k<600;k++)if(k<30||k>=570||k%30==0||k%30==29)add(k)
    for(k=0;k<q.length;k++)[1,-1,30,-30].forEach(function(t){
      if(!outside(q[k],t))add(q[k]+t)
    })
    for(k=0;k<600;k++)if(!seen[k])land[k]=1
    if(Object.keys(land).length>=goal*6)end(true)
  }
  o.step=function(){
    if(!next||tick%4)return;
    dirty=true;
    d=next;
    if(outside(p,d)){
      next=d=0;
      return
    }
    p+=d;
    if(tail.indexOf(p)>=0)return end(false)
    if(land[p]){
      if(tail.length)fill()
    }else tail.push(p)
    en.forEach(function(e){
      // Rivals notice an unfinished trail nearby and head for it.
      var close=8+D*2,aim=null
      if(rand(100)<[14,26,38][D])tail.forEach(function(k){
        var gap=A(k%30-e[0]%30)+A(F(k/30)-F(e[0]/30))
        if(gap<close){close=gap;aim=k}
      })
      if(aim!==null){
        var across=aim%30-e[0]%30,down=F(aim/30)-F(e[0]/30)
        e[1]=A(across)>A(down)?(across>0?1:-1):(down>0?30:-30)
      }else if(rand(9)==0||outside(e[0],e[1]))e[1]=[1,-1,30,-30][rand(4)];
      if(!outside(e[0],e[1]))e[0]+=e[1];
      if(tail.indexOf(e[0])>=0)end(false)
    })
  }
  o.draw=function(){
    gridSea();
    o.info=F(Object.keys(land).length/6)+'% / '+goal+'%';
    Object.keys(land).forEach(function(k){
      box(gx(+k)-16,gy(+k)-16,32,32,'#169b98',3)
    });
    tail.forEach(function(k){
      dot(gx(k),gy(k),10,gold)
    });
    en.forEach(function(e){
      box(gx(e[0])-13,gy(e[0])-13,26,26,red,5)
    });
    box(gx(p)-15,gy(p)-15,30,30,mint,6,white);
    if(!next)promptBar('Przesuń palcem, żeby ruszyć')
  }
  o.hint=function(){
    say('Zrób mały prostokąt i wróć na turkusowe pole. Możesz zatrzymać się na brzegu.')
  }
}
