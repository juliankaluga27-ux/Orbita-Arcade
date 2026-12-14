
// Proca – rozbij wieże
games[11]=function(o){
  var eggs=[[0,0,1,2,0],[0,1,1,2,0],[2,0,1,0,2],[0,2,2,1,0],[1,0,2,1,0,2],[2,1,0,2,0],[1,2,2,0,1],[0,1,2,0,2],[2,0,1,2,1],[1,2,0,2,1,0]][L]
  var shots=eggs.length,ammo=eggs[0],balls=[],parts=[],sparks=[],drag=false,x=163,y=490,assist=false,flight=0,wait=0,gravity=.47,ground=656
  var types=['Ciężka','Odłamki','Impuls'],colors=['#2f4965','#ff8a40','#05b8d2']
  function block(x,y,w,h,kind,hp){
    parts.push({x:x,y:y,w:w,h:h,k:kind,hp:hp,v:0,angle:0})
  }
  var towers=L<4?2:3
  for(var i=0;i<towers;i++){
    var X=548+i*166+rand(31),Y=ground,n=1+rand(2)+(L>=7&&i==1?1:0)
    for(var j=0;j<n;j++){
      for(var q=-1;q<=1;q+=2){
        var kind=rand(L<3?2:3);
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
    c.save();
    c.translate(X,Y);
    c.scale(.82,1);
    dot(0,0,r+2,navy);
    dot(0,0,r,colors[t]);
    c.restore();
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
    })){
      o.penalty=M.max(0,2-shots)
      return end(true)
    }
    if(o.flying){
      flight++;
      if(!balls.length){
        o.flying=false;
        wait=25
      }
    }
    if(wait&&!--wait){
      if(!shots)return end(false);
      ammo=eggs[eggs.length-shots];
      x=163;
      y=490
    }
  }
  o.draw=function(){
    o.info='Jajka  '+shots+'   •   '+types[ammo];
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
    for(i=0;i<shots;i++)ball(44+i*42,715,14,eggs[eggs.length-shots+i])
    txt(o.flying&&!o.used?'Dotknij teraz, aby użyć mocy':['Przyspieszenie','Rozdzielenie na trzy','Fala uderzeniowa'][ammo],976,717,23,white,'right')
  }
  o.hint=function(){
    assist=true;
    say('Celuj z turkusowego punktu. Szklane podpory pękają przy pierwszym trafieniu.')
  }
}

// Bieg przez przeszkody
games[26]=function(o){
  var y=566,v=0,jumps=0,goal=9+L,s=7.45+D*2+L*.25,a=seq(4,function(i){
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
      p[0]-=M.min(12.4,s+(isEndless()?M.min(3,o.score*.09):0));
      if(p[0]<202&&p[0]+p[2]>158&&y>568-p[1])end(false)
      if(p[0]+p[2]<150&&!p[3]){
        p[3]=1;
        if(++o.score==goal&&!isEndless())end(true)
      }
      if(p[0]<-100){
        p[0]+=1640;
        p[3]=0;
        p[1]=43+rand(74)
      }
    })
  }
  o.draw=function(){
    o.info=isEndless()?'Wynik  '+o.score:o.score+' / '+goal;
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
    s=M.max(6,s*.88);
    say('Bieg zwolnił. Dotknij drugi raz podczas skoku, aby ominąć wysoką przeszkodę.')
  }
}

