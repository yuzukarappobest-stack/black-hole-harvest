'use strict';
const fs=require('node:fs'),path=require('node:path');
async function verify(read,buildName){
 const w={location:{pathname:'/'+buildName+'/',search:''},addEventListener(){}};
 const mk=()=>({children:[],style:{},set innerHTML(v){this.children=[]},get innerHTML(){return ''},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},appendChild(x){this.children.push(x)}});
 const nodes={};const d={body:mk(),getElementById(id){return nodes[id]??=mk()},createElement:mk,querySelectorAll(){return []},addEventListener(){}};
 const st={getItem(k){return k.startsWith('miniGameAccess:')?'1':null},setItem(){},removeItem(){}};
 new Function('window',read('cards.js')+'\n'+read('engine.js')+'\n'+read('ai-policy.js'))(w);
 const a=read('app.js'),cut=a.lastIndexOf('  bindDiscardViewer();');
 if(cut<0)throw Error('test hook unavailable');
 const src=a.slice(0,cut).replace('await sleep(450);await cpuTurn();','return;').replace('render();await sleep(150);await beginTurn();','return;').replace('const sleep = ms => cpuSearchActive()?Promise.resolve():new Promise(r=>setTimeout(r,ms));','const sleep = ms => Promise.resolve();');
 const tail="render=()=>{cpuObservePublic();};message=()=>{};renderLog=()=>{};cpuNotice=async()=>{};hideResultPopup=()=>{};hideCpuNotice=()=>{};showResultPopup=()=>{};closeDiscardViewer=()=>{};choose=async(options,text,title)=>{const forced=options.find(o=>o.value===cpuSearchForcedChoiceValue);if(cpuSearchForcedChoiceValue!=null&&forced){cpuSearchForcedChoiceValue=null;return forced.value;} const old=cpuSearchDecisionSide;if(!cpuSearchActive())cpuSearchDecisionSide='player';const pick=cpuSearchChooseOption(options,text,title);cpuSearchDecisionSide=old;return pick?pick.value:null;};cpuDifficulty='veryStrong';window.test={startGame,cpuTurn,instance,newFieldCard,def,maxHp,attackPower,cpuPeruvianBait,flowerArmorAura,getState:()=>state};})();";
 let clock=0;const perf={now:()=>clock+=20};const Params=class{get(){return null;}};
 new Function('window','document','sessionStorage','localStorage','performance','URLSearchParams',src+tail)(w,d,st,st,perf,Params);
 const t=w.test;
 const results=[];
 await t.startGame('jewelArmor','metaPeruvian','cpu');
 const s=t.getState();if(!s)throw Error('startGame failed');
 for(const [faceDown,only] of [[true,false],[true,true],[false,false]]){
  s.over=false;s.winner=null;s.turn='cpu';s.phase='cpu';s.chain=null;s.busy=false;s.turnNo=8;s.turnSeq=8;
  s.cpu.bait=[102,123,253,348].map(x=>t.instance(x,'cpu'));s.cpu.hand=(only?[117]:[117,127]).map(x=>t.instance(x,'cpu'));s.cpu.field=[];s.cpu.discard=[];s.cpu.cost=0;s.cpu.territory=s.cpu.territory.slice(0,4);
  s.player.territory=[];s.player.field=[t.newFieldCard(t.instance(320,'player'))];s.player.field[0].attachments=[t.instance(346,'player')];const armor=t.instance(649,'player');armor.faceDown=faceDown;s.player.bait=[armor];
  const f=s.player.field[0];if(t.maxHp(f)!==2200||t.attackPower('player',f,t.def(f.inst).attacks[0])!==2000)throw Error('wrong regression stats');
  if(t.flowerArmorAura('player',f)===faceDown)throw Error('wrong aura state');
  const pick=t.cpuPeruvianBait(s.cpu.hand)?.cardId??null;
  await t.cpuTurn();
  const removed=!s.player.field.length;
  if(faceDown&&(pick!==(only?null:127)||!removed))throw Error('failed exposed armor removal '+JSON.stringify({pick,removed,only}));
  if(!faceDown&&removed)throw Error('incorrect removal through flower armor aura');
  results.push({faceDown,only,pick,removed});
 }
 return results;
}
(async()=>{for(const build of ['mushijingi','mushijingi-reward']){const read=f=>fs.readFileSync(path.join(__dirname,'..',build,f),'utf8');console.log(build,await verify(read,build));}})().catch(e=>{console.error(e);process.exitCode=1;});
