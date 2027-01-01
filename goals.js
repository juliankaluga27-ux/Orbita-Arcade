// Achievements, statistics and first lessons of the big games. Everything is read from the saved progress.
// An achievement: Polish, English, target, and how much is done.
function sumOf(q){var n=0;for(var k in q||{})n+=+q[k]||0;return n}
function countOf(q,test){return Object.keys(q||{}).filter(function(k){return test(q[k])}).length}
var goalLists={
  87:[['Stań na podium','Finish on the podium',1,function(m){return countOf(m.place,function(v){return v<4})}],['Wygraj 3 różne tory','Win 3 different tracks',3,function(m){return countOf(m.place,function(v){return v==1})}],['Wygraj wszystkie 8 torów','Win all 8 tracks',8,function(m){return countOf(m.place,function(v){return v==1})}],['Miej 3 auta','Own 3 cars',3,function(m){return countOf(m.own,Boolean)}],['Ulepsz jedno auto do końca','Fully upgrade one car',15,function(m){return M.max.apply(null,(m.up||[]).map(sumOf).concat(0))}],['Ustaw rekord na 5 torach','Set a record on 5 tracks',5,function(m){return Object.keys(m.best||{}).length}]],
  88:[['Zrób 10 transakcji','Make 10 trades',10,function(m){return m.trades}],['Pokonaj 5 piratów','Defeat 5 pirates',5,function(m){return m.kills}],['Pokonaj 50 piratów','Defeat 50 pirates',50,function(m){return m.kills}],['Zbierz 5000 kredytów','Collect 5000 credits',5000,function(m){return m.cash}],['Kup 10 ulepszeń','Buy 10 upgrades',10,function(m){return sumOf(m.up)}],['Lataj przez 100 dni','Fly for 100 days',100,function(m){return m.day}]],
  90:[['Ukończ pierwszą jaskinię','Clear the first cave',1,function(m){return m.step}],['Zbierz całą drużynę','Gather the whole party',3,function(m){return (m.party||[]).length}],['Zdobądź 10. poziom','Reach level 10',10,function(m){return M.max.apply(null,(m.party||[]).map(function(q){return q.lv}).concat(0))}],['Ukończ 5 polowań','Complete 5 hunts',5,function(m){return Object.keys(m.done||{}).filter(function(k){return k.charAt(0)=='h'}).length}],['Miej 2000 monet','Have 2000 coins',2000,function(m){return m.gold}],['Ukończ całą historię','Finish the whole story',8,function(m){return m.step}]],
  91:[['Dojdź do 8. piętra','Reach floor 8',8,function(m){return m.best}],['Dojdź do 16. piętra','Reach floor 16',16,function(m){return m.best}],['Wygraj wyprawę','Win a journey',1,function(m){return sumOf(m.wins)}],['Wygraj każdą postacią','Win with every hero',3,function(m){return countOf(m.wins,Boolean)}],['Wygraj 5 razy','Win 5 times',5,function(m){return sumOf(m.wins)}]],
  93:[['60 mieszkańców','60 people',60,function(m){return m.best}],['300 mieszkańców','300 people',300,function(m){return m.best}],['1200 mieszkańców','1200 people',1200,function(m){return m.best}],['20 000 w budżecie','20,000 in the budget',20000,function(m){return m.cash}],['Zadowolenie 85% przy 200 mieszkańcach','Mood of 85% with 200 people',85,function(m){return m.pop>=200?m.mood:0}],['Zbuduj Wieżę Orbity','Build the Orbita Tower',1,function(m){return countOf(m.b,function(b){return b.k=='tower'})}]],
  94:[['Zarób 1000','Earn 1000',1000,function(m){return m.earned}],['Zarób 35 000','Earn 35,000',35000,function(m){return m.earned}],['Miej 5 pociągów','Own 5 trains',5,function(m){return (m.trains||[]).length}],['Miej 12 pociągów','Own 12 trains',12,function(m){return (m.trains||[]).length}],['Połóż 80 torów','Lay 80 tracks',80,function(m){return Object.keys(m.rail||{}).length}],['Dojedź do 1950 roku','Reach the year 1950',50,function(m){return F((m.day||0)/180)}]],
  95:[['Miej 3 miasta','Own 3 towns',3,function(m){return mineOf(m,'towns')}],['Miej 6 miast','Own 6 towns',6,function(m){return mineOf(m,'towns')}],['Zrób 5 odkryć','Make 5 discoveries',5,function(m){return m.players?Object.keys(m.players[0].tech).length:0}],['Zrób wszystkie odkrycia','Make every discovery',10,function(m){return m.players?Object.keys(m.players[0].tech).length:0}],['Wygraj grę z botami','Win against bots',1,function(m){return m.over&&!m.pair&&m.over.win===0?1:0}],['Wygraj z trudnymi botami','Win against hard bots',1,function(m){return m.over&&!m.pair&&m.level==2&&m.over.win===0?1:0}]],
  96:[['Wykonaj 3 zamówienia','Complete 3 orders',3,function(m){return m.order}],['Wykonaj 7 zamówień','Complete 7 orders',7,function(m){return m.order}],['Zbuduj 10 robotów','Build 10 robots',10,function(m){return (m.total||{}).robot}],['Dostarcz 500 wyrobów','Deliver 500 items',500,function(m){return sumOf(m.total)}],['Sprzedaj za 20 000','Sell for 20,000',20000,function(m){return m.sold}],['Wykonaj wszystkie 13 zamówień','Complete all 13 orders',13,function(m){return m.order}]],
  97:[['Wygraj bitwę','Win a battle',1,function(m){return m.wins}],['Wygraj 10 bitew','Win 10 battles',10,function(m){return m.wins}],['Zniszcz 50 czołgów','Destroy 50 tanks',50,function(m){return m.hits}],['Zbierz 25 bonusów','Collect 25 bonuses',25,function(m){return m.bonus}],['Wygraj na każdej mapie','Win on every map',6,function(m){return countOf(m.maps,Boolean)}]],
  98:[['Zgadnij 5 haseł','Guess 5 words',5,function(m){return m.right}],['Zgadnij 40 haseł','Guess 40 words',40,function(m){return m.right}],['Zgadnij 5 haseł z rzędu','Guess 5 words in a row',5,function(m){return m.bestRow}],['Narysuj 10 haseł','Draw 10 words',10,function(m){return m.drawn}],['Zdobądź 400 punktów w grze','Score 400 points in one game',400,function(m){return m.best}]],
  99:[['Przeleć 1. sektor','Cross sector 1',1,function(m){return m.best}],['Przeleć 5 sektorów','Cross 5 sectors',5,function(m){return m.best}],['Przeleć 10 sektorów','Cross 10 sectors',10,function(m){return m.best}],['Wykonaj 100 poleceń','Complete 100 orders',100,function(m){return m.done}],['Przeleć sektor bez błędu','Cross a sector without a mistake',1,function(m){return m.clean}]]}
