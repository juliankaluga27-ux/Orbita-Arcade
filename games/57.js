games[57]=function(o){
  // Path corners on a 12 by 9 garden; later stages mirror them.
  var maps=[
    [[-1,1],[9,1],[9,4],[2,4],[2,7],[12,7]],
    [[-1,4],[3,4],[3,1],[8,1],[8,7],[12,7]],
    [[-1,7],[2,7],[2,1],[6,1],[6,6],[9,6],[9,2],[12,2]],
    [[-1,2],[5,2],[5,5],[1,5],[1,7],[10,7],[10,3],[12,3]],
    [[-1,1],[3,1],[3,6],[7,6],[7,2],[10,2],[10,5],[12,5]]
  ]
  var S=60,OX=146,OY=92,b=board(12,9,S,OX,OY),way=[],road={},corners=maps[L%5].map(function(q){return [q[0],L>4?8-q[1]:q[1]]})
  corners.forEach(function(q,i){
    if(!i)return
    var p=corners[i-1],dx=q[0]>p[0]?1:q[0]<p[0]?-1:0,dy=q[1]>p[1]?1:q[1]<p[1]?-1:0,x=p[0],y=p[1]
    while(x!=q[0]||y!=q[1]){way.push([x,y]);x+=dx;y+=dy}
  })
  way.push(corners[corners.length-1])
  way.forEach(function(q){if(q[0]>=0&&q[0]<12)road[q[1]*12+q[0]]=1})
  var kinds=[
    {name:'Kłujek',cost:50,range:135,hit:8,wait:11,ink:'#59c26a'},
    {name:'Miętka',cost:60,range:120,hit:3,wait:17,ink:'#7fe6e0',slow:42},
    {name:'Rzepak',cost:90,range:150,hit:15,wait:36,ink:'#ff9f4a',blast:58}
  ]
  var plants=[],pests=[],shots=[],puffs=[],coins=130,wave=0,waves=5+F(L/2),queue=[],gap=0,kind=0,chosen=null,running=false,time=0,tip=-1
  o.lives=10
  o.live=true
  o.probe=function(){return {plants:plants,road:road,coins:coins,wave:wave,waves:waves,running:running,kinds:kinds}}
  o.next=function(){
    if(running)return
    wave++
    running=true
    var power=M.pow(1.27,wave-1)*(1+(isEndless()?0:L*.07))
    queue=seq(7+wave*2,function(i){
      var type=wave>2&&i%5==4?2:wave>1&&i%3==2?1:0
      return {type:type,hp:[20,14,58][type]*power,speed:[1.35,2.3,.9][type]+wave*.015}
    })
    if(wave%5==0)queue.push({type:3,hp:330*power,speed:.75})
    say(wave%5==0?'Fala '+wave+': idzie wielki żuk!':'Fala '+wave)
  }
  o.plant=function(i,k){
    if(i<0||road[i]||plants.some(function(q){return q.i==i})||coins<kinds[k].cost)return false
    coins-=kinds[k].cost
    plants.push({i:i,k:k,level:1,wait:0,a:0,spent:kinds[k].cost})
    sound('point')
    return true
  }
  function price(q){return F(kinds[q.k].cost*(.6+q.level*.35))}
  o.grow=function(q){
    if(q.level>=4||coins<price(q))return false
    coins-=price(q)
    q.spent+=price(q)
    q.level++
    sound('point')
    return true
  }
  function reach(q){return kinds[q.k].range+(q.level-1)*14}
  function power(q){return kinds[q.k].hit*M.pow(1.62,q.level-1)}
  function spot(q){
    var k=limit(F(q.at),0,way.length-2),t=q.at-k
    return [b.x(0)+(way[k][0]+(way[k+1][0]-way[k][0])*t)*S,b.y(0)+(way[k][1]+(way[k+1][1]-way[k][1])*t)*S]
  }
  function hurt(q,n){
    q.hp-=n
    q.flash=3
    if(q.hp>0||q.gone)return
    q.gone=true
    coins+=[5,5,11,60][q.type]
    o.score+=[10,12,25,150][q.type]
    puffs.push([q.x,q.y,12])
  }
  o.step=function(){
    time++
    puffs=puffs.filter(function(q){return --q[2]>0})
    if(!running)return
    if(queue.length&&--gap<=0){
      var e=queue.shift()
      e.full=e.hp
      e.at=0
      e.slow=0
      pests.push(e)
      gap=M.max(9,24-wave)
    }
    pests.forEach(function(q){
      if(q.slow)q.slow--
      if(q.flash)q.flash--
      q.at+=q.speed/S*(q.slow?.5:1)
      var p=spot(q)
      q.x=p[0];q.y=p[1]
      if(q.at>=way.length-1){q.gone=true;o.lives-=q.type==3?5:1;sound('lose')}
    })
    plants.forEach(function(q){
      if(q.wait){q.wait--;return}
      var x=b.x(q.i),y=b.y(q.i),r=reach(q),aim=null
      pests.forEach(function(e){
        if(e.gone||dist(e.x-x,e.y-y)>r)return
        if(!aim||(kinds[q.k].slow&&!e.slow&&aim.slow)||(e.at>aim.at&&!(kinds[q.k].slow&&e.slow&&!aim.slow)))aim=e
      })
      if(!aim)return
      q.a=M.atan2(aim.y-y,aim.x-x)
      q.wait=kinds[q.k].wait
      shots.push({x:x,y:y,e:aim,q:q})
    })
    shots=shots.filter(function(s){
      var dx=s.e.x-s.x,dy=s.e.y-s.y,d=dist(dx,dy),k=kinds[s.q.k]
      if(d>16){s.x+=dx/d*15;s.y+=dy/d*15;return !s.e.gone||d<60}
      if(k.blast){
        puffs.push([s.e.x,s.e.y,16])
        pests.forEach(function(e){if(!e.gone&&dist(e.x-s.e.x,e.y-s.e.y)<k.blast)hurt(e,power(s.q))})
      }else if(!s.e.gone){if(k.slow)s.e.slow=k.slow+s.q.level*8;hurt(s.e,power(s.q))}
      return false
    })
    pests=pests.filter(function(q){return !q.gone})
    if(o.lives<=0)return end(false)
    if(!queue.length&&!pests.length){
      running=false
      shots=[]
      coins+=24+wave*4
      if(!isEndless()&&wave==waves){o.penalty=o.lives>7?0:o.lives>3?1:2;return end(true)}
      say('Fala odparta. Dostajesz monety.')
    }
  }
  // The best free field for a plant: the one that sees the longest piece of the path.
  o.place=function(k){
    var best=-1,top=0
    for(var i=0;i<108;i++){
      if(road[i]||plants.some(function(q){return q.i==i}))continue
      var n=0
      way.forEach(function(q){if(dist((q[0]-i%12)*S,(q[1]-F(i/12))*S)<kinds[k].range)n++})
      n+=plants.length?0:.1*(12-i%12)
      if(n>top){top=n;best=i}
    }
    return best
  }
  o.input=function(t,x,y){
    if(t)return
    var i=b.at(x,y),old=plants.filter(function(q){return q.i==i})[0]
    tip=-1
    if(i<0){chosen=null;return}
    if(old){chosen=chosen==old?null:old;return}
    if(chosen){chosen=null;return}
    if(road[i])return say('Na ścieżce nie można sadzić.')
    if(!o.plant(i,kind))say('Brakuje monet: '+kinds[kind].name+' kosztuje '+kinds[kind].cost+'.')
  }
  o.hint=function(){tip=o.place(kind);say('Złote pole widzi najdłuższy kawałek ścieżki. Rośliny można też ulepszać.')}
  function leafy(x,y,k,level,a){
    var s=.72+level*.09
    c.save();c.translate(x,y);c.scale(s,s)
    dot(0,17,20,'#7a4c2c')
    if(k==0){box(-11,-22,22,40,'#3f9e54',11);box(-22,-8,10,18,'#4bb563',5);box(12,-14,10,18,'#4bb563',5);dot(0,-24,6,'#ff8fc4')}
    if(k==1){for(var j=0;j<5;j++)dot(cos(j*TA/5-PI/2)*14,sin(j*TA/5-PI/2)*14-4,11,'#4fcfc4');dot(0,-4,9,'#d8fffb')}
    if(k==2){dot(0,-3,20,'#ff9f4a');dot(-7,-6,10,'#ffb871');line(0,-20,6,-31,'#4a9a4c',6)}
    dot(cos(a)*4-5,sin(a)*4-5,3,navy);dot(cos(a)*4+5,sin(a)*4-5,3,navy)
    c.restore()
    for(j=1;j<level;j++)dot(x-16+j*8,y+25,3,gold)
  }
  o.draw=function(){
    o.info='Monety  '+coins+'    Serca  '+M.max(0,o.lives)+'    Fala  '+wave+(isEndless()?'':' / '+waves)
    box(OX-8,OY-8,12*S+16,9*S+16,'#3f7d42',14)
    for(var i=0;i<108;i++)box(b.x(i)-29,b.y(i)-29,58,58,road[i]?'#d9b483':(i%12+F(i/12))%2?'#62b45c':'#6bbf64',road[i]?4:8)
    if(tip>=0)box(b.x(tip)-29,b.y(tip)-29,58,58,'rgba(255,207,80,.75)',8)
    var end1=way[way.length-1]
    box(OX+12*S-10,b.y(end1[1]*12)-34,24,68,'#fff3d6',6,red)
    if(chosen){dot(b.x(chosen.i),b.y(chosen.i),reach(chosen),'rgba(255,255,255,.2)')}
    plants.forEach(function(q){leafy(b.x(q.i),b.y(q.i),q.k,q.level,q.a)})
    pests.forEach(function(q){
      var r=[13,10,18,28][q.type],ink=q.flash?white:q.slow?'#8fdcf0':['#b05a7a','#d8b23a','#6b5bb0','#7a2f2f'][q.type]
      for(var k=-1;k<2;k++)line(q.x+k*r*.6,q.y+r,q.x+k*r*.6+sin(time*.5+k)*3,q.y+r+6,navy,3)
      dot(q.x,q.y,r,ink)
      if(q.type==2)dot(q.x,q.y,r*.55,'rgba(255,255,255,.3)')
      line(q.x,q.y-r,q.x,q.y+r,'rgba(0,0,0,.25)',2)
      dot(q.x+r*.4,q.y-r*.4,3,white);dot(q.x-r*.4,q.y-r*.4,3,white)
      if(q.hp<q.full){box(q.x-16,q.y-r-11,32,5,navy,2);box(q.x-16,q.y-r-11,M.max(2,32*q.hp/q.full),5,mint,2)}
    })
    shots.forEach(function(s){dot(s.x,s.y,s.q.k==2?8:5,kinds[s.q.k].ink)})
    puffs.forEach(function(q){dot(q[0],q[1],30-q[2]*1.2,'rgba(255,240,180,'+q[2]*.03+')')})
    txt(chosen?kinds[chosen.k].name+', poziom '+chosen.level:'Wybierz roślinę i dotknij pola ogrodu',506,664,21,white)
    if(chosen){
      if(chosen.level<4)btn(880,150,134,58,'Ulepsz '+price(chosen),function(){if(!o.grow(chosen))say('Brakuje monet.')},gold)
      btn(880,222,134,58,'Sprzedaj '+F(chosen.spent*.6),function(){coins+=F(chosen.spent*.6);plants=plants.filter(function(q){return q!=chosen});chosen=null})
    }else kinds.forEach(function(k,j){
      btn(880,150+j*72,134,58,k.name+' '+k.cost,function(){kind=j},kind==j?mint:null)
    })
    if(!running)btn(880,400,134,64,'Fala '+(wave+1),function(){o.next()},gold)
  }
}
