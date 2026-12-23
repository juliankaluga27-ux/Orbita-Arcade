var titleTaps=0,lastTitleTap=0,tourPage=0
var episodeIndex=0,episodePlaying=false,episodeTime=0,episodeStarted=0
var episodeTitles=['Lisek i zagubiony lampion','Lisek i most po deszczu']
names.push('Wyspa Sprężyn','Ptak i rury','Kreska')
desc.push('Przytrzymaj kierunek i skacz. Sprężyny wybijają wysoko. Znajdź flagę na końcu wyspy.',
  'Dotknij, aby wzlecieć. Przeleć przez otwór między rurami. Zagraj na rekord.',
  'Dotknij ekranu, kiedy biała kreska znajdzie się w zielonym polu.')
scoreGames.push(30,31)

// Numbers 29-31 belong to Hacket. New public games follow them, so saved results keep their keys.
var publicGames=seq(29,function(i){return i}).concat([32,33])
function isPublic(i){return publicGames.indexOf(i)>=0}
names.push('Kolorowe fiolki','Cztery w rzędzie')
desc.push('Przelewaj kolory między fiolkami. Zbierz w każdej fiolce tylko jeden kolor.',
  'Wrzucaj żetony do kolumn. Ułóż cztery w linii poziomo, pionowo lub na skos, zanim zrobi to rywal.')
groups[32]=2
groups[33]=3
square[32]=square[33]=512
roundGames.push(33)

function hitOrbita(){
  var now=Date.now()
  if(now-lastTitleTap>2200)titleTaps=0
  lastTitleTap=now
  if(++titleTaps==7){
    titleTaps=0
    go('hacket')
  }
}

var hacketAdmin=false,hacketTaps=0,lastHacketTap=0
var helpTaps=0,lastHelpTap=0
function disableHacket(){
  hacketAdmin=false
  helpTaps=0
}
function hitHacket(){
  var now=Date.now()
  if(now-lastHacketTap>2200)hacketTaps=0
  lastHacketTap=now
  if(++hacketTaps!=4)return
  hacketTaps=0
  askOrbita('Wpisz kod','secret',function(code){
    if(code=='CaRlson56'){
      save.chessHintNext=true
      persist()
      say('Podpowiedzi w następnej partii lokalnej')
    }else if(code=='589(&&Admin'){
      hacketAdmin=true
      say('Kod przyjęty')
    }else say('Nieprawidłowy kod')
  })
}
function gameHelp(){
  if(g.online)return
  if(hacketAdmin){
    var now=Date.now()
    if(now-lastHelpTap>450)helpTaps=0
    lastHelpTap=now
    if(++helpTaps==3){disableHacket();dirty=true;return}
  }
  if(!g.freeChessHints)hints++
  g.hint()
  dirty=true
}
function hacketAdvance(){
  if(!hacketAdmin||g.online||mode!='play')return
  // Board-game overrides and the runner have game-specific controls.
  if(id==18||id==26)return
  if(isEndless())g.score++
  else end(true)
  dirty=true
}
document.addEventListener('visibilitychange',function(){
  if(document.hidden)disableHacket()
})

function openTour(){
  tourPage=0
  go('tour')
}

function startExtra(game){
  id=game
  D=L=0
  start()
}

function paintHacket(){
  var width=cv.width,height=cv.height,columns=portrait?1:2
  box(0,0,width,height,'#101d2e')
  btn(26,22,146,52,'‹ Gry',function(){go('home')})
  txt('Hacket',width/2,112,54,mint)
  if(notice)txt(notice,width/2,152,21,gold,'center',width-64)
  var cards=[
    ['Wyspa Sprężyn','Platformówka',function(){startExtra(29)}],
    ['Ptak i rury','Lot na rekord',function(){startExtra(30)}],
    ['Kreska','Gra na refleks',function(){startExtra(31)}],
    [episodeTitles[0],'Odcinek 1 · 2 min',function(){openEpisode(0)}],
    [episodeTitles[1],'Odcinek 2 · 2 min',function(){openEpisode(1)}]
  ]
  cards.forEach(function(card,i){
    var w=(width-64)/columns,x=32+i%columns*w,y=178+F(i/columns)*(portrait?137:144)
    box(x,y,w-12,112,'#213750',18)
    txt(card[0],x+24,y+40,28,white,'left',w-76)
    txt(card[1],x+24,y+75,19,mint,'left')
    arrow(x+w-45,y+53,0,gold,13)
    hit(x,y,w-12,112,card[2])
  })
}

