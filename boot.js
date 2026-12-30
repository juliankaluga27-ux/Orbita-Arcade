var background=null,backgroundIndex=-1,backgroundReady=false
var scriptLoads={}
var requestedRound=0
var loadMessage='',loadFailed=false

function gameScene(game){
  if(game==11)return 4
  if(game==27)return 1
  if([0,4,6,10].indexOf(game)>=0)return bg[game]
  return -1
}

function clearBackground(){
  background=null
  backgroundIndex=-1
  backgroundReady=false
}

function bundled(path){
  var node=document.getElementById('payload-'+path)
  return node?node.textContent:null
}

function loadBackdrop(n,done){
  if(n<0||backgroundReady&&backgroundIndex==n)return done()
  var image=new Image()
  background=image
  backgroundReady=false
  backgroundIndex=n
  image.onload=function(){
    if(background===image){backgroundReady=true;dirty=true}
    done()
  }
  image.onerror=function(){done()}
  image.src=bundled('assets/world'+n+'.jpg')||'assets/world'+n+'.jpg'
}

function loadScript(path,done){
  var waiting=scriptLoads[path]
  if(waiting){waiting.push(done);return}
  scriptLoads[path]=[done]
  var script=document.createElement('script')
  function finish(ok){
    var callbacks=scriptLoads[path]
    if(!callbacks)return
    delete scriptLoads[path]
    if(script.parentNode)script.parentNode.removeChild(script)
    callbacks.forEach(function(fn){fn(ok)})
  }
  script.onload=function(){finish(true)}
  script.onerror=function(){finish(false)}
  var source=bundled(path)
  if(source!==null)script.text=source
  else script.src=path
  document.head.appendChild(script)
  if(source!==null)finish(true)
}

function loadGame(i,done){
  if(games[i])return done(true)
  function game(){loadScript('games/'+i+'.js',function(ok){done(ok&&typeof games[i]=='function')})}
  // Chess and draughts share the engine; it loads only for them.
  function prepared(){if(i==15)loadEndgames(game);else game()}
  if((i==15||i==18)&&typeof orbitaEngine!='function')loadScript('engine.js',function(ok){
    if(!ok)return done(false)
    loadScript('stockfish.js',function(ok){if(ok)prepared();else done(false)})
  })
  else if(i==15)prepared()
  else game()
}

function loadRound(chessMenu){
  var game=id,n=++requestedRound
  loadMessage=names[game]
  loadFailed=false
  go('loading')
  var assets=chessMenu?2:3,success=true
  function ready(ok){
    if(n!=requestedRound||mode!='loading')return
    if(ok===false)success=false
    if(--assets)return
    if(!success){loadFailed=true;dirty=true;return}
    if(chessMenu)go('select')
    else startRound()
  }
  // Give the loading card one frame before parsing the chosen game script.
  setTimeout(function(){
    if(n!=requestedRound||mode!='loading')return
    loadGame(game,ready)
    loadIcons(ready)
    if(!chessMenu)loadBackdrop(gameScene(game),ready)
  },60)
}

function loadChessMenu(vertical){
  if(games[18])return chessSelect(vertical)
  if(!scriptLoads['games/18.js'])loadRound(true)
}

function paintLoading(){
  box(0,0,cv.width,cv.height,'#0c1729')
  txt(loadMessage,cv.width/2,cv.height*.42,47,white)
  txt(loadFailed?'Nie udało się otworzyć gry.':'Wczytuję…',cv.width/2,cv.height*.52,22,mint)
  btn(cv.width/2-110,cv.height*.64,220,60,'Wróć',function(){
    requestedRound++
    go(id<0||!isPublic(id)?'hacket':'home')
  })
}

var iconWaiters=[]
function loadIcons(done){
  if(loaded)return done()
  iconWaiters.push(done)
  if(iconWaiters.length>1)return
  function finish(ok){
    loaded=ok?1:0
    var callbacks=iconWaiters
    iconWaiters=[]
    dirty=true
    callbacks.forEach(function(fn){fn(ok)})
  }
  icons.onload=function(){finish(true)}
  icons.onerror=function(){finish(false)}
  icons.src=bundled('assets/icons.png')||'assets/icons.png'
}
loadIcons(function(){})
searchField.placeholder='Szukaj wśród '+publicGames.length+' gier'
firstLanguage()
setTimeout(function(){checkUpdate(false)},2500)
frame()
