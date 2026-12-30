// Stockfish inside the packaged page: real moves, strength, hints, cancelling and every fallback. Also random Sudoku boards.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('./test_setup')
const version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1]
;(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']}),errors=[]
  const open=async(url,init)=>{const page=await browser.newPage({viewport:{width:1024,height:768}});page.on('pageerror',e=>errors.push(e.message));if(init)await page.addInitScript(init)
    await page.goto(url);await page.waitForFunction(()=>window.loaded===1);return page}
  const html='file://'+path.resolve('Orbita-'+version+'.html'),folder='file://'+path.resolve('Payload/Orbita.app/index.html')
  const chess=async(page,level)=>{await page.evaluate(level=>{save.chessMode='bot';choose(18);D=level;start()},level);await page.waitForFunction(()=>mode==='play'&&g.probe)}
  const answer=page=>page.waitForFunction(()=>g.probe().z.turn>0&&!g.probe().thinking,null,{timeout:25000})
  await Promise.all([(async()=>{
    const page=await open(html)
    await chess(page,4);await page.evaluate(()=>g.play([52,36,0]));await answer(page)
    const info=await page.evaluate(()=>{paint();return stockfishState});assert.equal(info,2);await page.screenshot({path:'stockfish-review.png'})
    // Hint, then cancel a running search by leaving and starting again.
    await page.evaluate(()=>gameHelp());await page.waitForTimeout(900);await page.evaluate(()=>paint())
    await page.evaluate(()=>{const m=g.probe().legal[3];g.play(m)});await page.waitForTimeout(700);await page.evaluate(()=>go('home'));await chess(page,2)
    await page.evaluate(()=>g.play([51,35,0]));await answer(page);assert.equal(await page.evaluate(()=>stockfishState),2)
    // Stockfish limited to the Hard level against the full Orbita engine, both colours.
    const duel=await page.evaluate(async()=>{const out=[];let depth=0
      for(const side of [1,-1]){let z=chessStart(),past=[],line=[],result=0
        for(let n=0;n<160;n++){const legal=chessMoves(z);if(!legal.length){result=checked(z)?-z.turn:0;break}if(z.half>=100)break
          const q={game:'chess',position:z,past:z.half?past.slice(-z.half):[],line:z.half?line.slice(-z.half):[],depth:40,ms:60}
          const a=z.turn===side?await new Promise(r=>askChess(q,{elo:0,ms:60},r)):localEngine.think(q)
          if(z.turn===side){if(!a.stockfish)throw Error('Stockfish did not answer at '+n+' '+chessFen(z));depth=Math.max(depth,a.depth)}
          past.push(z);line.push(a.move);z=chessNext(z,a.move)}
        out.push(result*side)}
      return {out,depth}})
    console.log('Stockfish against the Orbita engine (1 = win):',JSON.stringify(duel));assert(duel.out[0]+duel.out[1]>=1)
    const special=await page.evaluate(async()=>{ // promotion, castling and en passant survive the translation
      const fen=chessFen(chessStart()),z={a:Array(64).fill(0),turn:1,castle:0,ep:-1,half:0};z.a[8]=1;z.a[60]=6;z.a[17]=-6
      const a=await new Promise(r=>askChess({game:'chess',position:z,past:[],line:[],depth:20,ms:200},{elo:0,ms:200},r));return [fen,a.move.join(),!!a.stockfish]})
    assert.deepEqual(special,['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','8,0,5',true])
    const elo=await page.evaluate(()=>{id=18;D=3;setElo(9999);const top=eloOf(18),s=stockfishLevel(3);setElo(900);return [top,s.elo,stockfishLevel(3),stockfishLevel(0),stockfishLevel(1)]});assert.deepEqual(elo,[3150,3150,null,null,null])
    await page.evaluate(()=>{save.chessMode='bot';choose(18);D=4;paint()});await page.screenshot({path:'chess-select-review.png'})
    await page.close()
  })(),(async()=>{
    // Files opened from disk without a server, the way the application does it. This folder is the ARMv7 build, so Stockfish is absent.
    const page=await open(folder);await chess(page,2);await page.evaluate(()=>g.play([52,36,0]));await answer(page)
    assert.deepEqual(await page.evaluate(()=>[stockfishPick(),eloTop()]),[0,2200]);await page.close()
  })(),(async()=>{
    const page=await open(html,()=>{delete window.WebAssembly});await chess(page,4);await page.evaluate(()=>g.play([52,36,0]));await answer(page)
    assert.deepEqual(await page.evaluate(()=>[stockfishFits,stockfishState,eloTop()]),[false,0,2200]);await page.close()
  })(),(async()=>{
    // The engine dies in the middle of a search.
    const page=await open(html);await chess(page,4);await page.waitForFunction(()=>stockfishState===2,null,{timeout:15000});await page.evaluate(()=>g.play([52,36,0]));await page.waitForFunction(()=>stockfishJob);await page.evaluate(()=>breakStockfish());await answer(page);await page.close()
  })(),(async()=>{
    const page=await open(html);await page.evaluate(()=>new Promise(r=>loadGame(14,r)))
    const boards=await page.evaluate(()=>[3,0,1,2].map(level=>{let low=99,high=0,slow=0;const seen={}
      for(let n=0;n<12;n++){const t=performance.now(),[full,a]=makeSudoku(level);slow=Math.max(slow,performance.now()-t)
        sudokuUnits.forEach(u=>{if(new Set(u.map(i=>full[i])).size!==9)throw Error('Bad grid')});a.forEach((v,i)=>{if(v&&v!==full[i])throw Error('Bad clue')})
        if(sudokuFill(a.slice(),2)!==1)throw Error('More than one solution');if(level!==2&&!sudokuSimple(a))throw Error('Too hard')
        const c=a.filter(Boolean).length;low=Math.min(low,c);high=Math.max(high,c);seen[full.join('')]=1}
      if(Object.keys(seen).length<12)throw Error('Repeated board');return low+'-'+high+' clues, '+Math.round(slow)+' ms'}))
    console.log('Random Sudoku, very easy to hard:',boards.join(' | '))
    const stages=await page.evaluate(()=>{const kept=classic(14);id=14;D=3;L=0;save.stages14=false;startRound();const p=g.probe();p.a.forEach((v,i)=>{if(mode==='play'&&!g.probe().a[i]){g.input(0,117+(i%9+.5)*69,108+(Math.floor(i/9)+.5)*69);paint();buttons.find(b=>false);g.hint()}});const won=mode;choose(14);D=3;paint();return [kept,won]});assert.deepEqual(stages,[false,'won'])
    await page.screenshot({path:'sudoku-select-review.png'});await page.close()
  })()])
  assert.deepEqual(errors,[]);await browser.close();console.log('Stockfish, fallbacks and random Sudoku OK')
})().catch(e=>{console.error(e);process.exit(1)})
