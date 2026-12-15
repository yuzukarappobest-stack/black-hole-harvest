'use strict';
// Benchmark-only adapter: real game code, both decks execute cpuTurnSmart.
// Synthetic search clock (60ms per clock read) and headless choices; not normal wall-clock AI.
const fs=require('fs'),path=require('path');
const base=path.join(__dirname,'..','mushijingi');
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const w={location:{pathname:'/mushijingi/',search:''},addEventListener(){}};
const dummy={classList:{add(){},remove(){},contains(){return false}},addEventListener(){},querySelectorAll(){return []}};
const d={getElementById(){return dummy},querySelectorAll(){return []},addEventListener(){}};
const st={getItem(){return null},setItem(){},removeItem(){}};
new Function('window',read('cards.js')+'\n'+read('engine.js')+'\n'+read('ai-policy.js'))(w);
const candidates=[{"n":"封殺・従来AI","arch":"colorCounter","mode":0,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,518,518]},{"n":"封殺・色選択AI","arch":"colorCounter","mode":1,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,518,518]},{"n":"封殺・盤面重視AI","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,518,518]},{"n":"封殺・飛び出す","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,230,230]},{"n":"封殺・軽量迎撃","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,558,558]},{"n":"封殺・毒霧散布","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,342,342]},{"n":"封殺・鳴く","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,747,747]},{"n":"封殺・軽量擬態","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,97,97]},{"n":"封殺・全体毒霧","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,808,808]},{"n":"封殺・宝石加速","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,337,337]},{"n":"封殺・小型除去","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,124,124]},{"n":"封殺・軽量混成","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,808,833,443,443,37,37,117,117,559,559,230,342]},{"n":"封殺・カイコ1枚","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,833,833,558,443,37,37,117,117,559,559,230,342]},{"n":"封殺・トノサマ1枚","arch":"colorCounter","mode":2,"ids":[240,240,527,527,829,829,532,532,558,833,443,443,37,37,117,117,559,559,230,342]}];
const ci=Number(process.argv[2]||0),candidate=candidates[ci];
const CAND='benchCandidate';
const {decks,cards}=w.MUSHI_DATA;
if(!candidate||candidate.ids.length!==20||candidate.ids.some(id=>!cards[id])||candidate.ids.some(id=>candidate.ids.filter(x=>x===id).length>2))throw Error('invalid candidate');
decks[CAND]={name:candidate.n,ids:candidate.ids};
let a=read('app.js').replace("function cpuDeckArchetype(){","function cpuDeckArchetype(){if(state?.cpu?.deckKey==='benchCandidate')return "+JSON.stringify(candidate.arch)+";");
const patchOne=(from,to)=>{if(a.split(from).length!==2)throw Error('patch mismatch '+from);a=a.replace(from,to);};
if(candidate.mode>=1){
 patchOne("        : 'blue';\n      if(col){\n        let n=0;","        : state.cpu.deckKey==='benchCandidate'?cpuChallengerFluffyColor(): 'blue';\n      if(col){\n        let n=0;");
 patchOne("  function cpuCounterEngineWeight(){",`  function cpuChallengerFluffyColor(){
    const k=cpuOpponentArchetype(), own=faceUpBait('cpu').filter(x=>def(x).type==='insect'), enemy=faceUpBait('player').filter(x=>def(x).type==='insect');
    const colors=['red','blue','green','colorless'];
    const score=col=>{
      const e=enemy.filter(x=>baitCardColor(x)===col),o=own.filter(x=>baitCardColor(x)===col);
      let v=e.length*8-o.length*1.3;
      v+=e.filter(x=>def(x).passive?.type==='emperorBait').length*25;
      if(k==='metaAquatic'&&col==='blue')v+=e.length*11;
      if(k==='metaColorBlessing'||k==='metaSumatra3Color')v+=e.length?12:0;
      if(k==='metaBee')v+=e.filter(canQueenOvipositionSummon).reduce((z,x)=>z+def(x).cost*2,0);
      return v;
    };
    return colors.sort((x,y)=>score(y)-score(x))[0];
  }
  function cpuCounterEngineWeight(){`);
}
if(candidate.mode>=2){
 patchOne("    let engine=seen.length*3+colors.size*9*w;","    const special=state.cpu.deckKey==='benchCandidate';\n    const pressure=special&&(k==='metaMimicAggro'||k==='metaArmyAnt'||opp.filter(t=>fieldDef(t).cost<=2).length>=2);\n    let engine=seen.length*(pressure?1.2:3)+colors.size*9*w;");
 patchOne("    return (s.territory.length-o.territory.length)*36+perm.reduce((n,fc)=>n+val(fc,'cpu'),0)-opp.reduce((n,fc)=>n+val(fc,'player'),0)+Math.min(s.bait.length,5)*4+s.hand.length*5-o.hand.length*2+s.cost*.4-engine+lock-danger-cpuAquaticCounterRisk(perm,opp)*.65;","    const extra=pressure?(perm.length-opp.length)*13-(perm.length===0&&opp.length?20:0):0;\n    return (s.territory.length-o.territory.length)*36+perm.reduce((n,fc)=>n+val(fc,'cpu'),0)-opp.reduce((n,fc)=>n+val(fc,'player'),0)+Math.min(s.bait.length,5)*4+s.hand.length*5-o.hand.length*2+s.cost*.4-engine+lock-danger-cpuAquaticCounterRisk(perm,opp)*.65+extra;");
 patchOne("      if([240,527,829].includes(c.id))v+=n<4?15:6;","      if([240,527,829].includes(c.id))v+=n<4?15:6;\n      if(state.cpu.deckKey==='benchCandidate'&&n<4&&c.type==='insect'&&c.cost<=2&&fieldActive('cpu').length<2)v+=9;\n      if(state.cpu.deckKey==='benchCandidate'&&n<4&&c.id===833&&dup(x)>1)v-=8;");
 patchOne("    if(c.type==='insect'){\n      score+=Number(c.hp||0)/240+cpuMaxPrintedAttack(c)/155;","    if(c.type==='insect'){\n      score+=Number(c.hp||0)/240+cpuMaxPrintedAttack(c)/155;\n      if(state.cpu.deckKey==='benchCandidate'){const opp=fieldActive('player'),own=fieldActive('cpu');if(cost<=2&&own.length<2)score+=8;if(c.id===532&&faceUpBait('player').length>=2)score+=12;if(c.id===833&&cpuCounterEngineWeight()>=1)score+=10;if(c.id===808&&opp.filter(t=>maxHp(t)-t.damage<=200).length>=2)score+=28;}");
}
const cut=a.lastIndexOf('  bindDiscardViewer();');
if(cut<0)throw Error('Missing app bootstrap boundary');
const h=a.slice(0,cut)+`window.bench={startGame,beginTurn,cpuTurnSmart,getState:()=>state,setState:s=>state=s,runHeadless:()=>{cpuSearchSimulationDepth=1;cpuSearchDeterministicCounter=0;cpuSearchForcedChoiceValue=null;cpuSearchDecisionSide='cpu';},setCpuDifficulty};})();`;
let tick=0,rng=12345;
const math=Object.create(Math);
math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
new Function('window','document','sessionStorage','localStorage','performance','Math',h)(w,d,st,st,{now:()=>tick+=60},math);
const b=w.bench;b.setCpuDifficulty('veryStrong');
const flip=x=>x==='cpu'?'player':x==='player'?'cpu':x;
function swap(x){
 if(x===null||typeof x!=='object')return flip(x);
 if(x instanceof Set)return new Set([...x].map(swap));
 if(x instanceof Map)return new Map([...x].map(([k,v])=>[flip(k),swap(v)]));
 if(Array.isArray(x))return x.map(swap);
 return Object.fromEntries(Object.entries(x).map(([k,v])=>[flip(k),swap(v)]));
}
const keys=Object.keys(w.MUSHI_DATA.decks).filter(k=>k.startsWith('meta'));
if(keys.length!==10)throw Error('Expected 10 meta decks');
async function run(){
 const games=[],count=Number(process.argv[3]||10),seedBase=Number(process.argv[4]||20261215);
 for(let pair=0;pair<keys.length;pair++){
  const ak=CAND,bk=keys[pair];
  for(let g=0;g<count;g++){
   let f=g%2===1;rng=(seedBase+pair*1009+g*7919)>>>0;tick=0;b.runHeadless();
   await b.startGame(f?ak:bk,f?bk:ak,'cpu');
   let s=b.getState(),turns=0;
   while(!s.over&&turns++<100){
    await b.cpuTurnSmart('veryStrong');s=b.getState();
    if(s.over)break;
    if(s.turn!=='player')throw Error('bad turn '+s.turn);
    b.setState(swap(s));f=!f;await b.beginTurn();s=b.getState();
   }
   const winner=s.over?(s.winner==='cpu'?(f?bk:ak):s.winner==='player'?(f?ak:bk):'draw'):'cap';
   games.push({pair,g,first:g%2?bk:ak,second:g%2?ak:bk,winner,turns:s.turnNo});
  }
  console.log(JSON.stringify({ci,pair,ak,bk,games:games.slice(-count)}));
 }
 fs.writeFileSync('candidate-'+ci+'.json',JSON.stringify({source:'4c748e4f07d2430d92711e240839dc2ab31a3260',clockStep:60,seedBase,candidate,keys,games},null,2));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
