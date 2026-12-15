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
const candidates=[{"n":"甲冑妨害・原型","arch":"generic","ids":[325,325,804,804,829,829,240,240,620,620,320,320,649,649,852,248,346,346,650,650]},{"n":"甲冑妨害・爆熱","arch":"generic","ids":[325,325,804,804,829,829,240,240,620,620,320,320,649,649,754,754,346,346,650,650]},{"n":"甲冑速攻・装着","arch":"generic","ids":[325,325,804,804,829,829,240,240,527,527,620,620,346,346,649,649,650,650,447,447]},{"n":"甲冑妨害・対策AI","arch":"colorCounter","ids":[325,325,804,804,829,829,240,240,620,620,320,320,649,649,852,248,346,346,650,650]},{"n":"漆塗りエサ妨害","arch":"colorCounter","ids":[240,240,527,527,829,829,517,517,519,519,307,307,532,532,37,37,117,117,351,559]},{"n":"漆塗り迎撃","arch":"colorCounter","ids":[240,240,527,527,829,829,517,517,519,519,421,421,37,37,840,840,559,559,117,117]},{"n":"紫・封印混成","arch":"generic","ids":[721,721,729,729,707,707,757,757,758,758,829,829,240,240,527,527,37,37,117,117]},{"n":"ファランクス妨害","arch":"aquatic","ids":[815,815,816,816,818,818,822,822,829,829,527,527,240,240,37,37,117,117,559,559]},{"n":"水生・全体毒霧","arch":"aquatic","ids":[316,316,302,302,310,310,808,808,829,829,527,527,61,61,62,62,37,37,117,117]},{"n":"水生・対妨害漆塗り","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,517,517,729,729,61,62,37,37,117,117]},{"n":"水生・爆熱除去","arch":"aquatic","ids":[316,316,302,302,310,310,829,829,527,527,61,61,62,62,37,37,124,124,662,662]},{"n":"迎撃・縄張り防御","arch":"colorCounter","ids":[240,240,527,527,829,829,404,404,431,431,37,37,840,840,559,559,117,117,538,538]},{"n":"妨害・モフモフ","arch":"colorCounter","ids":[240,240,527,527,829,829,532,532,833,833,443,443,37,37,117,117,559,559,518,518]},{"n":"速攻・毒霧噴射","arch":"mimicAggro","ids":[240,240,527,527,829,829,92,92,345,345,97,97,1,1,2,37,37,123,117,117]},{"n":"高火力・術耐性","arch":"colorCounter","ids":[240,240,527,527,829,829,820,820,723,723,426,426,37,37,720,720,117,117,559,559]},{"n":"水生・青妨害基準","arch":"aquatic","ids":[316,316,302,302,310,310,305,305,829,829,527,527,61,61,62,62,37,37,351,123]}];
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
