const fs=require('fs'),vm=require('vm'),{createCanvas,Image}=require('@napi-rs/canvas'),canvas=createCanvas(1024,768)
const ctx={document:{getElementById:()=>canvas,addEventListener(){}},window:{addEventListener(){}},localStorage:{},requestAnimationFrame(){},Image,console,shot:n=>fs.writeFileSync(n+'.png',canvas.toBuffer('image/png'))}
vm.createContext(ctx)
for(let f of ['levels','play'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),ctx)
setTimeout(()=>vm.runInContext(`
if(loaded!=2)throw Error('load')
paint();shot('menu');input(0,188,220,1);paint();shot('select');input(0,483,629,1);paint();if(mode!='play')throw Error('tap')
for(var i=0;i<18;i++){choose(i);D=0;L=0;start();paint();shot('g'+i)}
var tests=0
for(var i=0;i<18;i++)for(var d=0;d<3;d++)for(var l=0;l<10;l++){choose(i);D=d;L=l;start();g.hint();if(i===9&&!solve(crates[d*10+l]))throw Error("crate"); g.input(0,510,415,[510,415]);g.input(1,580,447,[510,415]);g.input(2,580,447,[510,415]);for(tick=0;tick<120&&mode=="play";tick++)g.step();if(l==9)paint();tests++}
console.log(tests);for(var k=0;k<30;k++){var a=crates[k],n=0;while(a[0][0]!=4&&n++<40)a=shifted(a,solve(a));if(n>=40)throw Error('solver')}
`,ctx),500)