function starGoals(i){return [['Zdobądź 10 gwiazdek','Collect 10 stars',10,function(){return total(i)}],['Zdobądź 45 gwiazdek','Collect 45 stars',45,function(){return total(i)}],['Zdobądź wszystkie gwiazdki','Collect every star',30*levelPacks(i).length,function(){return total(i)}]]}
function mineOf(m,k){return (m[k]||[]).filter(function(q){return q.p===0}).length}
goalLists[89]=starGoals(89)
goalLists[92]=starGoals(92)
var goalGames=Object.keys(goalLists).map(Number)
function savedBig(i){try{return JSON.parse(localStorage.getItem('orbitaBig'+i)||'null')||{}}catch(ignore){return {}}}
function goalState(i){
  var data=savedBig(i),had=save.goals&&save.goals[i]||{}
  return goalLists[i].map(function(q,n){var v=0;try{v=+q[3](data)||0}catch(ignore){}return {text:english()?q[1]:q[0],to:q[2],now:had[n]?q[2]:limit(v,0,q[2]),done:!!had[n]||v>=q[2]}})
}
// Reached achievements stay, also after a new game.
function checkGoals(i,quiet){
  if(!goalLists[i])return 0
  var had=(save.goals=save.goals||{})[i]=save.goals[i]||{},n=0,news=null
  goalState(i).forEach(function(q,k){if(q.done){n++;if(!had[k]){had[k]=1;news=q.text}}})
  if(news){persist();if(!quiet){say((english()?'Achievement: ':'Osiągnięcie: ')+news);sound('win')}}
  return n
}
function playTime(i){var s=save.stats&&save.stats[i]||[0,0],m=F(s[1]/60);return m<60?m+' min':F(m/60)+' h '+m%60+' min'}
function playCount(i){return save.stats&&save.stats[i]?save.stats[i][0]:0}

