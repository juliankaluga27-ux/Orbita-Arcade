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

// Scripts that some games share. Each one loads once, before the game itself.
var sharedScripts={15:['engine.js','stockfish.js'],18:['engine.js','stockfish.js'],72:['cards.js'],73:['cards.js'],74:['words.js'],75:['words.js'],85:['words.js','clues.js'],86:['clues.js'],84:['games/18.js'],87:['big.js','space3d.js'],88:['big.js','space3d.js'],89:['big.js','space3d.js'],90:['big.js'],91:['big.js'],92:['big.js'],93:['big.js'],94:['big.js'],95:['big.js'],96:['big.js'],97:['big.js'],98:['big.js'],99:['big.js']},loadedScripts={}
function gameReady(i){return !!games[i]&&(sharedScripts[i]||[]).every(function(path){return loadedScripts[path]})}
function loadGame(i,done){
  if(gameReady(i))return done(true)
  var list=(sharedScripts[i]||[]).concat('games/'+i+'.js').filter(function(path){return !loadedScripts[path]})
  function next(){
    if(!list.length)return done(typeof games[i]=='function')
    if(i==15&&list.length==1)return loadEndgames(one)
    one()
  }
  function one(){
    var path=list.shift()
    loadScript(path,function(ok){
      if(!ok)return done(false)
      loadedScripts[path]=true
      next()
    })
  }
  next()
}

function loadRound(chessMenu){
  if(!menuReady)return whenReady(function(){loadRound(chessMenu)})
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
  if(gameReady(18))return chessSelect(vertical)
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
// The menu appears first. Online play and the parts that only a chosen game needs follow it.
var menuReady=false,menuWaiters=[]
function whenReady(fn){if(menuReady)fn();else menuWaiters.push(fn)}
function loadRest(){
  loadScript('online.js',function(ok){
    loadScript('kid.js',function(fine){
      if(!ok||!fine)return setTimeout(loadRest,1500)
      menuReady=true
      var list=menuWaiters
      menuWaiters=[]
      list.forEach(function(fn){fn()})
      dirty=true
      setTimeout(startSync,1500)
      setTimeout(function(){loadIcons(function(){})},400)
    })
  })
}
menuIcons.onload=function(){cardCache={};dirty=true}
menuIcons.src=bundled('assets/menu.png')||'assets/menu.png'
searchField.placeholder='Szukaj wśród '+publicGames.length+' gier'
firstLanguage()
frame()
setTimeout(loadRest,60)
setTimeout(function(){checkUpdate(false)},2500)
