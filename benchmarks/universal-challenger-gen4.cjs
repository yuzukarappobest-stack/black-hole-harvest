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
const candidates=[{"n":"封殺・原型","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,518,518]},{"n":"封殺・漆塗り","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,517,517]},{"n":"封殺・迎撃虫","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,840,840]},{"n":"封殺・術耐性","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,820,820]},{"n":"封殺・全体毒霧","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,808,808]},{"n":"封殺・刺蠅","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,351,351,559,559,518,518]},{"n":"封殺・カイコ無し","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,517,517,37,37,117,117,559,559,518,518]},{"n":"封殺・トノサマ無し","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,517,517,443,443,37,37,117,117,559,559,518,518]},{"n":"封殺・低コスト","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,124,124,425,425]},{"n":"封殺・宝石","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,337,337]},{"n":"封殺・口封じ","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,863,863,37,37,117,117,559,559,518,518]},{"n":"封殺・対蜂術耐性","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,426,426,820,820]},{"n":"封殺・回復","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,735,735]},{"n":"封殺・青妨害基準","arch":"aquatic","ids":[316,316,302,302,310,310,305,305,829,829,527,527,61,61,62,62,37,37,351,123]}];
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
