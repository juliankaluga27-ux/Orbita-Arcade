// Tools shared by the long games: two languages side by side, saved progress, wrapped text and buttons inside the board.
// The board area is x 128-896, y 84-764 in both orientations.
function duo(pl,en){return english()?en:pl}
function bigLoad(i){try{return JSON.parse(localStorage.getItem('orbitaBig'+i)||'null')}catch(ignore){return null}}
function bigSave(i,data){try{localStorage.setItem('orbitaBig'+i,JSON.stringify(data))}catch(ignore){}}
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
// A small random source with its own state, for worlds that must stay the same after loading.
function dice(start){
  var s=(start*7919+13)%2147483647||1
  return function(n){s=s*16807%2147483647;return n===undefined?s/2147483647:F(s/2147483647*n)}
}
// "New game" asks once more before it clears the progress.
function askAgain(text,fn){askOrbita(text,'confirm',fn)}
