games[67]=function(o){
  var inks=['#ff6965','#4f9dff','#ffcf50','#4fd08a','#c583ff','#ff9b45','#e8edf7'],signs='●▲■◆★✚♥'
  var slots=D>1?5:4,colors=5+D,tries=[10,9,10][D],secret=[],rows=[],now=[],known={},H=52
  var bag=shuffle(seq(colors,function(i){return i}))
  // On the easy level no colour repeats.
  secret=seq(slots,function(i){return D?rand(colors):bag[i]})
  if(D&&secret.every(function(v){return v==secret[0]}))secret[0]=(secret[0]+1)%colors
  now=seq(slots,function(){return -1})
  function rate(guess){
    var place=0,left=[],rest=[]
    guess.forEach(function(v,i){if(v==secret[i])place++;else{left.push(v);rest.push(secret[i])}})
    var near=left.filter(function(v){
      var i=rest.indexOf(v)
      if(i>=0)rest.splice(i,1)
      return i>=0
    }).length
    return [place,near]
  }
  function fresh(){return seq(slots,function(i){return known[i]===undefined?-1:known[i]})}
  function slotX(i){return 344+(i-(slots-1)/2)*58}
  function rowY(k){return 124+k*H}
  function inkX(i){return 512+(i-(colors-1)/2)*88}
  o.put=function(v){
    var i=now.indexOf(-1)
    if(i>=0)now[i]=v
  }
  o.check=function(){
    if(now.indexOf(-1)>=0)return say('Wypełnij najpierw wszystkie miejsca.')
    var r=rate(now)
    rows.push([now,r])
    now=fresh()
    dirty=true
    if(r[0]==slots){o.result='Szyfr złamany!';return end(true)}
    if(rows.length==tries){
      o.answer=true
      o.result='Koniec prób'
      say('To była ostatnia próba. Tak wyglądał szyfr.')
      setTimeout(function(){if(g===o&&mode=='play')end(false)},2600)
    }
  }
  o.probe=function(){return {secret:secret,rows:rows,now:now,rate:rate,colors:colors,slots:slots,tries:tries}}
  o.keep=function(){return [rows,now,known]}
  o.restore=function(q){rows=q[0];now=q[1];known=q[2]}
  o.input=function(t,x,y){
    if(t||o.answer)return
    for(var i=0;i<colors;i++)if(dist(x-inkX(i),y-703)<42){sound('tap');return o.put(i)}
    for(i=0;i<slots;i++)if(dist(x-slotX(i),y-rowY(rows.length))<29&&known[i]===undefined)now[i]=-1
  }
  o.hint=function(){
    if(o.answer)return
    for(var i=0;i<slots;i++)if(known[i]===undefined){
      known[i]=now[i]=secret[i]
      return say('Odkryte miejsce '+(i+1)+'.')
    }
  }
  function peg(v,x,y,r){
    dot(x,y,r,inks[v])
    // Signs keep the colours apart without colour vision.
    txt(signs.charAt(v),x,y+1,r*.95,'rgba(17,29,57,.7)')
  }
  o.draw=function(){
    o.info='Próba  '+M.min(tries,rows.length+1)+' / '+tries
    box(172,86,680,564,fade,22)
    for(var k=0;k<tries;k++){
      var y=rowY(k),row=rows[k],current=k==rows.length&&!o.answer
      box(184,y-23,656,46,current?'rgba(255,207,80,.2)':'rgba(255,255,255,.05)',12)
      for(var i=0;i<slots;i++){
        var v=row?row[0][i]:current?now[i]:-1
        if(v>=0)peg(v,slotX(i),y,20)
        else dot(slotX(i),y,16,'rgba(255,255,255,.14)')
      }
      if(row){
        txt(row[1][0]+' na miejscu',598,y,20,mint)
        txt(row[1][1]+' obok',756,y,20,gold)
      }else if(current)txt('Wybierz kolory na dole',677,y,19)
    }
    if(o.answer){
      box(232,300,560,150,navy,20,gold)
      txt('Szyfr',512,332,26,gold)
      secret.forEach(function(v,i){peg(v,512+(i-(slots-1)/2)*76,392,30)})
    }
    seq(colors,function(i){peg(i,inkX(i),703,35)})
    btn(862,300,144,64,'Sprawdź',o.check,now.indexOf(-1)<0?gold:null)
    btn(862,380,144,58,'Wyczyść',function(){now=fresh()})
  }
}
