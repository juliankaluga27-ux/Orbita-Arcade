games[3]=function(o){
  var snake=[311,310,309,308],dir=1,next=1,goal=6+L,rock=seq(D*5+F(L/2),function(){
    return rand(245)
  }),food=319
  swipe(o,function(d){
    if(dir!=-d)next=d;
    o.run=true
  })
  function bad(d){
    var h=snake[0];
    return outside(h,d)||snake.indexOf(h+d)>=0||rock.indexOf(h+d)>=0
  }
  o.step=function(){
    if(!o.run||tick%M.max(2,[6,4,3][D]-(isEndless()?F(o.score/9):0)))return;
    dirty=true;
    dir=next;
    if(bad(dir))return end(false);
    snake.unshift(snake[0]+dir);
    if(snake[0]==food){
      burst(gx(food),gy(food));
      if(snake.length+rock.length>=600){o.score++;return end(true)}
      do{
        food=rand(600)
      }while(snake.indexOf(food)>=0||rock.indexOf(food)>=0);
      if(++o.score==goal&&!isEndless())end(true)
    }else snake.pop()
  }
  o.draw=function(){
    gridSea();
    o.info=isEndless()?'Wynik  '+o.score:o.score+' / '+goal;
    rock.forEach(function(j){
      sprite(13,gx(j),gy(j),31)
    });
    sprite(14,gx(food),gy(food),33);
    snake.forEach(function(j,i){
      if(i)dot(gx(j),gy(j),15,i%2?mint:'#28ac94')
    });
    box(gx(snake[0])-15,gy(snake[0])-15,30,30,gold,9);
    if(!o.run)promptBar('Przesuń palcem, by rozpocząć')
  }
  o.hint=function(){
    var d=[1,-1,30,-30].filter(function(j){
      return !bad(j)
    }).sort(function(a,b){
      function f(q){
        return dist(gx(food)-gx(q+snake[0]),gy(food)-gy(q+snake[0]))
      }
      return f(a)-f(b)
    })[0];
    say('Najbliższy bezpieczny kierunek '+({1:'→','-1':'←',30:'↓','-30':'↑'}[d]||'—'))
  }
}
