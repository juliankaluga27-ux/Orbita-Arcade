games[68]=function(o){
  var n=[[3,3,3,4,4,4,4,5,5,5],[4,4,5,5,5,5,6,6,6,6],[5,6,6,6,6,7,7,7,7,7]][D][L],at=seq(n,function(){return 0}),hist=[],picked=-1,tip=null,count=0
  // at[d] is the pole of disc d, disc 0 is the smallest. Everything has to end on pole 2.
  function best(list){
    // Going down from the largest disc: a disc that is not in place needs all smaller ones on the third pole.
    var goal=2,move=null,sum=0
    for(var d=n-1;d>=0;d--)if(list[d]!=goal){
      move=[list[d],goal]
      sum+=M.pow(2,d)
      goal=3-list[d]-goal
    }
    return {move:move,count:sum}
  }
  if(D||L%3==2)do at=seq(n,function(){return rand(3)})
  while(best(at).count<M.pow(2,n)*.55)
  var least=best(at).count
  function top(p){return at.indexOf(p)}
  o.next=function(){return best(at).move}
  o.probe=function(){return {at:at,least:least,count:count,x:[0,1,2].map(poleX)}}
  o.move=function(from,to){
    var d=top(from),e=top(to)
    if(d<0||from==to||e>=0&&e<d)return false
    hist.push(at.slice())
    at[d]=to
    count++
    tip=null
    sound('tap')
    if(at.every(function(p){return p==2}))end(true)
    return true
  }
  function poleX(p){return 512+(p-1)*216}
  o.keep=function(){return [at,hist,count]}
  o.restore=function(q){at=q[0];hist=q[1];count=q[2]}
  o.input=function(t,x,y,a){
    var p=limit(F((x-188)/216),0,2)
    if(!t){
      if(picked>=0){
        if(p!=picked&&!o.move(picked,p))say('Większy krążek nie może leżeć na mniejszym.')
        picked=-1
        a.used=true
      }else if(top(p)>=0)picked=p
    }else if(t==2&&!a.used&&picked>=0&&p!=picked){
      // Dragging works as well as two taps.
      if(!o.move(picked,p))say('Większy krążek nie może leżeć na mniejszym.')
      picked=-1
    }
  }
  o.cancelInput=function(){picked=-1}
  o.hint=function(){tip=o.next();picked=-1}
  o.draw=function(){
    o.info='Ruchy  '+count+'    Najmniej  '+least
    box(172,96,680,646,fade,24)
    for(var p=0;p<3;p++){
      var x=poleX(p)
      if(p==2)box(x-104,130,208,560,'rgba(85,239,209,.12)',18)
      box(x-8,214,16,430,'#b98654',8)
      box(x-100,640,200,20,'#8a5a33',9)
      if(p==2)txt('CEL',x,680,22,mint)
      var pile=[]
      at.forEach(function(q,d){if(q==p)pile.unshift(d)})
      pile.forEach(function(d,k){
        var w=64+d*(128/M.max(1,n-1)),lift=picked==p&&k==pile.length-1,y=lift?168:592-k*50
        box(x-w/2,y,w,46,palette[d%palette.length],16,'rgba(255,255,255,.4)')
        txt(d+1,x,y+24,24)
      })
      if(tip&&tip[0]==p)arrow(x,150,-PI/2,gold,24)
      if(tip&&tip[1]==p)arrow(x,150,PI/2,mint,24)
    }
    btn(862,328,144,59,'Cofnij',function(){
      if(!hist.length)return
      at=hist.pop()
      picked=-1
      tip=null
    })
  }
}
