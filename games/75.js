games[75]=function(o){
  var endless=isEndless(),lang=english()?'en':'pl',rows=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'],need=3,done=0,used=[],word='',title='',tried=[],left=6,wait=0,pops=[]
  if(lang=='pl')rows.push('ĄĆĘŁŃÓŚŹŻ')
  o.score=0
  // Longer words appear in later stages and later in a long game.
  function next(){
    var hard=endless?F(done/3):L,sets=wordSet(),pool=[]
    sets.forEach(function(q){q[1].split(' ').forEach(function(w){if(w.length>=M.min(6,3+F(hard/3))&&w.length<=5+hard&&used.indexOf(w)<0)pool.push([w,q[0]])})})
    if(!pool.length){used=[];return next()}
    var q=pool[rand(pool.length)]
    word=q[0];title=q[1]
    used.push(word)
    tried=[]
    left=6
  }
  next()
  function open(){return word.split('').every(function(q){return tried.indexOf(q)>=0})}
  o.guess=function(q){
    if(wait||tried.indexOf(q)>=0)return
    tried.push(q)
    if(word.indexOf(q)<0){
      left--
      pops.push([left,14])
      sound('jump')
      if(!left){o.answer=word;wait=45;return}
    }else sound('point')
    if(open()){
      done++
      o.score+=word.length+left*2
      burst(512,360)
      wait=38
    }
  }
  o.probe=function(){return {word:word,tried:tried,left:left,wait:wait,done:done}}
  o.keep=function(){return {word:word,title:title,tried:tried,left:left,done:done,score:o.score,used:used,lang:lang}}
  o.restore=function(q){if(q.lang!=lang||!q.left)return false;word=q.word;title=q.title;tried=q.tried;left=q.left;done=q.done;o.score=q.score;used=q.used;if(open())wait=20}
  o.step=function(){
    if(pops.length){pops=pops.filter(function(p){return --p[1]>0});dirty=true}
    if(left&&tick%4==0)dirty=true
    if(wait&&!--wait){
      dirty=true
      if(!left)return end(false)
      if(!endless&&done>=need)return end(true)
      next()
    }
  }
  function keyAt(x,y){
    for(var r=0;r<rows.length;r++)for(var i=0;i<rows[r].length;i++)if(A(x-kx(r,i))<37&&A(y-ky(r))<32)return rows[r][i]
  }
  function kx(r,i){return 512-(rows[r].length-1)*37.5+i*75}
  function ky(r){return 524+r*64}
  o.input=function(t,x,y){if(!t){var q=keyAt(x,y);if(q)o.guess(q)}}
  o.hint=function(){
    if(wait)return
    var hidden=word.split('').filter(function(q){return tried.indexOf(q)<0})
    if(hidden.length)o.guess(hidden[rand(hidden.length)])
  }
  o.draw=function(){
    o.info=endless?'Punkty '+o.score:'Słowa  '+done+' / '+need
    box(126,76,772,690,grad(76,690,'#2f79b8','#16365f'),18)
    dot(800,140,38,'#ffe9a0')
    ;[[220,150],[650,190],[330,240]].forEach(function(q,i){var x=132+(q[0]+tick*(.2+i*.1))%700;dot(x+30,q[1],20,'rgba(255,255,255,.35)');dot(x+56,q[1]-8,26,'rgba(255,255,255,.35)');dot(x+84,q[1],19,'rgba(255,255,255,.35)')})
    // A hedgehog in a basket carried by six balloons; fewer balloons fly lower.
    var bob=sin(tick/18)*5,y=300+(6-left)*14+bob,inks=[red,gold,mint,'#7db4ff','#c99bff','#ff9ad0']
    seq(left,function(i){
      var a=-PI/2+(i-(left-1)/2)*.36,x=512+cos(a)*120,h=y-72+sin(a)*112
      line(512+(i-2.5)*5,y-18,x,h+30,'rgba(255,255,255,.7)',2)
      box(x-27,h-34,54,66,inks[i],27);dot(x-9,h-14,7,'rgba(255,255,255,.55)')
    })
    pops.forEach(function(p){txt('✶',512+(p[0]-2.5)*46,y-150,60-p[1]*2,inks[p[0]])})
    seq(9,function(i){var a=PI+i*PI/8;line(512+cos(a)*14,y-12+sin(a)*14,512+cos(a)*30,y-12+sin(a)*30,'#6b4a35',7)})
    dot(512,y-10,20,'#e8c39e');dot(505,y-13,3,navy);dot(519,y-13,3,navy);dot(512,y-6,4,navy)
    box(476,y,72,40,'#b98654',8);line(478,y+14,546,y+14,'#8a5a33',3);line(478,y+27,546,y+27,'#8a5a33',3)
    txt(title,512,408,20,'#d5e6f8')
    var w=M.min(56,740/word.length)
    word.split('').forEach(function(q,i){
      var x=512+(i-(word.length-1)/2)*w,seen=tried.indexOf(q)>=0
      box(x-w/2+4,473,w-8,4,white,2)
      if(seen||!left)txt(q+'',x,455,w*.72,seen?white:red)
    })
    rows.forEach(function(row,r){row.split('').forEach(function(q,i){
      var no=tried.indexOf(q)>=0,ok=no&&word.indexOf(q)>=0
      box(kx(r,i)-34,ky(r)-28,68,56,ok?mint:no?'rgba(10,20,45,.55)':'#f6eedc',10)
      txt(q+'',kx(r,i),ky(r)+1,28,ok?navy:no?'rgba(255,255,255,.3)':navy)
    })})
    if(quiet()&&!wait){var hid=word.split('').filter(function(q){return tried.indexOf(q)<0})[0];rows.forEach(function(row,r){var i=row.indexOf(hid);if(i>=0)whisper(kx(r,i)+26,ky(r)-20)})}
  }
}
