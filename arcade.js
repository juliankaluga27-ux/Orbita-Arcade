
// Proca – rozbij wieże
games[11]=function(o){
  var shots=6-D,ammo=0,balls=[],parts=[],sparks=[],drag=false,x=163,y=490,assist=false,flight=0,wait=0,gravity=.47,ground=656
  var types=['Ciężka','Odłamki','Impuls'],colors=['#2f4965','#ff8a40','#05b8d2']
  function block(x,y,w,h,kind,hp){
    parts.push({x:x,y:y,w:w,h:h,k:kind,hp:hp,v:0,angle:0})
  }
  var towers=L<4?2:3
  for(var i=0;i<towers;i++){
    var X=548+i*166+rand(31),Y=ground,n=1+rand(2)+(D==2&&i==1?1:0)
    for(var j=0;j<n;j++){
      for(var q=-1;q<=1;q+=2){
        var kind=rand(3);
        block(X+q*39,Y-38,25,76,kind,kind==2?2:1)
      }
      Y-=76;
      block(X,Y-10,134,20,0,1);
      Y-=20
    }
    block(X,Y-26,50,52,3,1)
  }
  function robot(p){
    box(p.x-23,p.y-21,46,41,'#be4034',10,'#67281c');
    box(p.x-19,p.y-16,38,19,navy,7)
    for(var d=-1;d<=1;d+=2){
      dot(p.x+d*9,p.y-7,5,mint);
      box(p.x+d*15-7,p.y+18,14,7,navy,3)
    }
    line(p.x,p.y-21,p.x,p.y-30,navy,4);
    dot(p.x,p.y-31,5,gold);
    line(p.x-9,p.y+11,p.x+9,p.y+11,white,3)
  }
  function drawPiece(p){
    if(p.k==3)return robot(p)
    var a=p.x-p.w/2,b=p.y-p.h/2,t=p.k
    box(a,b,p.w,p.h,grad(b,p.h,['#f8b55a','#bdf9ff','#bbc9da'][t],['#984224','#24b4cc','#475770'][t]),4,['#723b25','#246382','#1f3149'][t])
    if(p.w>50){
      for(var i=0;i<4;i++)line(a+8+32*i,b+5,a+26+32*i,b+12,'#aa582c',2)
    }
    else{
      dot(p.x,b+9,4,navy);
      dot(p.x,b+p.h-9,4,navy);
      line(a+6,b+19,a+6,b+53,white,2)
    }
    if(p.k==2&&p.hp==1)line(a,b+32,a+p.w,b+47,navy,4)
  }
  function damage(p,power){
    if(p.hp<=0)return;
    p.hp-=power;
    if(p.hp<=0){
      burst(p.x,p.y);
      for(var k=0;k<8;k++)sparks.push([p.x,p.y,cos(k*3.4)*7,-2-k,24,p.k])
    }
  }
  function ball(X,Y,r,t){
    dot(X,Y,r+2,navy);
    dot(X,Y,r,colors[t]);
    dot(X-r*.31,Y-r*.37,r*.29,white);
    line(X-r*.45,Y+r*.38,X+r*.45,Y+r*.38,gold,3)
  }
  function power(){
    if(!balls.length||o.used)return;
    o.used=true;
    var a=balls[0];
    burst(a.x,a.y)
    if(ammo==0){
      a.u*=1.6;
      a.v*=.55;
      a.p=3
    }
    if(ammo==1)for(var d=-1;d<=1;d+=2)balls.push({x:a.x,y:a.y,u:a.u,v:a.v+d*4,r:13,p:1})
    if(ammo==2){
      parts.forEach(function(p){
        if(dist(p.x-a.x,p.y-a.y)<125)damage(p,2)
      });
      balls=[]
    }
  }
  o.live=true;
  o.input=function(t,X,Y){
    if(o.flying){
      if(!t)power();
      return
    }
    if(wait||!shots)return
    if(!t)drag=dist(X-163,Y-490)<130
    if(!drag)return
    x=limit(X,32,163);
    y=limit(Y,441,618)
    if(t==2){
      drag=false;
      if(x>144){
        x=163;
        y=490;
        return
      }
      o.flying=true;
      o.used=false;
      flight=0;
      shots--;
      balls=[{x:x,y:y,u:(163-x)*.163,v:(490-y)*.163,r:21,p:ammo?1:2}]
    }
  }
  o.step=function(){
    sparks=sparks.filter(function(a){
      a[0]+=a[2];
      a[1]+=a[3]+=.66;
      return --a[4]>0
    })
    for(var k=0;k<2;k++){
      balls=balls.filter(function(a){
        a.x+=a.u*.5;
        a.y+=(a.v+=gravity*.5)*.5
        parts.forEach(function(p){
          if(p.hp<=0||A(p.x-a.x)>p.w/2+a.r||A(p.y-a.y)>p.h/2+a.r||a.last==p)return
          a.last=p;
          damage(p,a.p);
          a.u*=p.hp>0?-.41:.76;
          a.v=-A(a.v)*.37-1.6
        })
        if(a.y>=ground-a.r){
          a.y=ground-a.r;
          a.v=-A(a.v)*.42;
          a.u*=.75
        }
        return a.x<1065&&a.x>0&&A(a.u)>1.1&&flight<115
      })
      parts.forEach(function(p){
        if(p.hp<=0)return
        var floor=ground
        parts.forEach(function(b){
          if(p!==b&&b.hp>0&&b.y>p.y&&A(p.x-b.x)<(p.w+b.w)/2-1)floor=M.min(floor,b.y-b.h/2)
        })
        p.v+=.38;
        p.y+=p.v*.5
        if(p.y+p.h/2>=floor){
          p.y=floor-p.h/2;
          if(p.v>(p.k==3?6:11))damage(p,1);
          p.v=0
        }
      })
    }
    if(!parts.some(function(p){
      return p.k==3&&p.hp>0
    }))return end(true)
    if(o.flying){
      flight++;
      if(!balls.length){
        o.flying=false;
        wait=25
      }
    }
    if(wait&&!--wait){
      if(!shots)return end(false);
      ammo=(ammo+1)%3;
      x=163;
      y=490
    }
  }
  o.draw=function(){
    o.info='Kule  '+shots+'   •   '+types[ammo];
    box(0,ground,1024,120,grad(ground,120,'#cb8748','#663722'));
    for(var i=0;i<11;i++){
      box(i*96,ground,95,21,'#ffe1a0',5,'#814017');
      dot(i*96+12,ground+10,4,'#613a2a')
    }
    line(163,ground,163,546,'#45291d',35);
    line(163,ground,163,546,'#ba6b34',22)
    ;
    [-1,1].forEach(function(d){
      line(163,552,163+42*d,467,'#663318',25);
      line(163,552,163+42*d,467,'#d7843e',14);
      if(!o.flying&&!wait)line(163+42*d,467,x,y,navy,8)
    })
    parts.forEach(function(p){
      if(p.hp>0)drawPiece(p)
    })
    if(drag)for(var f=2;f<(assist?78:20);f+=2){
      var h=y+(490-y)*.163*f+gravity*f*(f+.5)/2;
      if(h>ground)break;
      dot(x+(163-x)*.163*f,h,5,navy);
      dot(x+(163-x)*.163*f,h,3,white)
    }
    if(!o.flying&&!wait){
      ball(x,y,22,ammo);
      if(assist&&!drag){
        var p=parts.filter(function(v){
          return v.hp>0&&v.k==3
        })[0];
        if(p){
          var n=44;
          dot(163-(p.x-163)/(.163*n-1),490-(p.y-490-gravity*n*(n+.5)/2)/(.163*n-1),12,mint)
        }
      }
    }
    balls.forEach(function(a){
      ball(a.x,a.y,a.r,ammo)
    })
    sparks.forEach(function(a){
      box(a[0],a[1],9,7,[gold,mint,white,red][a[5]],2)
    })
    for(i=0;i<shots;i++)ball(44+i*42,715,14,(ammo+i+(o.flying||wait?1:0))%3)
    txt(o.flying&&!o.used?'Dotknij teraz, aby użyć mocy':['Przyspieszenie','Rozdzielenie na trzy','Fala uderzeniowa'][ammo],976,717,23,white,'right')
  }
  o.hint=function(){
    assist=true;
    say('Celuj z turkusowego punktu. Szklane podpory pękają przy pierwszym trafieniu.')
  }
}

