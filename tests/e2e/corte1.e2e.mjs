import {launch} from './harness.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const run = process.argv[2] || 'after';
const out = 'scratch/corte1-20261212/' + run;
fs.mkdirSync(out, {recursive:true});
const {page:p, browser, errors} = await launch({mobile:true,viewport:{width:430,height:932}});
const checks = [], warnings = [];
p.setDefaultTimeout(90000);
p.on('console', m => { if (m.type()==='warning') warnings.push(m.text()); });
p.on('response', r => { if (r.status()>=400) errors.push(r.url()); });
p.on('requestfailed', r => { if (r.url().startsWith('http://game.local/') && !r.failure().errorText.includes('ABORTED')) errors.push(r.url()); });
const check = (label,ok,detail) => {
  checks.push({label,ok,detail});
  console.log(ok?'OK':'FAIL',label,JSON.stringify(detail));
};
const size = (width,height) => p.setViewportSize({width,height});
const tap = sel => p.tap(sel);
const snap = async name => {
  const {width,height} = p.viewportSize();
  await p.screenshot({path:out+'/'+name+'-'+width+'x'+height+'.jpg',quality:84,scale:'css'});
};
const box = async sel => p.locator(sel).first().evaluate(el=>{
  const {x,y,width:w,height:h,right:r,bottom:b}=el.getBoundingClientRect();
  return {x,y,w,h,r,b};
});
const go = async path => p.goto('http://game.local/3d/'+path,{waitUntil:'domcontentloaded'});
async function start(id) {
  await go('index.html?probar='+id);
  await p.waitForFunction(()=>window.__game?.state==='menu');
  await tap('.ph-hero[data-hero="marine"]');
  await tap('#btn-play');
}
async function safe(top,bottom,left=0,right=0) {
  await p.evaluate(insets=>{
    for(const sheet of document.querySelectorAll('style:not([data-original])')) {
      if(!sheet.textContent.includes('env(safe-area-')) continue;
      sheet.dataset.original=sheet.textContent;
    }
    for(const sheet of document.querySelectorAll('style[data-original]')) {
      sheet.textContent=sheet.dataset.original.replace(/env\(safe-area-inset-(\w+)[^)]*\)/g,(_,k)=>insets[k]+'px');
    }
    for(const [k,v] of Object.entries(insets)) document.documentElement.style.setProperty('--safe-'+k[0],v+'px');
    dispatchEvent(new Event('resize'));
  },{top,bottom,left,right});
  await p.waitForTimeout(350);
}
try {
  for(const [w,h] of [[430,932],[390,844],[932,430]]) {
    await size(w,h);
    await go('crayones.html?hero=marine&lang=fr');
    await tap('#cv-go');
    await safe(w<h?59:0,34,w>h?59:0,w>h?59:0);
    for(let i=0;i<6;i++) await p.locator('.cr').nth(i).tap();
    const m=await box('#margot'), c=await box('#crayons'), pen=await box('.cr.sel'), paper=await box('#paper');
    check('Crayones '+w,c.x>=m.r && pen.w>=44 && pen.h>=44 && (paper.b<c.y||paper.r<c.x),{m,c,pen,paper});
    await snap('crayones');
  }
  await size(430,760);
  await go('cuadra-caja.html');
  await safe(59,34);
  await tap('#c-btn');
  for (const goal of [64,128]) {
    await p.waitForFunction(g=>__cc.state.state==='play' && __cc.state.goal===g,goal);
    await p.evaluate(g=>__cc.setBoard([[g/2,g/2,0,0],...[0,1,2].map(()=>[0,0,0,0])]),goal);
    await p.keyboard.press('ArrowLeft');
  }
  await p.waitForFunction(()=>__cc.state.goal===256 && __cc.state.state==='play');
  await p.waitForTimeout(1800);
  for(const [w,h] of [[430,760],[430,720],[430,780],[430,932],[390,844]]) {
    await size(w,h);
    await p.waitForTimeout(220);
    const [time,board,m,pinky,ladder]=await Promise.all(['#time-row','#board','#margot','#pinky','#ladder'].map(box));
    check('Pinky '+w+'x'+h,board.y>=time.b+4 && ladder.y>Math.max(m.b,pinky.b) && m.r<pinky.x,{gap:board.y-time.b,board,m,pinky,ladder});
    await snap('pinky');
  }
  await size(932,430);
  await go('index.html');
  await p.waitForFunction(()=>window.__game?.state==='menu');
  await tap('[data-sheet]');
  const header=await box('.ph-sheet-head');
  check('Desafíos',header.h<=110,header);
  await snap('desafios');
  await p.locator('.ph-item').last().scrollIntoViewIfNeeded();
  await snap('ultima');
  await tap('.ph-x');
  await start('chaky');
  await p.waitForSelector('.piu');
  await p.waitForFunction(()=>__game.arena.state?.scene==='fight' && !!document.querySelector('.lane .note'));
  await p.waitForTimeout(200);
  const stage=await p.evaluate(()=>__game.arena.state.screen);
  const deck=await box('.piu');
  check('Escenario',Math.max(stage.hero.feet,stage.boss.feet)<deck.y,{stage,deck});
  const lane=await box('.lane'), rec=await box('.rec');
  check('Chaky',rec.y-lane.y-1>=120 && await p.locator('.rec').count()===4,{lane,rec,travel:rec.y-lane.y-1});
  await snap('chaky');
  await size(430,932);
  await p.waitForTimeout(650);
  check('Nombre completo',await p.locator('#boss-bar span').first().evaluate(n=>n.scrollWidth<=n.clientWidth),await box('#boss-bar'));
  await snap('chaky');
  await start('caminito');
  await p.waitForSelector('#act-jump');
  const jump=await box('#act-jump');
  check('Salto',jump.w===98 && jump.h===98,jump);
  await snap('salto');
  await size(932,430);
  await start('persecucion');
  await p.waitForSelector('#chase-help');
  await safe(0,34,59,59);
  check('Margot BYD',(await box('#chase-help')).x>=77,await box('#chase-help'));
  await snap('byd');
  check('Three',!warnings.some(w=>w.includes('flatShading')),warnings);
} finally {
  console.log('errors',errors);
  fs.writeFileSync(out+'/checks.json',JSON.stringify({checks,errors,warnings},null,2));
  await browser.close();
}
assert.deepEqual(errors,[]);
assert.deepEqual(checks.filter(x=>!x.ok).map(x=>x.label),[]);
