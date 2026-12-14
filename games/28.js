games[28]=function(o){
  var n=10,h=18,s=35,b=board(n,h,s,337,100),a=seq(n*h,function(){
    return 0
  }),forms=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1]]],u,v,q,r,next=rand(forms.length),goal=4+L+D*3
  function place(){
    u=4;
    v=0;
    q=next;
    next=rand(forms.length);
    r=forms[q];
    if(!valid(u,v,r))end(false)
  }
  function valid(x,y,p){
    return p.every(function(z){
      var j=x+z[0],k=y+z[1];
      return j>=0&&j<n&&k>=0&&k<h&&!a[k*n+j]
    })
  }
  function down(){
    if(valid(u,v+1,r)){
      v++;
      return
    }
    r.forEach(function(z){
      a[(z[1]+v)*n+u+z[0]]=q+1
    })
    for(var i=h-1;i>=0;i--)if(a.slice(i*n,i*n+n).every(Boolean)){
      a.splice(i*n,n);
      for(var j=0;j<n;j++)a.unshift(0);
      o.score++;
      i++
    }
    if(!isEndless()&&o.score>=goal)return end(true);
    place()
  }
  function turn(){
    var p=r.map(function(z){
      return [-z[1],z[0]]
    }),m=M.min.apply(null,p.map(function(z){
      return z[0]
    }));
    p.forEach(function(z){
      z[0]-=m
    });
    for(var j=0;j<4;j++)if(valid(u-j,v,p)){
      u-=j;
      r=p;
      break
    }
  }
  place();
  o.step=function(){
    if(tick%M.max(4,23-D*6-(isEndless()?F(o.score/3):L))==0){
      down();
      dirty=true
    }
  }
  o.draw=function(){
    o.info='Linie '+o.score+(isEndless()?'':' / '+goal);
    b.base();
    a.forEach(function(z,i){
      b.tile(i,z?palette[(z-1)%6]:'#23344b')
    })
    var y=v;
    while(valid(u,y+1,r))y++
    r.forEach(function(z){
      b.tile((y+z[1])*10+u+z[0],'#4f657c');
      b.tile((v+z[1])*10+u+z[0],palette[q%6])
    })
    if(!portrait){
      txt('Następny',182,176,22);
      forms[next].forEach(function(z){
        box(122+z[0]*31,212+z[1]*31,29,29,palette[next%6],5)
      })
    }
    ;
    ['Lewo','Obrót','Prawo','Zrzuć'].forEach(function(name,i){
      btn(745,230+i*86,200,65,name,function(){
        if(i==1)turn();else if(i==3){
          v=y;
          down()
        }else if(valid(u+i-1,v,r))u+=i-1
      })
    })
  }
  o.hint=function(){
    var k=u,best=-1;
    for(var x=0;x<n;x++)if(valid(x,v,r)){
      var y=v;
      while(valid(x,y+1,r))y++;
      if(y>best){
        best=y;
        k=x
      }
    }
    u=k;
    say('Klocek ustawiony nad najgłębszym miejscem.')
  }
}
