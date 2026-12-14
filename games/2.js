games[2]=function(o){
  var a=0,blades=[1,3],goal=7+D+F(L/3),fly=0,speed=.028+D*.012+L*.002,bonus=2
  o.live=true;
  o.input=function(t){
    if(!t&&!fly)fly=645
  }
  function gap(z){
    return M.min.apply(null,blades.map(function(b){
      return A(M.atan2(sin(b+z),cos(b+z)))
    }))
  }
  o.step=function(){
    a+=speed*(1+.43*sin(tick*.04));
    if(fly){
      fly-=28;
      if(fly<=468){
        fly=0;
        if(gap(a)<.255)return end(false);
        blades.push(-a);
        burst(512,449);
        if(cos(bonus+a)>.96){
          bonus+=2;
          o.bonus=(o.bonus||0)+1
        }
        if(++o.score==goal)end(true)
      }
    }
  }
  o.draw=function(){
    o.info=o.score+' / '+goal+'     ★ '+(o.bonus||0)
    for(var i=7;i>=1;i--)dot(512,308,i*20,i%2?'#582e24':'#cc773a')
    dot(512,308,113,'#efa85e');
    for(i=1;i<6;i++)dot(512,308,100-15*i,i%2?'#cd7740':'#e9944c')
    function item(b,n,size,r){
      var z=b+a;
      sprite(n,512-sin(z)*r,308+cos(z)*r,size,z)
    }
    blades.forEach(function(b){
      item(b,2,109,175)
    });
    item(bonus,14,42,131);
    sprite(2,512,fly||647,115);
    dot(512,308,27,gold);
    if(o.assist)box(754,632,210,58,gap(a+speed*7)>.34?mint:red,18),txt('Teraz?',859,661,23,navy)
  }
  o.hint=function(){
    o.assist=true;
    say('Zielony wskaźnik sugeruje dobry moment. Uwzględnia lot ostrza.')
  }
}
