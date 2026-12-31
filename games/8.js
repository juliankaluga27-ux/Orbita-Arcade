games[8]=function(game){
  var tiles=seq(16,function(i){return (i+1)%16})
  var empty=15,history=[],playerMoves=[],suggestion=-1
  var layout=board(4,4,148,216,122)

  function neighbors(index){
    var result=[]
    if(index%4)result.push(index-1)
    if(index%4<3)result.push(index+1)
    if(index>=4)result.push(index-4)
    if(index<12)result.push(index+4)
    return result
  }
  function swap(i){
    tiles[empty]=tiles[i]
    tiles[i]=0
    empty=i
  }
  var previous=-1,steps=[14,27,42][D]+2*L
  for(var i=0;i<steps;i++){
    var choices=neighbors(empty).filter(function(k){return k!=previous})
    previous=empty
    swap(choices[rand(choices.length)])
    history.push(previous)
  }
  if(empty==15&&tiles.every(function(n,i){return n==(i+1)%16})){
    history.push(empty)
    swap(14)
  }
  game.keep=function(){return [tiles,empty,history,playerMoves]}
  game.restore=function(q){tiles=q[0];empty=q[1];history=q[2];playerMoves=q[3];suggestion=-1}
  game.input=function(type,x,y){
    if(type)return
    var i=layout.at(x,y)
    if(neighbors(empty).indexOf(i)<0)return
    var wasHint=i==history[history.length-1]
    playerMoves.push({previousEmpty:empty,returned:wasHint})
    if(wasHint)history.pop()
    else history.push(empty)
    suggestion=-1
    swap(i)
    game.score++
    if(tiles.every(function(n,index){return n==(index+1)%16}))end(true)
  }
  game.hint=function(){
    suggestion=history[history.length-1]
    say('Podświetlony klocek prowadzi do rozwiązania. Podpowiedź może cofnąć ostatni ruch.')
  }
  game.draw=function(){
    game.info='Ruchy '+game.score
    layout.base()
    tiles.forEach(function(n,i){
      var good=n==(i+1)%16
      layout.tile(i,!n?'#102032':i==suggestion?gold:good?'#16867f':'#2e5b86',n||'',i==suggestion?navy:white)
    })
    btn(838,375,151,57,'Cofnij',function(){
      if(!playerMoves.length)return
      var move=playerMoves.pop()
      if(move.returned)history.push(empty)
      else history.pop()
      swap(move.previousEmpty)
      game.score--
      suggestion=-1
    })
  }
}
