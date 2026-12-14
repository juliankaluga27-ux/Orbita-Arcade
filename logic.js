
// 2048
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

// Zgaś światła
games[20]=function(o){
  var n=D+4,s=F(624/n),b=board(n,n,s,512-n*s/2,104),a=seq(n*n,function(){
    return 0
  }),solution=a.slice(),tip=-1
  function toggle(i){
    solution[i]^=1;
    [i,i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].forEach(function(j){
      if(j>=0&&j<n*n)a[j]^=1
    })
  }
  shuffle(seq(n*n,function(i){
    return i
  })).slice(0,4+D*4+L).forEach(toggle);
  if(!a.some(Boolean))toggle(0)
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||i<0)return;
    tip=-1;
    toggle(i);
    o.score++;
    if(!a.some(Boolean))end(true)
  }
  o.hint=function(){
    tip=solution.indexOf(1)
  }
  o.draw=function(){
    o.info='Ruchy  '+o.score;
    b.base();
    a.forEach(function(v,i){
      b.tile(i,v?gold:'#293c58');
      if(i==tip)dot(b.x(i),b.y(i),21,red)
    })
  }
}

// Gra w życie
games[21]=function(o){
  var n=18+D*4,s=F(619/n),b=board(n,n,s,512-s*n/2,108),a=seq(n*n,function(){
    return rand(100)<23?1:0
  }),run=false,goal=15+D*20+L*3,lastCell=-1
  function next(){
    a=a.map(function(v,i){
      var z=0;
      for(var y=-1;y<=1;y++)for(var x=-1;x<=1;x++)if(x||y)z+=a[((F(i/n)+y+n)%n)*n+(i%n+x+n)%n];
      return +(z==3||v&&z==2)
    });
    o.score++;
    dirty=true;
    if(!a.some(Boolean))end(false);else if(!classic(id)&&o.score>=goal)end(true)
  }
  o.step=function(){
    if(run&&tick%5==0)next()
  }
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t==2){
      lastCell=-1;
      return
    }
    if(i>=0&&i!=lastCell){
      a[i]^=1;
      lastCell=i
    }
  }
  o.hint=function(){
    var k=F(n/2)*n+F(n/2);
    for(var y=-2;y<=2;y++)for(var x=-2;x<=2;x++)a[k+x+y*n]=+(y==0&&A(x)<=1);
    say('Trzy komórki w linii tworzą oscylator.')
  }
  o.draw=function(){
    o.info='Pokolenie  '+o.score+(classic(id)?'':' / '+goal);
    b.base();
    a.forEach(function(v,i){
      box(b.x(i)-s/2,b.y(i)-s/2,s-2,s-2,v?mint:'#23364f',2)
    })
    btn(21,253,149,56,run?'Stop':'Start',function(){
      run=!run
    });
    btn(21,329,149,56,'Krok',function(){
      run=false;
      next()
    });
    btn(21,405,149,56,'Wyczyść',function(){
      run=false;
      o.score=0;
      a=a.map(function(){
        return 0
      })
    })
  }
}

// Mahjong Connect
games[22]=function(o){
  var n=8+D*2,m=6+D,s=F(M.min(836/n,548/m)),b=board(n,m,s,512-s*n/2,415-s*m/2),a=shuffle(seq(n*m,function(i){
    return 1+F(i/2)%14
  })),pick=-1,link=[],ttl=0
  function path(i,j){
    if(i<0||i==j||a[i]!=a[j])return null
    var x=i%n,y=F(i/n),X=j%n,Y=F(j/n)
    function clear(u,v,k,l){
      var dx=k==u?0:k>u?1:-1,dy=l==v?0:l>v?1:-1;
      while(u!=k||v!=l){
        u+=dx;
        v+=dy;
        if(u>=0&&u<n&&v>=0&&v<m&&v*n+u!=j&&v*n+u!=i&&a[v*n+u])return false
      }
      return true
    }
    for(var q=-1;q<=n;q++)if(clear(x,y,q,y)&&clear(q,y,q,Y)&&clear(q,Y,X,Y))return [[x,y],[q,y],[q,Y],[X,Y]]
    for(q=-1;q<=m;q++)if(clear(x,y,x,q)&&clear(x,q,X,q)&&clear(X,q,X,Y))return [[x,y],[x,q],[X,q],[X,Y]]
    return null
  }
  function find(){
    for(var i=0;i<a.length;i++)if(a[i])for(var j=i+1;j<a.length;j++)if(path(i,j))return [i,j]
  }
  function check(){
    if(!a.some(Boolean))return end(true);
    if(!find()){
      var v=a.filter(Boolean),k=v.indexOf(v[0],1);
      v[k]=v[1];
      v[1]=v[0];
      a=a.map(function(){
        return v.shift()||0
      });
      say('Przełożono płytki, żeby odsłonić parę.')
    }
  }
  check();
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||!a[i])return;
    var p=path(pick,i);
    if(p){
      a[pick]=a[i]=0;
      pick=-1;
      o.score++;
      link=p;
      ttl=14;
      check()
    }else pick=i
  }
  o.step=function(){
    if(ttl&&!--ttl){
      link=[];
      dirty=true
    }
  }
  o.hint=function(){
    var p=find();
    if(p){
      pick=p[0];
      link=path(p[0],p[1]);
      ttl=90
    }
  }
  o.draw=function(){
    b.base();
    o.info='Pary  '+o.score+' / '+n*m/2;
    a.forEach(function(v,i){
      if(v)b.tile(i,i==pick?gold:'#fff1d2',String.fromCharCode(64+v),palette[v%6])
    });
    for(var i=1;i<link.length;i++){
      var u=link[i-1],v=link[i];
      line(b.x(0)+u[0]*s,b.y(0)+u[1]*s,b.x(0)+v[0]*s,b.y(0)+v[1]*s,red,6)
    }
  }
}

