'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
async function main(){
for(const build of ['mushijingi','mushijingi-reward']){
 const root=path.join(__dirname,'..',build),read=f=>fs.readFileSync(path.join(root,f),'utf8');
 const w={location:{pathname:'/'+build+'/',search:''},addEventListener(){}};
 const mk=()=>({children:[],set innerHTML(v){this.children=[]},get innerHTML(){return ''},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},querySelectorAll(){return []},appendChild(x){this.children.push(x)}});
 const nodes={};const d={getElementById(id){return nodes[id]??=mk()},createElement:mk,querySelectorAll(){return []},addEventListener(){}};
 const st={getItem(k){return k.startsWith('miniGameAccess:')?'1':null},setItem(){},removeItem(){}};
 new Function('window',read('cards.js')+'\n'+read('engine.js')+'\n'+read('ai-policy.js'))(w);
 const a=read('app.js'),cut=a.lastIndexOf('  bindDiscardViewer();');assert(cut>=0);
 const tail=`render=()=>{cpuObservePublic();renderActions();};message=()=>{};window.test={makeSide,instance,onHandCard,canUndoBaitPlacement,undoBaitPlacement,invalidateBaitPlacementUndo,finishSetPhase,getState:()=>state,setState:s=>{state=s;baitPlacementUndo=null;},setChoices:values=>{choose=async()=>values.shift();},stubPlay:()=>{playCardFromHand=async()=>true;},getActions:()=>$('actionBar').children};})();`;
 new Function('window','document','sessionStorage','localStorage',a.slice(0,cut)+tail)(w,d,st,st);
 const t=w.test;
 const make=()=>({player:t.makeSide('jewelArmor',false),cpu:t.makeSide('metaKing',true),turn:'player',turnSeq:3,turnNo:3,phase:'set',over:false,busy:false,chain:null,log:['before']});
 const state=make();const p=state.player;p.hand=[t.instance(240,'player'),t.instance(527,'player')];p.bait=[t.instance(829,'player')];p.discard=[];p.setDone=false;p.cost=0;t.setState(state);
 const old=structuredClone(state);
 await t.onHandCard(p.hand[0].uid);
 assert(t.canUndoBaitPlacement());assert.equal(t.getState().player.cost,2);assert(t.getActions().some(b=>/戻す|もどす/.test(b.textContent)));
 assert(t.undoBaitPlacement());assert.equal(t.getState().phase,'set');assert.equal(t.getState().player.cost,0);assert.deepEqual(t.getState().player.hand,old.player.hand);assert.deepEqual(t.getState().player.bait,old.player.bait);assert.deepEqual(t.getState().log,['before']);assert(!t.canUndoBaitPlacement());
 const restored=t.getState();await t.onHandCard(restored.player.hand[1].uid);assert(t.canUndoBaitPlacement());t.stubPlay();await t.onHandCard(t.getState().player.hand[0].uid);assert(!t.canUndoBaitPlacement());assert(!t.undoBaitPlacement());
 const golden=make();golden.player.hand=[t.instance(748,'player')];golden.player.bait=[];golden.player.discard=[t.instance(240,'player')];golden.player.setDone=false;golden.player.cost=0;t.setState(golden);
 const goldenOld=structuredClone(golden);const pick=golden.player.discard[0].uid;t.setChoices([true,pick]);await t.onHandCard(golden.player.hand[0].uid);
 assert(t.canUndoBaitPlacement());assert.equal(t.getState().player.bait[0].cardId,240);assert.equal(t.getState().player.discard[0].cardId,748);
 assert(t.undoBaitPlacement());assert.deepEqual(t.getState().player.hand,goldenOld.player.hand);assert.deepEqual(t.getState().player.bait,goldenOld.player.bait);assert.deepEqual(t.getState().player.discard,goldenOld.player.discard);
 assert(read('index.html').includes('app.js?v=69-bait-undo'));console.log(build+': bait undo, replacement, action lock, golden dung rollback OK');
}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
