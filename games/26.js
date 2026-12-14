games[26]=function(o){
  var y=566,v=0,jumps=0,goal=9+L,s=7.45+D*2+L*.25,a=seq(4,function(i){
    return [600+410*i,46+rand(48),34+rand(36)]
  })
  o.live=true;
  o.input=function(t){
    if(!t&&(jumps<2||hacketAdmin)){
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
