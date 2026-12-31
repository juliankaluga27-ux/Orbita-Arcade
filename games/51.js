games[51]=function(o){
  var room=robotRooms[L+D*10],W=room[0],map=room[1].split(''),H=map.length/W,cell=F(M.min(740/W,620/H)),b=board(W,H,cell,512-W*cell/2,102+(620-H*cell)/2)
  var wall=map.map(function(v){return v=='#'}),goal=map.map(function(v){return '.*+'.indexOf(v)>=0}),me=0,boxes=[],hist=[],path=[],dir=0,plan=null,count=0
  map.forEach(function(v,i){if(v=='@'||v=='+')me=i;if(v=='$'||v=='*')boxes.push(i)})
  var steps=[1,W,-1,-W]
  function done(list){return list.every(function(i){return goal[i]})}
  function reach(from,list){
    var seen={},queue=[from]
    seen[from]=-1
    for(var n=0;n<queue.length;n++)steps.forEach(function(d){
      var i=queue[n]+d
      if(!wall[i]&&seen[i]===undefined&&list.indexOf(i)<0){seen[i]=queue[n];queue.push(i)}
    })
    return {seen:seen,queue:queue}
  }
  // Shortest solution counted in pushes: a list of [crate, direction].
  function solve(ms){
    var known={},queue=[{me:me,list:boxes.slice(),from:null}],ends=Date.now()+(ms||1500)
    for(var n=0;n<queue.length;n++){
      if((n&63)==0&&Date.now()>ends)return null
      var s=queue[n],r=reach(s.me,s.list),low=M.min.apply(M,r.queue),id=low+'|'+s.list.slice().sort(function(p,q){return p-q}).join()
      if(known[id])continue
      known[id]=1
      if(done(s.list)){
        var out=[]
        while(s.from){out.unshift(s.push);s=s.from}
        return out
      }
      s.list.forEach(function(i,k){
        steps.forEach(function(d,e){
          var to=i+d
          if(r.seen[i-d]===undefined||wall[to]||s.list.indexOf(to)>=0)return
          // A crate pushed into a corner away from a goal is lost.
          if(!goal[to]&&(wall[to+1]||wall[to-1])&&(wall[to+W]||wall[to-W]))return
          var list=s.list.slice()
          list[k]=to
          queue.push({me:i,list:list,from:s,push:[i,e]})
        })
      })
    }
    return []
  }
  o.solve=solve
  o.walkTo=function(i){
    var seen=reach(me,boxes).seen,way=[]
    if(seen[i]===undefined)return false
    while(i!=me){way.unshift(i);i=seen[i]}
    path=way
    return true
  }
  function move(e){
    var to=me+steps[e],k=boxes.indexOf(to)
    dir=e
    dirty=true
    if(wall[to])return
    if(k>=0&&(wall[to+steps[e]]||boxes.indexOf(to+steps[e])>=0))return
    hist.push([me,boxes.slice()])
    me=to
    count++
    if(k>=0){
      boxes[k]+=steps[e]
      plan=null
      sound(goal[boxes[k]]?'point':'tap')
      if(done(boxes)){path=[];end(true)}
    }
  }
  o.move=move
  o.probe=function(){return {me:me,boxes:boxes,busy:path.length}}
  o.keep=function(){return path.length?null:[me,boxes,hist,count]}
  o.restore=function(q){me=q[0];boxes=q[1];hist=q[2];count=q[3]}
  o.step=function(){
    if(path.length&&tick%2==0){
      var next=path.shift(),e=steps.indexOf(next-me)
      if(e<0)path=[]
      else move(e)
    }
  }
  o.input=function(t,x,y,a){
    if(t!=2)return
    var dx=x-a[0],dy=y-a[1]
    // A swipe is one step; a tap walks there or pushes the crate next to the robot.
    if(dist(dx,dy)>34){path=[];return move(A(dx)>A(dy)?(dx>0?0:2):dy>0?1:3)}
    var i=b.at(x,y),e=steps.indexOf(i-me)
    if(i<0||wall[i])return
    if(e>=0){path=[];return move(e)}
    if(!o.walkTo(i))say('Robot tam nie dojedzie. Skrzynię przesuniesz, stojąc tuż obok.')
  }
  o.hint=function(){
    var way=solve()
    if(way&&way.length)plan=way[0]
    else say(way?'Stąd nie da się już skończyć. Użyj Cofnij.':'Spróbuj cofnąć kilka ruchów.')
  }
  o.draw=function(){
    o.info='Skrzynie  '+boxes.filter(function(i){return goal[i]}).length+' / '+boxes.length+'    Ruchy  '+count
    b.base()
    map.forEach(function(v,i){
      var x=b.x(i),y=b.y(i),h=cell/2
      if(wall[i]){box(x-h,y-h,cell,cell,'#39506f',4);box(x-h+3,y-h+3,cell-6,cell*.32,'#4d6a90',4);return}
      box(x-h,y-h,cell,cell,(i%W+F(i/W))%2?'#c9d3e0':'#d6dfea')
      if(goal[i]){c.strokeStyle='#1f9c86';c.lineWidth=5;c.beginPath();c.arc(x,y,cell*.27,0,TA);c.stroke();dot(x,y,cell*.1,'#1f9c86')}
    })
    boxes.forEach(function(i){
      var x=b.x(i),y=b.y(i),s=cell*.76,ok=goal[i]
      box(x-s/2,y-s/2,s,s,ok?'#33b08f':'#d08a45',7,ok?'#c4ffe9':'#7c4a20')
      line(x-s*.32,y-s*.32,x+s*.32,y+s*.32,ok?'#1f7f69':'#a4652d',5)
      line(x+s*.32,y-s*.32,x-s*.32,y+s*.32,ok?'#1f7f69':'#a4652d',5)
      if(plan&&plan[0]==i)arrow(x,y,[0,PI/2,PI,-PI/2][plan[1]],white,cell*.3)
    })
    var X=b.x(me),Y=b.y(me),u=cell/80
    box(X-26*u,Y-20*u,52*u,46*u,'#5b7cff',10*u,navy)
    line(X,Y-20*u,X,Y-32*u,navy,4*u);dot(X,Y-34*u,5*u,red)
    var ex=[9,0,-9,0][dir]*u,ey=[0,7,0,-5][dir]*u
    box(X-19*u,Y-12*u,38*u,22*u,'#e9f1ff',7*u);dot(X-8*u+ex*.6,Y-1*u+ey*.6,5*u,navy);dot(X+8*u+ex*.6,Y-1*u+ey*.6,5*u,navy)
    btn(900,300,112,58,'Cofnij',function(){
      if(!hist.length)return
      var q=hist.pop()
      me=q[0];boxes=q[1];path=[];plan=null
    })
  }
}
// Rooms made by pulling crates away from their goals, so each one can be solved. # wall, $ crate, . goal, @ robot
var robotRooms=[[7,"########@    ### ## ###.   ##  $  ##  #  ########"],[7,"########@##  ##   # ##    .## $ # ##     ########"],[7,"########    ### # $@####  ###    ###.    ########"],[7,"########   # ###  $ ##@$  .### . ###     ########"],[7,"#########@ # ##  $$ ##     ###    ##.  #.########"],[7,"########@    ##.  $ ##   #####   .####$  ##     ########"],[7,"########     ##   #####$$@ ##  .# ## #   ##.    ########"],[7,"########  #  ##.   $##  #  ###    ##@#$ .##   # ########"],[7,"########    ###  .  ## $#  ###@#  ## $   ###  #.########"],[7,"########@ .  ##   $###.#  ###     ## # $ ###    ########"],[8,"#########.    ### $  $+##### #####     ##      ##    # #########"],[8,"##########@    ##. . $###  #   ###   $###  #   ## #    #########"],[8,"#########+ $  .##   #$###   #  ##     ### #    ##      #########"],[8,"#########@##   ## $ $ ###.  # .##      ##  ##  ##    # #########"],[8,"##########@#   ## $#$ ###  #  .## $    ## #.   ##     .#########"],[8,"#########. .  #### .   ## #    ##   $ ### $# $@##   #  #########"],[8,"#########@$  . ##  $   ##  ## ###   #  ##.. #$ ## #   ##########"],[8,"##########    .###$  # ##  .  ####$  #@##    $ ##  .#  #########"],[8,"#########   .  ## #$ . ###@ # .## #$   ##    $ ##   #  #########"],[8,"######### .#@  ##   #  ##   #$ ##    $ ##   #$.##  ## .#########"],[9,"##########   .#@.##  .# #$###      ###  # $ ##  # $  ##    #  ##########"],[9,"###########@ #   ## $     ##       ##  # .  ## $$ #.####   #.###########"],[9,"###########  # # ##@$.    ##  $$  .##  #    ##   ## ###   # . ##########"],[9,"##########   . $+##  # $# ###.#   ###    $# ##  #    ##  #    ##########"],[9,"##########    .  ##    $$###   ##@ ## #   $ ###   # ####  ..############"],[9,"##########       ## $ $   ##   #   #### ##.###@ # #$ ##..     ##########"],[9,"##########@   #..###$     ## $ #   ##  $#. ###   $  .### ##   ##########"],[9,"##########@# . . ## $$#$ ### $ #.  ##   ##  ##       ###     .##########"],[9,"##########  ..   ###  # $ #####  ####@$     ## $ #   ##.$. #  ##########"],[9,"##########    #  ##. # $  ## .  $ ### $ ##  ## #$.  .## #@#   ##########"]]
