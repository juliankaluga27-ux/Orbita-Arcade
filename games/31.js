games[31]=function(game){
  var position=108,direction=1,target=425,width=110
  game.live=true
  game.step=function(){
    position+=direction*(5.2+M.min(10,game.score*.62))
    if(position>942||position<82){direction*=-1;position=limit(position,82,942)}
  }
  game.input=function(type){
    if(type)return
    if(A(position-target)>width/2)return end(false)
    game.score++
    width=M.max(24,width-8)
    target=225+rand(560)
  }
  game.draw=function(){
    game.info='Trafienia '+game.score
    box(0,72,1024,696,'#0e1116')
    line(82,355,942,355,'#697b86',2)
    box(target-width/2,320,width,70,'#286e61',3)
    line(position,295,position,418,white,5)
    txt(game.score?'':'Dotknij, gdy kreska jest w zielonym polu.',512,528,29,white)
  }
  game.hint=function(){say('Wciśnij w chwili, gdy kreska przecina zielone pole.')}
}