// Chińczyk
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

// Piłka na kartce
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

// Pięć liter
games[25]=function(o){
  var words=['KARTA ROWER MOSTY PLAMA PIŁKA ZEGAR KONIE KWIAT WAGON TRAWA LAMPA KOTKI CHATA DRZWI PLAŻA LISEK MLEKO SZAFA OCEAN PALMA MASŁO PŁYTA SKLEP KLUCZ ZAMEK RYBAK PASEK MYSZY PTAKI ŚWIAT TARTA KREDY ŁAWKA GÓRKA ŁÓDKA NOCNY PŁOTY','APPLE HOUSE RIVER PLANT BREAD TRAIN CHAIR CROWN BEACH HORSE QUICK HEART GREEN LIGHT DREAM FLOOR WHALE STORM CLOUD SWEET POWER TABLE SOUND SPACE CHESS PAPER TRACK BROWN GRAPE BRUSH'][save.english?1:0].split(' ').filter(function(w){
    return w.length==5
  }),answer=words[(L+D*10)%words.length],rows=[],entry='',max=7-D,known={}
  function submit(){
    if(entry.length!=5)return say('Wpisz pięć liter.');
    var q=answer.split(''),r=[0,0,0,0,0];
    entry.split('').forEach(function(z,i){
      if(z==q[i]){
        q[i]='';
        r[i]=2
      }
    })
    entry.split('').forEach(function(z,i){
      var j=q.indexOf(z);
      if(!r[i]&&j>=0){
        r[i]=1;
        q[j]=''
      }
      known[z]=M.max(known[z]||0,r[i]+1)
    })
    rows.push([entry,r]);
    if(entry==answer)end(true);else if(rows.length==max){
      o.answer=answer;
      end(false)
    }
    entry=''
  }
  o.hint=function(){
    var i=entry.length%5;
    entry=entry.slice(0,i)+answer[i];
    say('Litera '+(i+1)+' to '+answer[i])
  }
  o.draw=function(){
    o.info='Próba  '+M.min(max,rows.length+1)+' / '+max;
    var colors=['#495773',gold,mint]
    for(var i=0;i<max;i++)for(var j=0;j<5;j++){
      var r=rows[i],x=375+j*56,y=85+i*53;
      box(x,y,50,48,r?colors[r[1][j]]:'#32465f',7);
      txt(r?r[0][j]:i==rows.length?entry[j]||'':'',x+25,y+25,27,r&&r[1][j]?navy:white)
    }
    ;
    ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM',save.english?'':'ĄĆĘŁŃÓŚŹŻ'].forEach(function(row,i){
      row.split('').forEach(function(v,j){
        var x=512-row.length*37+74*j,y=465+i*56;
        box(x,y,68,51,colors[known[v]-1]||'#2c4562',9);
        txt(v,x+34,y+26,26,known[v]>1?navy:white);
        hit(x,y,68,51,function(){
          if(entry.length<5)entry+=v
        })
      })
    })
    btn(179,695,169,54,save.english?'EN → PL':'PL → EN',function(){
      save.english=!save.english;
      persist();
      start()
    });
    btn(368,695,198,54,'Usuń',function(){
      entry=entry.slice(0,-1)
    });
    btn(585,695,267,54,'Sprawdź',submit,mint)
  }
}
