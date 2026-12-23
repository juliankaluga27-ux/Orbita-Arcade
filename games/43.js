games[43]=function(o){
  // Item: [id, kind, x, y, size, colour or text]. Goal: tap, seq, drag [what, where], away, hold, wait, count.
  var set=[
    ['Dotknij największej kropki.',[['a','o',300,400,60,red],['b','o',520,400,95,mint],['c','o',740,400,40,gold]],{tap:'b'},'Tu nie ma haczyka. Jeszcze.'],
    ['Ile jest kwadratów? Dotknij odpowiedzi.',[['x','b',330,320,50,red],['x','o',450,320,50,mint],['x','b',570,320,50,gold],['x','b',690,320,50,'#5b9dff'],['2','t',360,540,56,'2'],['3','t',512,540,56,'3'],['4','t',664,540,56,'4']],{tap:'3'},'Kółko nie jest kwadratem.'],
    ['Schowaj słońce.',[['sun','sun',350,350,62],['cloud','cloud',690,480,90]],{drag:['cloud','sun']},'Chmurę da się przesunąć.'],
    ['Dotknij liczb od najmniejszej do największej.',[['9','t',330,360,60,'9'],['1','t',560,300,96,'1'],['5','t',720,480,42,'5']],{seq:['1','5','9']},'Rozmiar cyfry nie ma znaczenia.'],
    ['Obudź sowę.',[['owl','owl',512,410,100]],{count:['owl',5]},'Jedno dotknięcie to za mało.'],
    ['Nie dotykaj niczego.',[['a','b',512,410,95,red],['t','t',512,410,28,'DOTKNIJ']],{wait:4},'Naprawdę poczekaj.'],
    ['Gdzie jest zielone kółko?',[['r','o',512,410,105,red],['g','o',512,410,60,'#5ccc62',1]],{tap:'g',cover:'r'},'Coś je zasłania.'],
    ['Zgaś świeczkę.',[['candle','candle',512,430,100]],{hold:'candle'},'Przyciśnij knot na dłużej.'],
    ['Dotknij słowa CZERWONY.',[['a','t',340,350,44,'ZIELONY',red],['b','t',670,350,44,'CZERWONY','#5ccc62'],['c','t',512,500,44,'NIEBIESKI',gold]],{tap:'b'},'Czytaj słowa, nie kolory.'],
    ['Nakarm rybkę.',[['fish','fish',680,450,90],['bread','b',330,350,38,'#d9a25a']],{drag:['bread','fish']},'Okruszek trzeba podać.'],
    ['Co jest cięższe: kilogram piór czy kilogram kamieni?',[['a','t',330,400,38,'Pióra'],['b','t',690,400,38,'Kamienie'],['c','t',512,540,38,'Tyle samo']],{tap:'c'},'Kilogram to kilogram.'],
    ['Dotknij piątej kropki od lewej.',[['1','o',240,400,36,mint],['2','o',345,400,36,mint],['3','o',450,400,36,mint],['5','o',760,400,36,mint],['4','o',610,480,36,mint]],{tap:'5'},'Policz też tę niżej.'],
    ['Zrób z tego 10.',[['1','t',400,420,130,'1'],['0','o',760,300,52,white]],{drag:['0',[530,425]]},'Kółko wygląda jak zero.'],
    ['Znajdź coś, co nie pasuje.',[['a','t',300,340,52,'pies'],['b','t',512,340,52,'kot'],['c','t',724,340,52,'koń'],['d','t',400,490,52,'stół'],['e','t',624,490,52,'krowa']],{tap:'d'},'Które nie jest zwierzęciem?'],
    ['Dotknij słowa „pytania”.',[['a','t',512,430,34,'Tu go nie ma. Rozejrzyj się wyżej.']],{title:1},'Spójrz na tytuł nad zagadką.'],
    ['Pod którym pudełkiem jest gwiazda?',[['s','star',690,430,38],['a','b',334,430,72,'#a06a3c'],['b','b',512,430,72,'#a06a3c'],['c','b',690,430,72,'#a06a3c']],{away:'c'},'Pudełka można odsunąć.'],
    ['Dotknij parzystych liczb rosnąco.',[['7','t',300,350,58,'7'],['4','t',460,480,58,'4'],['2','t',620,330,58,'2'],['8','t',740,490,58,'8'],['3','t',330,540,58,'3']],{seq:['2','4','8']},'Parzyste to 2, 4 i 8.'],
    ['Pomóż kurczakowi wyjść z jajka.',[['egg','egg',512,420,100]],{count:['egg',7]},'Pukaj w skorupkę kilka razy.'],
    ['Który pociąg przyjedzie pierwszy: ten o 9:45 czy za kwadrans dziesiąta?',[['a','t',330,420,36,'O 9:45'],['b','t',690,420,36,'Za kwadrans 10'],['c','t',512,540,36,'Jednocześnie']],{tap:'c'},'Za kwadrans dziesiąta to 9:45.'],
    ['Ile palców widzisz na dwóch dłoniach, gdy jeden zegnę?',[['a','t',330,430,60,'8'],['b','t',512,430,60,'9'],['c','t',694,430,60,'10']],{tap:'b'},'Zgiętego palca nie licz.'],
    ['Mama Oli ma trzy córki: Ania, Basia i…?',[['a','t',330,400,44,'Celina'],['b','t',512,520,44,'Ola'],['c','t',694,400,44,'Dorota']],{tap:'b'},'Przeczytaj początek jeszcze raz.'],
    ['Dotknij tego, czego jest najmniej.',[['x','o',290,330,34,red],['x','o',400,330,34,red],['x','b',510,330,34,mint],['x','b',620,330,34,mint],['s','star',730,330,36],['x','o',345,470,34,red],['x','b',565,470,34,mint],['s2','star',690,470,36],['h','t',455,560,26,'to pytanie']],{tap:'h'},'Pytanie jest tylko jedno.'],
    ['Zrób noc.',[['sun','sun',512,330,66],['hill','b',512,640,190,'#3a7d56']],{away:'sun',far:230},'Słońce zachodzi, kiedy zejdzie z miejsca.'],
    ['Ile to jest 2 + 2 × 2?',[['a','t',330,430,60,'8'],['b','t',512,430,60,'6'],['c','t',694,430,60,'4']],{tap:'b'},'Najpierw mnożenie.'],
    ['Dotknij niebieskiego, potem czerwonego, potem znowu niebieskiego.',[['r','o',360,420,80,red],['b','o',664,420,80,'#5b9dff']],{seq:['b','r','b']},'Trzy dotknięcia po kolei.'],
    ['Zegar stoi. Uruchom go.',[['clock','clock',430,400,100],['bat','b',780,540,30,gold]],{drag:['bat','clock']},'Potrzebuje baterii.'],
    ['Który miesiąc ma 28 dni?',[['a','t',330,400,42,'Luty'],['b','t',694,400,42,'Maj'],['c','t',512,520,42,'Wszystkie']],{tap:'c'},'Każdy miesiąc ma co najmniej 28 dni.'],
    ['Połącz dwie połówki w całość.',[['l','t',300,430,110,'('],['r','t',730,430,110,')']],{drag:['l',[690,430]],or:['r',[340,430]]},'Zsuń nawiasy, aż będzie z nich kółko.'],
    ['Wyścig: wyprzedzasz drugiego. Na którym jesteś miejscu?',[['a','t',330,430,54,'1'],['b','t',512,430,54,'2'],['c','t',694,430,54,'3']],{tap:'b'},'Zajmujesz miejsce tego, kogo wyprzedzasz.'],
    ['Skończ grę cierpliwie. Trzymaj guzik.',[['btn','o',512,420,95,red],['t','t',512,420,28,'TRZYMAJ']],{hold:'btn',long:4},'Nie puszczaj przez cztery sekundy.'],
    // Czwarta paczka
    ['Dotknij najmniejszej liczby.',[['a','t',320,400,110,'2'],['b','t',540,400,40,'12'],['c','t',720,400,70,'7']],{tap:'a'},'Liczy się wartość, nie wielkość znaków.'],
    ['Podlej kwiatek.',[['pot','b',660,560,46,'#b5623c'],['leaf','o',660,470,40,'#5ccc62'],['drop','o',340,320,30,'#5bc8ff']],{drag:['drop','leaf']},'Kropla jest niebieska.'],
    ['Bat i piłka kosztują 11 zł. Bat jest o 10 zł droższy. Ile kosztuje piłka?',[['a','t',330,430,46,'1 zł'],['b','t',512,430,46,'50 gr'],['c','t',694,430,46,'10 zł']],{tap:'b'},'10,50 zł i 50 gr to razem 11 zł.'],
    ['Dotknij kółek od najciemniejszego.',[['b','o',330,400,60,'#7f8aa5'],['a','o',520,480,60,'#3b4461'],['c','o',710,400,60,'#dbe3f3']],{seq:['a','b','c']},'Od ciemnego do jasnego.'],
    ['Zbuduj wieżę: połóż mały klocek na dużym.',[['big','b',600,590,80,'#3c82c6'],['small','b',300,360,42,gold]],{drag:['small',[600,470]]},'Przeciągnij go nad duży klocek.'],
    ['Co zawsze idzie, a nigdy nie dochodzi?',[['a','t',330,420,44,'Kot'],['b','t',694,420,44,'Czas'],['c','t',512,530,44,'Pociąg']],{tap:'b'},'Mierzy go zegar.'],
    ['Znajdź ukryty kwadrat.',[['s','b',512,430,44,'#5ccc62'],['x1','o',512,430,120,'#5b9dff']],{away:'x1'},'Koło coś przykrywa.'],
    ['Ile trójek jest w liczbie 3133?',[['a','t',330,430,60,'2'],['b','t',512,430,60,'3'],['c','t',694,430,60,'4']],{tap:'b'},'Policz cyfry po kolei.'],
    ['Zapukaj trzy razy do drzwi.',[['door','b',512,450,110,'#8a5a34'],['knob','o',585,460,11,gold]],{count:['door',3]},'Puk, puk, puk.'],
    ['Nie dotykaj ekranu przez sześć sekund. Nawet jeśli kusi.',[['a','star',360,420,60],['b','star',512,480,60],['c','star',664,420,60]],{wait:6},'Gwiazdki tylko udają nagrodę.']
  ][D*10+L]
  var goal=set[2],items=set[1].map(function(q){return {id:q[0],kind:q[1],x:q[2],y:q[3],hx:q[2],hy:q[3],s:q[4],v:q[5],ink:q[6]}})
  var drag=null,progress=0,held=0,holding=false,shake=0,done=0
  o.lives=3
  o.live=true
  o.goal=goal
  o.items=items
  var movable=[]
  if(goal.drag)movable.push(goal.drag[0])
  if(goal.or)movable.push(goal.or[0])
  if(goal.away)movable.push(goal.away)
  if(goal.cover)movable.push(goal.cover)
  // Boxes in a guessing puzzle all move, so the layout does not betray the answer.
  if(goal.away=='c')movable.push('a','b')
  function find(id){return items.filter(function(q){return q.id==id})[0]}
  function half(q){return q.kind=='t'?[M.max(40,q.v.length*q.s*.32),M.max(34,q.s*.6)]:[q.s,q.s]}
  function at(x,y){
    for(var i=items.length-1;i>=0;i--){
      var h=half(items[i])
      if(items[i].id!='t'&&A(x-items[i].x)<h[0]&&A(y-items[i].y)<h[1])return items[i]
    }
    return null
  }
  function solved(){if(!done){done=16;holding=false;burst(512,400)}}
  function wrong(){
    shake=12
    sound('lose')
    if(--o.lives<=0)return end(false)
    o.penalty=M.min(2,(o.penalty||0)+1)
    say('Nie tym razem. Pomyśl jeszcze raz.')
  }
  function tap(q){
    if(goal.title)return q?wrong():0
    if(goal.wait){held=0;return wrong()}
    if(!q||q.id=='x'&&!goal.tap)return
    if(goal.tap)return q.id==goal.tap?solved():q.id==goal.cover?0:wrong()
    if(goal.seq){
      if(q.id!=goal.seq[progress]){progress=0;return wrong()}
      sound('point')
      if(++progress==goal.seq.length)solved()
    }
    if(goal.count&&q.id==goal.count[0]){sound('point');if(++progress>=goal.count[1])solved()}
  }
  function check(q){
    ;[goal.drag,goal.or].forEach(function(z){
      if(!z||z[0]!=q.id)return
      var to=typeof z[1]=='string'?find(z[1]):{x:z[1][0],y:z[1][1]}
      if(dist(q.x-to.x,q.y-to.y)<85)solved()
    })
    if(goal.away==q.id&&dist(q.x-q.hx,q.y-q.hy)>(goal.far||120))solved()
  }
  o.input=function(t,x,y){
    if(done)return
    if(!t){
      if(goal.title&&y>88&&y<232)return solved()
      var q=at(x,y)
      if(q&&movable.indexOf(q.id)>=0){drag={q:q,dx:q.x-x,dy:q.y-y,sx:x,sy:y};return}
      if(goal.hold){holding=!!q&&q.id==goal.hold;held=0;return}
      return tap(q)
    }
    if(drag){
      drag.q.x=limit(x+drag.dx,170,854)
      drag.q.y=limit(y+drag.dy,250,720)
      if(t==2){
        q=drag.q
        var moved=dist(x-drag.sx,y-drag.sy)
        drag=null
        if(goal.away=='c'&&q.id!='c'&&moved>90)return wrong()
        check(q)
        if(moved<9&&goal.tap)tap(q)
      }
    }
    if(t==2)holding=false
  }
  o.cancelInput=function(){drag=null;holding=false}
  o.step=function(){
    if(shake)shake--
    if(done){if(!--done)end(true);return}
    if(goal.wait){if(++held>=goal.wait*30)solved()}
    if(goal.hold&&holding&&++held>=(goal.long||1.5)*30)solved()
  }
  o.hint=function(){say(set[3])}
  function paintItem(q){
    var x=q.x,y=q.y,s=q.s,i
    if(q.kind=='o')dot(x,y,s,q.v)
    if(q.kind=='b')box(x-s,y-s,s*2,s*2,q.v,s*.2,'rgba(255,255,255,.4)')
    if(q.kind=='t')txt(q.v,x,y,s,q.ink||white,'center',620)
    if(q.kind=='star')sprite(14,x,y,s*2)
    if(q.kind=='sun'){for(i=0;i<10;i++)line(x,y,x+cos(i*TA/10)*s*1.5,y+sin(i*TA/10)*s*1.5,gold,8);dot(x,y,s,gold)}
    if(q.kind=='cloud'){dot(x-s*.6,y+8,s*.55,'#dbe6f3');dot(x,y-10,s*.75,'#dbe6f3');dot(x+s*.62,y+8,s*.55,'#dbe6f3')}
    if(q.kind=='owl'){
      box(x-s*.7,y-s*.8,s*1.4,s*1.7,'#8a6546',s*.6)
      for(i=-1;i<2;i+=2){
        dot(x+i*s*.32,y-s*.3,s*.27,'#f6e8cf')
        if(progress>2||done)dot(x+i*s*.32,y-s*.3,s*.12,navy);else line(x+i*s*.32-18,y-s*.3,x+i*s*.32+18,y-s*.3,navy,5)
      }
      arrow(x,y-s*.02,PI/2,gold,12)
    }
    if(q.kind=='candle'){
      box(x-30,y-40,60,130,'#f1e6d0',8);line(x,y-40,x,y-58,navy,5)
      if(!done){dot(x,y-82,24-M.min(16,held*.4),'#ff9f4a');dot(x,y-76,12-M.min(9,held*.2),gold)}
    }
    if(q.kind=='fish'){dot(x,y,s*.6,'#ff9f4a');arrow(x+s*.8,y,PI,'#ff9f4a',s*.4);dot(x-s*.3,y-10,8,white);dot(x-s*.3,y-10,4,navy)}
    if(q.kind=='egg'){
      box(x-s*.6,y-s*.8,s*1.2,s*1.6,'#fff4dc',s*.6)
      for(i=0;i<progress;i++)line(x-50+i*15,y-10+i%2*22,x-35+i*15,y+12-i%2*22,'#9b7a50',4)
      if(done){dot(x,y-10,40,gold);dot(x-12,y-18,5,navy);dot(x+12,y-18,5,navy)}
    }
    if(q.kind=='clock'){dot(x,y,s,white);dot(x,y,s-10,'#24365a');var w=done?done*.5:1;line(x,y,x+sin(w)*60,y-cos(w)*60,white,6);line(x,y,x+40,y,gold,7)}
  }
  o.draw=function(){
    o.info='♥ '+o.lives
    var shift=shake?sin(shake*2)*9:0
    c.save()
    c.translate(shift,0)
    if(goal.away=='sun'&&done)box(0,72,1024,696,'rgba(4,6,24,.6)')
    box(150,92,724,132,fade,24,mint)
    var part='',y=set[0].length>44?138:158
    set[0].split(' ').forEach(function(q){
      if((part+q).length>44){txt(part,512,y,28,gold,'center',690);part='';y+=40}
      part+=q+' '
    })
    txt(part,512,y,28,gold,'center',690)
    items.forEach(function(q){paintItem(q)})
    if(goal.hold&&holding)box(382,620,260*M.min(1,held/((goal.long||1.5)*30)),14,mint,6)
    if(done)txt('Brawo!',512,690,46,mint)
    c.restore()
  }
}