// Bieg przez przeszkody
games[26]=function(o){
  var y=566,v=0,jumps=0,goal=8+L,s=7+D*2+L*.23,a=seq(4,function(i){
    return [600+410*i,46+rand(48),34+rand(36)]
  })
  o.live=true;
  o.input=function(t){
    if(!t&&jumps<2){
      o.run=true;
      v=-16;
      jumps++
    }
  }
  o.step=function(){
    if(!o.run)return;
    y+=v+=.97;
    if(y>=566){
      y=566;
      v=0;
      jumps=0
    }
    a.forEach(function(p){
      p[0]-=s;
      if(p[0]<202&&p[0]+p[2]>158&&y>568-p[1])end(false)
      if(p[0]+p[2]<150&&!p[3]){
        p[3]=1;
        if(++o.score==goal)end(true)
      }
      if(p[0]<-100){
        p[0]+=1640;
        p[3]=0;
        p[1]=43+rand(74)
      }
    })
  }
  o.draw=function(){
    o.info=o.score+' / '+goal;
    box(0,72,1024,696,grad(72,695,'#63bbe0','#ffe3bd'));
    dot(790,225,78,'#fff2ac')
    for(var i=0;i<12;i++){
      var x=(i*100+1200-(o.run?tick:0)%1200)%1200-100,h=85+i*71%220;
      box(x,566-h,95,h,'#78a5ba');
      for(var j=0;j<4;j++)box(x+14+j*19,580-h,12,25,'#c7e9ef')
    }
    box(0,566,1024,202,'#33485d');
    a.forEach(function(p){
      box(p[0],566-p[1],p[2],p[1],red,6);
      box(p[0],576-p[1],p[2],12,white)
    })
    var f=o.run?sin(tick*.42)*17:10;
    dot(180,y-58,13,navy);
    line(180,y-47,180,y-24,navy,15);
    line(180,y-24,180+f,y,navy,9);
    line(180,y-24,180-f,y,navy,9);
    line(180-f,y-40,180+f,y-33,navy,8);
    if(!o.run)promptBar('Dotknij, by wystartować')
  }
  o.hint=function(){
    s*=.88;
    say('Bieg zwolnił. Dotknij drugi raz podczas skoku, aby ominąć wysoką przeszkodę.')
  }
}

