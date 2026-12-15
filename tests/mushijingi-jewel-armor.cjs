'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const expected=[240,240,527,527,829,829,532,532,36,36,426,443,37,37,117,117,346,346,337,337];
for(const build of ['mushijingi','mushijingi-reward']){
 const root=path.join(__dirname,'..',build);
 const read=f=>fs.readFileSync(path.join(root,f),'utf8');
 const w={location:{pathname:'/'+build+'/',search:''},addEventListener(){}};
 const dummy={classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},querySelectorAll(){return []}};
 const d={getElementById(){return dummy},querySelectorAll(){return []},addEventListener(){}};
 const st={getItem(k){return k.startsWith('miniGameAccess:')?'1':null},setItem(){},removeItem(){}};
 new Function('window',read('cards.js')+'\n'+read('engine.js')+'\n'+read('ai-policy.js'))(w);
 const a=read('app.js'),cut=a.lastIndexOf('  bindDiscardViewer();');
 assert(cut>=0);
 const tail="window.test={resolveDeckDefinition,deckIsBattleReady,battleDeckOptions,makeSide,cpuDeckArchetype,cpuJewelArmorActive,cpuCounterDevActive,cpuChallengerFluffyColor,cpuOpponentReference,setState:s=>state=s};})();";
 new Function('window','document','sessionStorage','localStorage',a.slice(0,cut)+tail)(w,d,st,st);
 const t=w.test,deck=t.resolveDeckDefinition('jewelArmor'),cards=w.MUSHI_DATA.cards;
 assert(t.deckIsBattleReady(deck));
 assert.deepEqual(deck.ids,expected);
 const counts={};for(const id of deck.ids)counts[cards[id].name]=(counts[cards[id].name]||0)+1;
 assert(Object.values(counts).every(n=>n<=2));
 assert(t.battleDeckOptions().some(o=>o.ref==='jewelArmor'));
 assert(read('index.html').includes('data-deck="jewelArmor"'));
 assert(!t.cpuOpponentReference().templates.some(x=>x.key==='jewelArmor'));
 assert.equal(t.cpuOpponentReference().templates.length,10);
 for(const cpuDifficulty of ['normal','strong','veryStrong']){
  t.setState({cpu:t.makeSide('jewelArmor',true),player:t.makeSide('metaBee',false),cpuDifficulty,turn:'cpu',turnSeq:1,turnNo:1});
  assert.equal(t.cpuDeckArchetype(),'colorCounter');
  assert.equal(t.cpuJewelArmorActive(),cpuDifficulty==='veryStrong');
  assert.equal(t.cpuCounterDevActive(),cpuDifficulty==='veryStrong');
  assert.equal(t.makeSide('jewelArmor',false).deckKey,'jewelArmor');
  t.setState({cpu:t.makeSide('metaColorCounter',true),cpuDifficulty});
  assert.equal(t.cpuDeckArchetype(),'colorCounter');
  assert.equal(t.cpuJewelArmorActive(),false);
 }
 console.log(build+': jewel armor deck, UI, deck legality, AI isolation OK');
}