var startOnly=startRound
startRound=function(){
  startOnly.apply(null,arguments)
  if(!isPublic(id))return
  var q=(save.stats=save.stats||{})[id]=save.stats[id]||[0,0]
  q[0]++
  checkGoals(id,true)
}
// Time is counted in steps of five seconds of real play.
setInterval(function(){
  if(mode!='play'||!isPublic(id)||document.hidden)return
  var q=(save.stats=save.stats||{})[id]=save.stats[id]||[0,0]
  q[1]+=5
  if(q[1]%15==0){persist();checkGoals(id)}
},5000)

// The achievements screen: all big games, or one of them.
var goalGame=null
function openGoals(i){goalGame=i===undefined?null:i;if(i!==undefined)checkGoals(i,true);go('goals')}
function goalButton(){
  if(!goalLists[id])return
  var s=goalState(id),n=s.filter(function(q){return q.done}).length
  function open(){openGoals(id)}
  if(portrait)btn(520,22,222,59,(english()?'Goals ':'Cele ')+n+' / '+s.length,open);else btn(805,23,190,55,(english()?'Goals ':'Cele ')+n+' / '+s.length,open)
}
function paintGoals(){
  var W=cv.width,H=cv.height,back=goalGame
  box(0,0,W,H,grad(0,H,'#182f49','#0d192d'))
  btn(20,20,170,58,back===null?'‹  Menu':'‹  Wróć',function(){if(back===null)go('home');else{id=back;go('select')}})
  if(goalGame===null){
    txt('Osiągnięcia',W/2+70,50,38,gold,'center',W-320)
    var list=goalGames.filter(isPublic),cols=portrait?2:3,w=(W-40)/cols,h=M.min(160,(H-110)/M.ceil(list.length/cols))
    list.forEach(function(i,k){
      var x=20+k%cols*w,y=100+F(k/cols)*h,s=goalState(i),n=s.filter(function(q){return q.done}).length
      box(x+5,y,w-10,h-10,'#1f324d',16,n==s.length?gold:'rgba(255,255,255,.14)')
      badge(i,x+54,y+h/2-5,64)
      txt(names[i],x+96,y+h*.24,portrait?21:19,white,'left',w-112)
      txt(n+' / '+s.length,x+96,y+h*.47,19,gold,'left');txt(playTime(i),x+w-18,y+h*.47,16,'#9fb4d0','right')
      box(x+96,y+h*.64,w-116,11,'rgba(0,0,0,.4)',5);if(n)box(x+96,y+h*.64,M.max(11,(w-116)*n/s.length),11,mint,5)
      hit(x+5,y,w-10,h-10,function(){goalGame=i;checkGoals(i,true);dirty=true})
    })
    return
  }
  var i=goalGame,s=goalState(i),top=portrait?270:210,h=M.min(104,(H-top-100)/s.length),x=portrait?30:140,w=W-2*x
  badge(i,portrait?98:210,portrait?170:140,100)
  txt(names[i],portrait?170:290,portrait?146:118,36,gold,'left',W-340)
  txt((english()?'Games played: ':'Rozegrane gry: ')+playCount(i)+(english()?'     Time: ':'     Czas: ')+playTime(i),portrait?170:290,portrait?194:164,22,'#c9d6ea','left',W-340)
  s.forEach(function(q,k){
    var y=top+k*h
    box(x,y,w,h-10,q.done?'#23563f':'#1f324d',14,q.done?mint:'rgba(255,255,255,.14)')
    txt(q.done?'★':'☆',x+40,y+(h-10)/2,38,q.done?gold:'#6f88a6')
    txt(q.text,x+78,y+(h-10)*(q.done?.5:.35),24,white,'left',w-230);txt(q.done?'':R(q.now)+' / '+q.to,x+w-20,y+(h-10)*.35,20,gold,'right',130)
    if(!q.done){box(x+78,y+(h-10)*.66,w-98,10,'rgba(0,0,0,.4)',5);if(q.now>0)box(x+78,y+(h-10)*.66,M.max(10,(w-98)*q.now/q.to),10,mint,5)}
  })
  btn(W/2-190,H-84,380,60,'Wszystkie osiągnięcia',function(){goalGame=null})
}

