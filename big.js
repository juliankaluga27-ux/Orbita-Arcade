// Tools shared by the long games: two languages side by side, saved progress, wrapped text and buttons inside the board.
// The board area is x 128-896, y 84-764 in both orientations.
function duo(pl,en){return english()?en:pl}
function bigLoad(i){try{return JSON.parse(localStorage.getItem('orbitaBig'+i)||'null')}catch(ignore){return null}}
function bigSave(i,data){try{localStorage.setItem('orbitaBig'+i,JSON.stringify(data));noteSave(i)}catch(ignore){}}
// Text in lines; returns the height below the last one.
function lines(s,x,y,w,size,color,align,gap){
  var part=''
  c.font='bold '+size+'px "Avenir Next",Arial,"DejaVu Sans",sans-serif'
  ;(''+s).split(' ').forEach(function(q){
    if(part&&c.measureText(part+q).width>w){txt(part,x,y,size,color,align);y+=gap||size*1.35;part=''}
    part+=q+' '
  })
  if(part.trim())txt(part.trim(),x,y,size,color,align)
  return y+(gap||size*1.35)
}
// A button that stays on the board also on a phone held upright.
function slab(x,y,w,h,s,fn,color,small){
  box(x,y+3,w,h,'rgba(0,0,0,.35)',12)
  box(x,y,w,h,color||'#304568',12,'rgba(255,255,255,.28)')
  var ink=color==gold||color==mint?navy:white
  txt(s,x+w/2,y+(small?h*.36:h/2+1),M.min(22,h*.44),ink,'center',w-12)
  if(small)txt(small,x+w/2,y+h*.72,M.min(16,h*.3),ink,'center',w-10)
  if(fn)hit(x,y,w,h,fn)
}
function meter(x,y,w,h,part,color){
  box(x,y,w,h,'rgba(0,0,0,.45)',h/2)
  if(part>0)box(x,y,M.max(h,w*M.min(1,part)),h,color,h/2)
}
// Draws fn enlarged k times, with its point (sx,sy) at (x,y). Buttons inside move along.
function zone(x,y,k,sx,sy,fn){
  var s=scale,u=ox,v=oy
  c.save();c.translate(x,y);c.scale(k,k);c.translate(-sx,-sy)
  scale=s*k;ox=u+s*(x-sx*k);oy=v+s*(y-sy*k)
  fn()
  scale=s;ox=u;oy=v
  c.restore()
}
// Where a map of sw x sh lands on an upright phone, leaving room below for the controls.
function mapZone(sx,sy,sw,sh,below){
  var k=M.min(768/sw,(boardEnd()-80-below)/sh)
  return {x:128+(768-sw*k)/2,y:80,k:k,sx:sx,sy:sy,end:80+sh*k}
}
function unzone(z,x,y){return [(x-z.x)/z.k+z.sx,(y-z.y)/z.k+z.sy]}
// A window drawn between y0 and y1 moves to the middle of a tall board.
function middle(y0,y1,fn){
  if(!full())return fn()
  var k=1.08
  zone(512,(80+boardEnd())/2,k,512,(y0+y1)/2,fn)
}
// How much lower the bottom of the board lies on an upright phone.
function extra(){return boardEnd()-764}
// Buttons in equal columns that fill the space from y to the end of the board: [label, action, colour, small text].
function keyRows(list,cols,y,end){
  var rows=M.ceil(list.length/cols),w=760/cols,h=M.min(96,(end-y)/rows)
  list.forEach(function(q,i){slab(132+i%cols*w,y+F(i/cols)*h,w-7,h-7,q[0],q[1],q[2],q[3])})
}
// A small random source with its own state, for worlds that must stay the same after loading.
function dice(start){
  var s=(start*7919+13)%2147483647||1
  return function(n){s=s*16807%2147483647;return n===undefined?s/2147483647:F(s/2147483647*n)}
}
// "New game" asks once more before it clears the progress.
function askAgain(text,fn){askOrbita(text,'confirm',fn)}
// A round stick for the left thumb. Returns what the game reads: x and y from -1 to 1.
function thumbStick(){
  var s={x:0,y:0,id:null,cx:0,cy:0}
  s.down=function(k,x,y){s.id=k;s.cx=x;s.cy=y;s.x=s.y=0}
  s.move=function(k,x,y){if(k!==s.id)return false;var u=(x-s.cx)/70,v=(y-s.cy)/70,l=M.max(1,dist(u,v));s.x=u/l;s.y=v/l;return true}
  s.up=function(k){if(k!==s.id)return false;s.id=null;s.x=s.y=0;return true}
  s.draw=function(x,y){var on=s.id!==null;if(on){x=s.cx;y=s.cy}dot(x,y,70,'rgba(255,255,255,.13)');dot(x+s.x*44,y+s.y*44,32,on?'rgba(85,239,209,.75)':'rgba(255,255,255,.35)')}
  return s
}
