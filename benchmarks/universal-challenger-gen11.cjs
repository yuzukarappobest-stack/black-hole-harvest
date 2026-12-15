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
const candidates=[{"n":"宝石甲冑・ハナカマキリ1","arch":"colorCounter","mode":4,"ids":[240,240,527,527,829,829,804,532,36,36,426,443,37,37,117,117,346,346,337,337]},{"n":"宝石甲冑・対コロニーAI","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,532,36,36,426,443,37,37,117,117,346,346,337,337]},{"n":"ハナカマキリ2","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,804,36,36,426,443,37,37,117,117,346,346,337,337]},{"n":"カイコ2","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,443,36,36,426,443,37,37,117,117,346,346,337,337]},{"n":"カイコ2・ハナカマキリ2","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,804,36,36,443,443,37,37,117,117,346,346,337,337]},{"n":"毒霧拡散","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,808,36,36,426,443,37,37,117,117,346,346,337,337]},{"n":"全体毒霧・カイコ2","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,808,443,36,426,443,37,37,117,117,346,346,337,337]},{"n":"口封じ","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,863,36,36,426,443,37,37,117,117,346,346,337,337]},{"n":"口封じ・モフモフ維持","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,532,36,36,426,443,37,37,863,117,346,346,337,337]},{"n":"赤の防御・デスストーカー","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,14,36,36,426,443,37,37,117,117,346,346,337,337]},{"n":"ハナカマキリ2・小兜","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,804,36,36,426,443,37,37,650,117,346,346,337,337]},{"n":"ハナカマキリ・金砕棒","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,532,36,36,426,443,37,37,754,117,346,346,337,337]},{"n":"ハナカマキリ・大団扇","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,532,36,36,426,443,37,37,454,117,346,346,337,337]},{"n":"赤の飛び出す","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,532,36,36,426,443,9,37,117,117,346,346,337,337]},{"n":"ハナカマキリ・刺蠅","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,532,36,36,426,443,37,37,351,117,346,346,337,337]},{"n":"ハナカマキリ・口封じ2","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,863,36,36,426,443,37,37,863,117,346,346,337,337]},{"n":"ハナカマキリ・術耐性甲冑","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,804,532,36,36,426,443,37,37,649,117,346,346,337,337]},{"n":"対コロニーAI・元の宝石甲冑","arch":"colorCounter","mode":5,"ids":[240,240,527,527,829,829,532,532,36,36,426,443,37,37,117,117,346,346,337,337]}];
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
if(candidate.mode>=3){
 patchOne("    const extra=pressure?(perm.length-opp.length)*13-(perm.length===0&&opp.length?20:0):0;","    let extra=pressure?(perm.length-opp.length)*13-(perm.length===0&&opp.length?20:0):0;\n    if(special){\n      const bee=k==='metaBee'||opp.some(t=>[701,702,703].includes(t.inst.cardId));\n      const army=k==='metaArmyAnt'||opp.filter(t=>isAntFamily(t.inst)).length>=2;\n      if(bee){\n        extra-=opp.reduce((z,t)=>z+(t.inst.cardId===701?34:0)+(hasAttachment(t,'substituteArmor')?12:0),0);\n        extra+=perm.reduce((z,t)=>z+(effectiveColor(t)==='blue'?8:0),0);\n        const red=opp.filter(t=>effectiveColor(t)==='red');\n        for(const t of red){const hp=maxHp(t)-t.damage;const best=Math.max(0,...perm.flatMap(fc=>availableAttacks('cpu',fc).filter(a=>usableAttack('cpu',fc,a)).map(a=>attackPower('cpu',fc,a)*weaknessMultiplier(effectiveColor(fc),effectiveColor(t)))));extra+=Math.min(1,best/Math.max(1,hp))*8;}\n      }\n      if(army){extra-=opp.length*8;extra+=perm.filter(t=>effectiveColor(t)==='blue').length*5;}\n      if(!silenceActive()&&perm.some(t=>passiveOfField(t)?.type==='phaseMutation'))extra+=army?14:0;\n    }");
 patchOne("      if(state.cpu.deckKey==='benchCandidate'&&n<4&&c.id===833&&dup(x)>1)v-=8;","      if(state.cpu.deckKey==='benchCandidate'&&n<4&&c.id===833&&dup(x)>1)v-=8;\n      if(state.cpu.deckKey==='benchCandidate'&&(cpuOpponentArchetype()==='metaBee'||cpuOpponentArchetype()==='metaArmyAnt')){if(c.type==='insect'&&c.color==='blue'&&c.cost>=2&&c.cost<=4)v+=12;if(c.id===833&&cpuOpponentArchetype()==='metaBee')v-=16;}");
 patchOne("    if(side==='cpu'&&cpuCounterDevActive()&&!target&&['flipBaitOnTerritory','sapAbsorbBlue','sapAbsorbChain','baitFlipOnce'].includes(attack.effect))","    if(side==='cpu'&&state.cpu.deckKey==='benchCandidate'&&target){const hp=maxHp(target)-target.damage;const dmg=cpuColorDevDamage(fc,attack,target);if(dmg>=hp&&target.inst.cardId===701)score+=30;if(dmg>=hp&&hasAttachment(target,'substituteArmor'))score+=10;}\n    if(side==='cpu'&&cpuCounterDevActive()&&!target&&['flipBaitOnTerritory','sapAbsorbBlue','sapAbsorbChain','baitFlipOnce'].includes(attack.effect))");
}
if(candidate.mode>=4){
 patchOne("        extra-=opp.reduce((z,t)=>z+(t.inst.cardId===701?34:0)+(hasAttachment(t,'substituteArmor')?12:0),0);","        extra-=opp.reduce((z,t)=>z+(t.inst.cardId===701?55:0)+(hasAttachment(t,'substituteArmor')?18:0),0);\n        extra-=o.field.filter(t=>t.hidden&&t.queenHatchTurn>0).length*28;\n        if(opp.some(t=>t.inst.cardId===701))extra-=seen.filter(canQueenOvipositionSummon).length*12;\n        extra-=opp.reduce((z,t)=>z+(t.inst.cardId===701?0:t.inst.cardId===426?10:0),0);");
 patchOne("      if(state.cpu.deckKey==='benchCandidate'&&(cpuOpponentArchetype()==='metaBee'||cpuOpponentArchetype()==='metaArmyAnt')){if(c.type==='insect'&&c.color==='blue'&&c.cost>=2&&c.cost<=4)v+=12;if(c.id===833&&cpuOpponentArchetype()==='metaBee')v-=16;}","      if(state.cpu.deckKey==='benchCandidate'&&(cpuOpponentArchetype()==='metaBee'||cpuOpponentArchetype()==='metaArmyAnt')){if(c.type==='insect'&&c.color==='blue'&&c.cost>=2&&c.cost<=5)v+=16;if(c.id===833&&cpuOpponentArchetype()==='metaBee')v-=24;if(c.id===443&&cpuOpponentArchetype()==='metaBee')v-=10;}");
 patchOne("    if(k==='metaBee')engine+=seen.filter(canQueenOvipositionSummon).reduce((n,x)=>n+def(x).cost*1.8,0);","    if(k==='metaBee')engine+=seen.filter(canQueenOvipositionSummon).reduce((n,x)=>n+def(x).cost*(special?3.6:1.8),0);");
 patchOne("if(c.id===808&&opp.filter(t=>maxHp(t)-t.damage<=200).length>=2)score+=28;}","if(c.id===808&&opp.filter(t=>maxHp(t)-t.damage<=200).length>=2)score+=28;if(cpuOpponentArchetype()==='metaBee'){if(c.color==='blue'&&cpuMaxPrintedAttack(c)>=600)score+=18;if(c.id===443)score-=8;if(c.id===426&&opp.length)score+=6;}}");
}
if(candidate.mode>=5){
 patchOne("      if(!silenceActive()&&perm.some(t=>passiveOfField(t)?.type==='phaseMutation'))extra+=army?14:0;","      if(!silenceActive()&&perm.some(t=>passiveOfField(t)?.type==='phaseMutation'))extra+=army?14:0;\n      const termite=k==='metaTermite'||opp.some(t=>[842,843,844].includes(t.inst.cardId));\n      if(termite){\n        const down=o.discard.filter(x=>x.discardFaceDown).length;\n        const colonies=opp.filter(t=>[842,843,844].includes(t.inst.cardId));\n        extra-=down*4+colonies.length*10;\n        if(perm.some(t=>passiveOfField(t)?.type==='silenceAll'))extra+=18+Math.min(down,8)*5;\n        else if(silkwormGagActive('player'))extra+=14+Math.min(down,8)*3;\n        extra+=perm.reduce((z,t)=>z+(effectiveColor(t)==='red'?7:0)+(maxHp(t)>800?6:0),0);\n      }");
 patchOne("      if(state.cpu.deckKey==='benchCandidate'&&(cpuOpponentArchetype()==='metaBee'||cpuOpponentArchetype()==='metaArmyAnt'))","      if(state.cpu.deckKey==='benchCandidate'&&cpuOpponentArchetype()==='metaTermite'){if(c.id===443||c.id===863)v+=24;if(c.id===804||c.id===808)v+=14;if(c.id===346||c.id===117)v+=10;if(c.id===532)v-=15;}\n      if(state.cpu.deckKey==='benchCandidate'&&(cpuOpponentArchetype()==='metaBee'||cpuOpponentArchetype()==='metaArmyAnt'))");
 patchOne("if(c.id===426&&opp.length)score+=6;}}","if(c.id===426&&opp.length)score+=6;}if(cpuOpponentArchetype()==='metaTermite'){if(c.id===443)score+=28;if(c.id===804||c.id===808)score+=12;if(c.id===532)score-=12;}}");
 patchOne("if(dmg>=hp&&hasAttachment(target,'substituteArmor'))score+=10;}","if(dmg>=hp&&hasAttachment(target,'substituteArmor'))score+=10;if(dmg>=hp&&[842,843,844].includes(target.inst.cardId))score+=20;}\n    if(side==='cpu'&&state.cpu.deckKey==='benchCandidate'&&!target&&cpuOpponentArchetype()==='metaTermite'&&sideObj('player').territory.length>0&&maxHp(fc)-fc.damage<=800)score-=10;");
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
