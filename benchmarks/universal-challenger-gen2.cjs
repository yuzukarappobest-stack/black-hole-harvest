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
const candidates=[{"n":"水生多色・口封じ","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,61,61,62,62,37,37,863,351]},{"n":"水生多色・確定除去","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,61,61,62,62,37,37,117,117]},{"n":"水生多色・迎撃増量","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,61,61,62,62,37,37,559,559]},{"n":"水生多色・回復","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,61,61,62,62,735,735,351,559]},{"n":"水生多色・バウンス","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,61,61,62,62,92,92,351,559]},{"n":"水生多色・口封じ2","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,61,61,62,62,37,37,863,863]},{"n":"水生多色・巴紋","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,421,421,230,230,37,37,351,559]},{"n":"水生多色・アメンボ","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,313,313,61,61,62,62,351,559]},{"n":"水生多色・妨害回復","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,61,62,37,37,735,735,351,559]},{"n":"水生多色・カイコ","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,240,240,61,61,62,62,443,443,351,559]}];
const ci=Number(process.argv[2]||0),candidate=candidates[ci];
const CAND='benchCandidate';
const {decks,cards}=w.MUSHI_DATA;
if(!candidate||candidate.ids.length!==20||candidate.ids.some(id=>!cards[id])||candidate.ids.some(id=>candidate.ids.filter(x=>x===id).length>2))throw Error('invalid candidate');
decks[CAND]={name:candidate.n,ids:candidate.ids};
const a=read('app.js').replace("function cpuDeckArchetype(){","function cpuDeckArchetype(){if(state?.cpu?.deckKey==='benchCandidate')return "+JSON.stringify(candidate.arch)+";"),cut=a.lastIndexOf('  bindDiscardViewer();');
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
