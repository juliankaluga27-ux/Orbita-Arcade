games[44]=function(o){
  var W=1900,H=1500,foods=[],snakes=[],goal=[64,256,1024][D]*(L>4?2:1),steer=null,shield=60,turbo=0,bonuses=[]
  o.live=true
  function value(top){
    // Mostly small numbers, sometimes one as large as the player's head.
    var n=rand(5)?rand(M.max(1,top-1))+1:top
    return M.pow(2,M.max(1,n))
  }
  function headPower(){return snakes[0]?R(M.log(snakes[0].vals[0])/M.LN2):1}
  function food(){return {x:40+rand(W-80),y:40+rand(H-80),v:value(M.min(headPower(),6))}}
  function snake(x,y,v,ink){return {x:x,y:y,a:rand(628)/100,vals:[v],trail:[],ink:ink,think:0,speed:4.5}}
  function add(s,v){
    s.vals.push(v)
    s.vals.sort(function(a,b){return b-a})
    for(var i=0;i<s.vals.length-1;i++)if(s.vals[i]==s.vals[i+1]){
      s.vals[i]*=2
      s.vals.splice(i+1,1)
      i=-1
    }
    if(s.vals.length>12)s.vals.pop()
  }
  function rival(i){
    var p=snakes[0],x,y,n=headPower()+rand(3)-1
    do{x=60+rand(W-120);y=60+rand(H-120)}while(dist(x-p.x,y-p.y)<560)
    return snake(x,y,M.pow(2,limit(n,1,11)),['','#ff6965','#c583ff','#5b9dff','#ff9f4a','#8ddc5a'][i])
  }
  snakes.push(snake(W/2,H/2,2,gold))
  for(var i=1;i<6;i++)snakes.push(rival(i))
  while(foods.length<75)foods.push(food())
  function bonus(){return {x:80+rand(W-160),y:80+rand(H-160),k:['turbo','shield','twice'][rand(3)]}}
  while(bonuses.length<5)bonuses.push(bonus())
  o.probe=function(){return {me:snakes[0],snakes:snakes,foods:foods}}
  o.aim=function(a){steer=a;o.run=true}
  o.input=function(t,x,y){
    // Below the picture in portrait the control area has its own centre.
    var cy=y>768?890:420
    if(dist(x-512,y-cy)>14)o.aim(M.atan2(y-cy,x-512))
  }
  function size(v){return 26+M.min(30,M.log(v)/M.LN2*2.6)}
  o.step=function(){
    if(!o.run)return
    var me=snakes[0]
    if(shield)shield--
    if(turbo)turbo--
    bonuses.forEach(function(q,i){
      if(dist(q.x-me.x,q.y-me.y)>44)return
      if(q.k=='turbo')turbo=150
      if(q.k=='shield')shield=180
      if(q.k=='twice'){var last=me.vals.pop();add(me,last*2)}
      say({turbo:'Turbo!',shield:'Tarcza na sześć sekund.',twice:'Ostatnia liczba podwojona.'}[q.k])
      burst(512,420)
      bonuses[i]=bonus()
    })
    snakes.forEach(function(s,n){
      var want=steer===null?s.a:steer
      if(n){
        if(--s.think<=0||s.want===undefined){
          s.think=12+rand(14)
          var best=null,top=1e9
          foods.forEach(function(f){var d=dist(f.x-s.x,f.y-s.y);d/=1+M.log(f.v)*.25;if(f.v<=s.vals[0]&&d<top){top=d;best=f}})
          s.want=best?M.atan2(best.y-s.y,best.x-s.x):rand(628)/100
          var gap=dist(me.x-s.x,me.y-s.y)
          if(gap<330+D*50&&!shield){
            if(s.vals[0]>me.vals[0]&&rand(4)<=D+1){
              // Meet the player on the way instead of following behind.
              var lead=gap/6*(.4+D*.3)
              s.want=M.atan2(me.y+sin(me.a)*5.2*lead-s.y,me.x+cos(me.a)*5.2*lead-s.x)
            }
            if(s.vals[0]<me.vals[0]){
              s.want=M.atan2(s.y-me.y,s.x-me.x)
              // Do not run into a corner.
              if(s.x<120||s.x>W-120||s.y<120||s.y>H-120)s.want=M.atan2(H/2-s.y,W/2-s.x)+(s.x<me.x?.7:-.7)
            }
          }
        }
        want=s.want
      }
      var turn=want-s.a
      while(turn>PI)turn-=TA
      while(turn<-PI)turn+=TA
      s.a+=limit(turn,-.16,.16)
      var pace=n?3.7+D*.25+(isEndless()?M.min(.8,headPower()*.06):L*.03):turbo?7.6:5.2
      s.x=limit(s.x+cos(s.a)*pace,20,W-20)
      s.y=limit(s.y+sin(s.a)*pace,20,H-20)
      s.trail.unshift([s.x,s.y])
      if(s.trail.length>150)s.trail.pop()
      for(var i=foods.length-1;i>=0;i--){
        var f=foods[i]
        if(f.v<=s.vals[0]&&A(f.x-s.x)<38&&A(f.y-s.y)<38){
          add(s,f.v)
          foods[i]=food()
          if(!n)sound('point')
        }
      }
    })
    for(var n=1;n<snakes.length;n++){
      var s=snakes[n]
      if(dist(s.x-me.x,s.y-me.y)<(size(s.vals[0])+size(me.vals[0]))/2){
        if(s.vals[0]<me.vals[0]){
          s.vals.forEach(function(v){add(me,v)})
          burst(512,420)
          snakes[n]=rival(n)
        }else if(s.vals[0]>me.vals[0]&&!shield){
          o.score=me.vals[0]
          return end(false)
        }
      }
    }
    o.score=me.vals[0]
    if(!isEndless()&&me.vals[0]>=goal)end(true)
  }
  o.draw=function(){
    var me=snakes[0],camX=me.x-512,camY=me.y-420
    o.info=isEndless()?'Głowa  '+me.vals[0]:me.vals[0]+' / '+goal
    box(0,72,1024,696,'#16243b')
    for(var i=0;i<14;i++)line(i*80-(camX%80+80)%80,72,i*80-(camX%80+80)%80,768,'#1f314e',2)
    for(i=0;i<11;i++)line(0,i*80-(camY%80+80)%80,1024,i*80-(camY%80+80)%80,'#1f314e',2)
    c.strokeStyle=red;c.lineWidth=8;c.strokeRect(-camX,-camY,W,H)
    function cube(x,y,v,s,ink){
      if(x<-50||x>1074||y<40||y>820)return
      box(x-s/2,y-s/2,s,s,ink,8,'rgba(255,255,255,.4)')
      txt(v,x,y+1,v>999?s*.34:v>99?s*.42:s*.52,navy)
    }
    foods.forEach(function(f){cube(f.x-camX,f.y-camY,f.v,28,f.v<=me.vals[0]?mint:'#8a94ab')})
    bonuses.forEach(function(q){var X=q.x-camX,Y=q.y-camY;if(X>-40&&X<1064&&Y>40&&Y<810)bonusIcon(q.k,X,Y,23+sin(tick*.12)*2)})
    snakes.forEach(function(s,n){
      var gap=0,spots=s.vals.map(function(v,k){
        if(k)gap+=(size(v)+size(s.vals[k-1]))/2/(n?4.2:5.2)
        return s.trail[M.min(s.trail.length-1,R(gap))]||[s.x,s.y]
      })
      for(var k=s.vals.length-1;k>=0;k--)cube(spots[k][0]-camX,spots[k][1]-camY,s.vals[k],size(s.vals[k]),s.ink)
      if(!n&&shield&&o.run)dot(512,420,38,'rgba(120,255,240,.3)')
      var r=size(s.vals[0])/2,X=s.x-camX+cos(s.a)*r,Y=s.y-camY+sin(s.a)*r
      dot(X-sin(s.a)*8,Y+cos(s.a)*8,5,white);dot(X+sin(s.a)*8,Y-cos(s.a)*8,5,white)
    })
    if(!o.run)promptBar('Pokaż palcem kierunek')
  }
  o.hint=function(){shield=150;say('Pięć sekund ochrony. Zielone liczby możesz zjeść, szare są jeszcze za duże.')}
}