// First lessons: short steps that go away when the player does them. Each has a test on g.probe().
function placed(p,k,n){return countOf(p.me.b,function(b){return b.k==k})>=n}
var lessons={
  87:[['Wybierz tor i dotknij „Wyścig”.','Choose a track and tap "Race".',function(p){return p.view=='race'}],['Trzymaj lewą albo prawą stronę ekranu, żeby skręcać.','Hold the left or right side of the screen to steer.',function(p){return p.race&&p.race.time>150}],['Na prostej przytrzymaj TURBO.','Hold TURBO on a straight.',function(p){return p.race&&p.race.boosting}],['Za monety ulepsz auto w garażu.','Spend coins on your car in the garage.',function(p){return sumOf(p.me.up.map(sumOf))>0}]],
  88:[['Kup towar z zieloną ceną.','Buy goods with a green price.',function(p){return p.load()>0}],['Dotknij „Startuj”.','Tap "Take off".',function(p){return p.view=='space'}],['Leć do złotego znaku, a przy stacji dotknij „Dokuj”.','Fly to the gold sign and tap "Dock" near the station.',function(p){return p.view=='station'&&p.me.day>1}],['Sprzedaj towar tam, gdzie cena jest czerwona.','Sell where the price is red.',function(p){return p.view=='station'&&!p.load()}]],
  89:[['Znajdź klucz w kolorze drzwi. Podpowiedź pokaże drogę.','Find the key in the colour of the door. A hint shows the way.',function(p){return p.keys.some(function(q){return q.got})}],['Otwórz drzwi, podchodząc do nich.','Walk up to the door to open it.',function(p){return countOf(p.doors,function(d){return d.open})>0}]],
  90:[['Dotykaj mapy, żeby iść. Złota strzałka pokazuje cel.','Tap the map to walk. The gold arrow shows the goal.',function(p){return p.view=='fight'||p.view=='cave'}],['Dotknij „Atak”, a potem wybierz przeciwnika.','Tap "Attack", then choose an enemy.',function(p){return p.me.party[0].lv>1}],['W mieście odpocznij i kup lepszy ekwipunek.','Rest in a town and buy better gear.',function(p){return p.me.party.some(function(q){return q.wp||q.ar})}]],
  91:[['Wybierz bohatera.','Choose a hero.',function(p){return !!p.run}],['Dotknij złotego pola na dole mapy.','Tap a gold place at the bottom of the map.',function(p){return p.view=='fight'}],['Zagrywaj karty za energię. Osłona chroni przed atakiem z ikony nad wrogiem.','Play cards for energy. Guard stops the attack shown above the enemy.',function(p){return p.view=='reward'}],['Dodaj kartę do talii albo ją pomiń.','Add a card to your deck or skip it.',function(p){return p.run&&p.view!='reward'}]],
  93:[['Wybierz „Droga” i narysuj ulicę palcem.','Choose "Road" and draw a street.',function(p){return placed(p,'road',5)}],['Postaw przy drodze elektrownię.','Put a power plant next to the road.',function(p){return placed(p,'coal',1)||placed(p,'wind',1)}],['Dodaj wieżę wodną.','Add a water tower.',function(p){return placed(p,'water',1)}],['Zbuduj przy drodze 3 pola domów.','Build 3 fields of homes by the road.',function(p){return placed(p,'home',3)}],['Ludzie potrzebują pracy: postaw przemysł albo sklepy.','People need jobs: add industry or shops.',function(p){return placed(p,'work',1)||placed(p,'shop',1)}]],
  94:[['Wybierz „Tor” i połącz palcem dwa bliskie miasta.','Choose "Track" and join two nearby towns.',function(p){return Object.keys(p.me.rail).length>2}],['Dotknij „Nowy pociąg”, potem obu miast.','Tap "New train", then both towns.',function(p){return p.me.trains.length>0}],['Poczekaj, aż pociąg dowiezie ładunek.','Wait until the train delivers its load.',function(p){return p.me.earned>0}]],
  95:[['Wybierz rywali i zacznij grę.','Choose rivals and start.',function(p){return p.view!='new'&&p.me}],['Dotknij „Badania” i wybierz odkrycie.','Tap "Research" and choose a discovery.',function(p){return p.me&&(p.me.players[0].aim||Object.keys(p.me.players[0].tech).length)}],['Dotknij swojego miasta i zbuduj osadników.','Tap your town and build settlers.',function(p){return p.me&&(mineOf(p.me,'towns')>1||p.me.units.some(function(u){return u.p===0&&u.k=='settler'}))}],['Odejdź osadnikami na 3 pola i załóż miasto.','Move the settlers 3 fields away and found a town.',function(p){return p.me&&mineOf(p.me,'towns')>1}]],
  96:[['Wybierz „Wiertnica” i postaw ją na szarej rudzie.','Choose "Drill" and put it on grey ore.',function(p){return placed(p,'drill',1)}],['Wybierz „Taśma” i narysuj drogę od wiertnicy do centrali.','Choose "Belt" and draw a way from the drill to the hub.',function(p){return sumOf(p.me.total)>0}],['Dostarcz rudę z zamówienia. Nowe maszyny otworzą się same.','Deliver the ordered ore. New machines open by themselves.',function(p){return p.me.order>0}]]}
