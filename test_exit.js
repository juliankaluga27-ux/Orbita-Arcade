// Real taps on four screen sizes: every game must open, pause and return to the list, also after a win or a loss.
const {chromium}=require('./test_setup'),fs=require('fs'),path=require('path');const file=path.resolve('Orbita-'+/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1]+'.html');let failed=0
;(async()=>{const b=await chromium.launch({args:['--no-sandbox']})
const sizes=[[1024,768],[768,1024],[390,844],[844,390]]
await Promise.all(sizes.map(async([w,h])=>{
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<900&&h<900});const p=await ctx.newPage();const bad=[];let cur='';p.on('pageerror',e=>bad.push(cur+' ERR '+e.message))
 await p.goto('file://'+file);await p.waitForFunction(()=>window.loaded===1)
 const tap=async(label)=>{ // find topmost button whose centre maps to the label's rect
  const at=await p.evaluate(l=>{let r=null;const old=btn;btn=function(x,y,w,h,s){const v=old.apply(this,arguments);if(!collect&&s===l){const q=buttons[buttons.length-1];r=[q[0]+q[2]/2,q[1]+q[3]/2]}return v};paint();btn=old
   if(!r)return null;const box=cv.getBoundingClientRect();return [box.left+r[0]*box.width/cv.width,box.top+r[1]*box.height/cv.height]},label)
  if(!at)return false;if(at[0]<0||at[1]<0||at[0]>w||at[1]>h){bad.push(cur+' offscreen '+label+at);return false}
  await p.touchscreen.tap(at[0],at[1]);await p.waitForTimeout(30);return true}
 for(let i=0;i<100;i++)for(const how of ['play','won','lost']){cur=w+'x'+h+' g'+i+' '+how
  await p.evaluate(i=>{choose(i);save.chessMode='bot';start()},i)
  try{await p.waitForFunction(()=>mode==='play',null,{timeout:4000})}catch(e){bad.push(cur+' no start '+await p.evaluate(()=>mode));continue}
  if(how==='play'){await p.waitForTimeout(120);if(!await tap('II'))bad.push(cur+' no II');const m=await p.evaluate(()=>mode);if(m!=='pause')bad.push(cur+' II -> '+m)}
  else await p.evaluate(x=>end(x),how==='won')
  const labels=await p.evaluate(()=>{const r=[],old=btn;btn=function(x,y,w,h,s){if(!collect)r.push(s);return old.apply(this,arguments)};paint();btn=old;return r})
  const out=labels.filter(s=>/Menu|Wszystkie|menu|Gry|Wyjd|Lista/.test(s)).pop();if(!out)bad.push(cur+' labels '+labels.join('|'))
  if(out){await tap(out);const m=await p.evaluate(()=>mode);if(m!=='home'&&m!=='hacket'&&m!=='select')bad.push(cur+' '+out+' -> '+m)}}
 failed+=bad.length;console.log(w,h,bad.length+' problems',bad.slice(0,40).join('\n'))
}));await b.close();process.exitCode=failed?1:0})()