// Kosmiczna strzelanka
games[27]=function(o){
  var x=512,target=x,shots=[],en=[],goal=10+2*L,shield=0
  o.live=true;
  o.input=function(t,X){
    target=limit(X,33,991);
    o.run=true
  }
  o.step=function(){
    if(!o.run)return;
    if(shield)shield--;
    x+=limit(target-x,-16,16)
    if(tick%6==0)shots.push([x,668,-17])
    if(tick%(27-D*6)==0)en.push([48+rand(928),83,rand(6)])
    function hit(){
      if(!shield){
        shield=40;
        if(!--o.lives)end(false)
      }
    }
    en=en.filter(function(e){
      e[1]+=3+D+.08*L;
      e[0]+=sin(tick*.06+e[2])*2;
      if(rand(104-D*20)==0)shots.push([e[0],e[1],7+D])
      if(dist(e[0]-x,e[1]-690)<44||e[1]>755){
        hit();
        return false
      }
      return true
    })
    shots=shots.filter(function(p){
      p[1]+=p[2];
      if(p[2]>0&&dist(p[0]-x,p[1]-690)<27){
        hit();
        return false
      }
      if(p[2]<0)for(var i=0;i<en.length;i++)if(dist(p[0]-en[i][0],p[1]-en[i][1])<29){
        en.splice(i,1);
        burst(p[0],p[1]);
        if(++o.score>=goal)end(true);
        return false
      }
      return p[1]>70&&p[1]<775
    })
  }
  o.draw=function(){
    o.info='Życia '+o.lives+'    '+o.score+' / '+goal;
    box(0,72,1024,696,'rgba(0,5,24,.4)');
    en.forEach(function(e){
      dot(e[0],e[1],21,red);
      box(e[0]-31,e[1]-6,62,15,gold,6);
      dot(e[0],e[1],9,navy)
    })
    shots.forEach(function(p){
      box(p[0]-4,p[1],8,20,p[2]>0?red:mint,4)
    });
    if(shield)dot(x,690,46,'rgba(112,255,255,.55)');
    arrow(x,690,-PI/2,white,36);
    dot(x,692,9,'#007ba6');
    if(!o.run)promptBar('Przesuwaj statek palcem')
  }
  o.hint=function(){
    shield=130;
    say('Tarcza na cztery sekundy. Przechwytuj statki przed dolną krawędzią.')
  }
}

// Spadające klocki
games[28]=function(o){
  var n=10,h=18,s=35,b=board(n,h,s,337,100),a=seq(n*h,function(){
    return 0
  }),forms=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1]]],u,v,q,r,next=rand(forms.length),goal=3+L+D*3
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
    if(o.score>=goal)return end(true);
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
    if(tick%(24-D*6-L)==0){
      down();
      dirty=true
    }
  }
  o.draw=function(){
    o.info='Linie '+o.score+' / '+goal;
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