function lessonBanner(){
  var list=lessons[id]
  if(mode!='play'||!list||g.online||!g.probe)return
  var all=save.lessons=save.lessons||{},n=all[id]||0,p=g.probe()
  while(n<list.length){var ok=false;try{ok=list[n][2](p)}catch(ignore){}if(!ok)break;n++}
  if(n!=(all[id]||0)){all[id]=n;persist()}
  // A notice of the game goes first.
  if(n>=list.length||notice)return
  transform(1,0,0,0)
  var text=(n+1)+'. '+list[n][english()?1:0],W=cv.width,w=portrait?730:760,x=(W-w)/2,h=portrait?74:50,y=portrait?132:78
  if(portrait&&!full()&&!phonePads())y=cv.height-h-8
  box(x,y,w,h,'rgba(16,58,52,.94)',16,mint)
  lines2(text,x+22,y,w-96,h)
  box(x+w-58,y+h/2-20,44,40,'rgba(255,255,255,.14)',10);txt('✕',x+w-36,y+h/2+1,22)
  hit(x+w-70,y,70,h,function(){all[id]=99;persist()})
}
function lines2(s,x,y,w,h){
  var size=portrait?22:20
  c.font='bold '+size+'px "Avenir Next",Arial,"DejaVu Sans",sans-serif'
  if(c.measureText(s).width<=w)return txt(s,x,y+h/2+1,size,white,'left',w)
  var words=s.split(' '),a=''
  while(words.length&&c.measureText(a+words[0]).width<w*(portrait?1:.99))a+=words.shift()+' '
  if(!portrait)return txt(s,x,y+h/2+1,size,white,'left',w)
  txt(a,x,y+h*.32,size,white,'left',w);txt(words.join(' '),x,y+h*.72,size,white,'left',w)
}
var paintAll=paint
paint=function(){
  if(mode=='goals'){transform(1,0,0,0);collect=false;side=[];buttons=[];dirty=false;paintGoals();placeSearch();return}
  paintAll()
  if(mode=='select'){transform(1,0,0,0);goalButton()}
  lessonBanner()
}

// Screens appear softly. Slow devices skip it.
var screenSince=0,goBefore=go,paintBefore=paint
go=function(m){if(m!=mode)screenSince=Date.now();return goBefore.apply(this,arguments)}
paint=function(){
  paintBefore.apply(this,arguments)
  var left=1-(Date.now()-screenSince)/180
  if(left>0&&left<=1&&!economy()){box(0,0,cv.width,cv.height,'rgba(12,23,41,'+left*.7+')');dirty=true}
}