var tour=[
  ['Wybierz grę','Przesuwaj palcem po liście. Na górze możesz wybrać gry Arcade, Logiczne albo Planszowe.'],
  ['Rozpocznij rundę','Dotknij gry. Wybierz dostępny tryb lub etap. Po naciśnięciu Graj aplikacja wczyta wybraną grę.'],
  ['Sterowanie i pauza','Sprawdź opis gry przed startem. W platformówkach trzymaj kierunek i naciśnij Skok drugim palcem. II otwiera pauzę.'],
  ['Graj w pionie lub w poziomie','Obróć iPada, żeby zmienić układ. Jeśli gra zapauzuje, stuknij Wznów. Pomoc w menu pozwala wrócić do przewodnika.']
]
function paintTour(){
  var width=cv.width,height=cv.height,step=tour[tourPage],y=height*.4,part=''
  box(0,0,width,height,'#101d2e')
  btn(26,22,162,52,'‹ Gry',function(){go('home')})
  txt('Oprowadzanie',width/2,height*.21,43,mint)
  txt(step[0],width/2,height*.33,31,white,'center',width-58)
  step[1].split(' ').forEach(function(word){
    if((part+word).length>(portrait?52:65)){
      txt(part,width/2,y,24,white);y+=36;part=''
    }
    part+=word+' '
  })
  txt(part,width/2,y,24,white)
  txt((tourPage+1)+' z '+tour.length,width/2,height*.7,22,mint)
  if(tourPage)btn(width/2-264,height*.79,247,62,'Wstecz',function(){tourPage--;dirty=true})
  btn(width/2+17,height*.79,247,62,tourPage==tour.length-1?'Gotowe':'Dalej',function(){
    if(tourPage==tour.length-1)go('home')
    else{tourPage++;dirty=true}
  },gold)
}

function openEpisode(index){
  id=-1
  var request=++requestedRound
  loadMessage=episodeTitles[index]
  loadFailed=false
  go('loading')
  loadScript('stories.js',function(ok){
    if(request!=requestedRound||mode!='loading')return
    if(!ok||typeof foxEpisodes=='undefined'){loadFailed=true;dirty=true;return}
    episodeIndex=index
    episodeTime=0
    episodeStarted=Date.now()
    episodePlaying=true
    go('episode')
  })
}

function paintEpisode(){
  var width=cv.width,height=cv.height
  var seconds=episodeTime+(episodePlaying?(Date.now()-episodeStarted)/1000:0)
  if(seconds>=120){seconds=120;episodeTime=120;episodePlaying=false}
  var stageWidth=width-48,stageHeight=stageWidth*.557
  var stageY=portrait?208:133
  box(0,0,width,height,'#101b2c')
  btn(25,19,144,50,'‹ Hacket',function(){episodePlaying=false;go('hacket')})
  txt(episodeTitles[episodeIndex],width/2,portrait?137:96,portrait?32:34,white)
  c.save()
  c.translate(24,stageY)
  c.scale(stageWidth/960,stageHeight/535)
  foxScene(episodeIndex,M.min(seconds,119.999))
  c.restore()
  var controlsY=stageY+stageHeight+36
  btn(25,controlsY,173,51,seconds==120?'Powtórz':episodePlaying?'Pauza':'Wznów',function(){
    if(seconds==120){episodeTime=0;episodeStarted=Date.now();episodePlaying=true}
    else if(episodePlaying){episodeTime=M.min(120,episodeTime+(Date.now()-episodeStarted)/1000);episodePlaying=false}
    else{episodeStarted=Date.now();episodePlaying=true}
    dirty=true
  },mint)
  var barX=216,barWidth=width-322
  box(barX,controlsY+22,barWidth,8,'#334b64',4)
  if(seconds>0)box(barX,controlsY+22,barWidth*seconds/120,8,gold,4)
  txt(F(seconds/60)+':'+('0'+F(seconds%60)).slice(-2),width-52,controlsY+27,20,white)
}

var orbitaDialog=null
function askOrbita(question,kind,done){
  if(orbitaDialog)return
  var cover=document.createElement('div')
  cover.className='orbit-dialog'
  var form=document.createElement('form')
  var label=document.createElement('label')
  label.textContent=question
  form.appendChild(label)
  var field=null
  if(kind=='code'||kind=='secret'){
    field=document.createElement('input')
    field.type='text'
    field.maxLength=kind=='code'?8:28
    field.autocapitalize=kind=='code'?'characters':'none'
    field.autocomplete='off'
    field.setAttribute('autocorrect','off')
    field.spellcheck=false
    field.required=true
    field.setAttribute('aria-label',kind=='code'?'Kod pokoju':'Kod Hacketu')
    field.placeholder=kind=='code'?'8 znaków':'Kod'
    if(kind=='code')field.pattern='[23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjklmnpqrstuvwxyz]{8}'
    form.appendChild(field)
  }
  var cancel=document.createElement('button'),ok=document.createElement('button')
  cancel.type='button'
  cancel.textContent='Anuluj'
  ok.type='submit'
  ok.textContent=kind=='code'?'Dołącz':kind=='secret'?'OK':'Opuść'
  form.appendChild(cancel)
  form.appendChild(ok)
  function close(value){
    document.body.removeChild(cover)
    orbitaDialog=null
    if(value!==null)done(value)
  }
  cancel.onclick=function(){close(null)}
  form.onsubmit=function(event){
    event.preventDefault()
    close(field?(kind=='code'?field.value.toUpperCase():field.value):true)
  }
  cover.appendChild(form)
  document.body.appendChild(cover)
  orbitaDialog=cover
  if(field)field.focus()
}