// Kosmiczna strzelanka
games[27]=function(o){
  var x=512,target=x,shots=[],en=[],shield=0,age=0,wait=0,chain=0,flash=0
  var wave=0,rate=0,remaining=0,elapsed=0,boss=false,limitWaves=3
  o.lives=4-D
  o.live=true
  function nextWave(){
    wave++
    rate=M.min(18,2*D+(isEndless()?wave-1:L+wave-1))
    boss=isEndless()?wave%5==0:wave==limitWaves
    remaining=boss?1:6+M.min(10,rate)+wave%3
    age=0
    flash=42
    o.wave=wave
    if(boss){
      var hp=13+rate*2
      en.push({x:512,y:153,hp:hp,max:hp,kind:3,r:58})
      remaining=0
    }
  }
  nextWave()
  o.input=function(t,X){
    target=limit(X,34,990)
    o.run=true
  }
  function hurt(){
    if(shield)return
    shield=47
    chain=0
    burst(x,683)
    if(--o.lives<=0)end(false)
  }
  function shot(X,Y,u,v){shots.push([X,Y,u,v])}
  o.step=function(){
    if(!o.run)return
    elapsed++
    x+=limit(target-x,-19,19)
    if(shield)shield--
    if(wait){if(!--wait)nextWave();return}
    age++
    if(flash)flash--
    if(age%5==0){
      shot(x,656,0,-18)
      if(chain>=6)shot(x+21,664,0,-18)
    }
    if(remaining&&age%M.max(15,32-rate)==1){
      var kind=rate>=3&&remaining%5==0?2:(remaining+wave)%2
      en.push({x:69+rand(886),y:87,hp:kind==2?2:1,kind:kind,r:kind==2?26:20,phase:rand(20)})
      remaining--
    }
    en.forEach(function(e){
      if(e.kind==3){
        e.x=512+352*sin(age*(.019+rate*.00042))
        e.y=158+26*sin(age*.034)
        if(age%M.max(23,47-rate)==0){
          for(var j=-1;j<=1;j++)shot(e.x,e.y+37,j*2.9,6.6+rate*.21)
          if(rate>=6)shot(e.x,e.y+42,limit((x-e.x)/63,-6,6),9)
        }
      }else{
        e.y+=2.9+rate*.22+(e.kind==1?.8:0)
        e.x=limit(e.x+(e.kind==1?3.2:1.2)*sin(e.phase+age*.068),38,986)
        if(e.y<530&&rand(M.max(66,137-rate*5))==0)shot(e.x,e.y,0,6+rate*.26)
        if(e.y>742||dist(e.x-x,e.y-685)<e.r+21){e.hp=0;hurt()}
      }
    })
    shots=shots.filter(function(p){
      p[0]+=p[2];p[1]+=p[3]
      if(p[3]>0){
        if(dist(p[0]-x,p[1]-686)<24){hurt();return false}
      }else for(var j=0;j<en.length;j++){
        var e=en[j]
        if(e.hp>0&&dist(e.x-p[0],e.y-p[1])<e.r+6){
          e.hit=3
          if(--e.hp<=0){
            burst(e.x,e.y)
            chain++
            o.score+=[100,125,200,1000][e.kind]
          }
          return false
        }
      }
      return p[1]>73&&p[1]<770&&p[0]>0&&p[0]<1024
    })
    en=en.filter(function(e){if(e.hit)e.hit--;return e.hp>0})
    if(mode!='play')return
    if(!remaining&&!en.length){
      shots=[]
      if(!isEndless()&&wave==limitWaves)return end(true)
      if(boss)o.lives=M.min(o.lives+1,5)
      wait=38
    }
  }
  function ship(X,Y,s,color,angle){
    c.save();c.translate(X,Y);c.rotate(angle)
    c.fillStyle=color;c.beginPath();c.moveTo(0,-s)
    c.lineTo(s*.98,s*.74);c.lineTo(s*.32,s*.45);c.lineTo(0,s*.77)
    c.lineTo(-s*.32,s*.45);c.lineTo(-s*.98,s*.74);c.closePath();c.fill()
    dot(0,s*.02,s*.31,navy);dot(0,s*.02,s*.17,mint)
    line(-s*.62,s*.52,-s*.62,s,white,3);line(s*.62,s*.52,s*.62,s,white,3)
    c.restore()
  }
  o.draw=function(){
    o.info='Fala '+wave+(isEndless()?'':' / 3')+'    ♥ '+o.lives+'    '+o.score+' pkt'
    box(0,72,1024,696,'rgba(4,8,33,.52)')
    for(var i=1;i<39;i++)dot(i*287%1024,73+(elapsed*(1+i%3)+i*193)%693,1+i%2,'rgba(255,255,255,.55)')
    en.forEach(function(e){
      ship(e.x,e.y,e.r,e.hit?white:[red,gold,'#a891ff','#ff7654'][e.kind],PI)
      if(e.kind==3){
        box(282,81,460,13,navy,6);box(282,81,460*e.hp/e.max,13,red,6)
      }
    })
    shots.forEach(function(p){box(p[0]-4,p[1],8,20,p[3]>0?red:mint,4)})
    if(shield)dot(x,686,46,'rgba(112,255,255,.55)')
    ship(x,686,34,white,0)
    if(!o.run||wait||flash){
      box(237,343,550,83,fade,23)
      txt(!o.run?'Przesuwaj statek palcem':wait?'Fala ukończona':boss?'Boss  •  Fala '+wave:'Fala '+wave,512,385,29,mint)
    }
  }
  o.hint=function(){shield=120;say('Tarcza na cztery sekundy. Seria sześciu trafionych statków daje podwójny strzał.')}
}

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
