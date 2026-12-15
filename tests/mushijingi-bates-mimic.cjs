'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
for(const build of ['mushijingi','mushijingi-reward']){
 const root=path.join(__dirname,'..',build);
 const read=f=>fs.readFileSync(path.join(root,f),'utf8');
 const w={location:{pathname:'/mushijingi/',search:''},addEventListener(){}};
 const dummy={classList:{add(){},remove(){},contains(){return false}},addEventListener(){},querySelectorAll(){return []}};
 const d={getElementById(){return dummy},querySelectorAll(){return []},addEventListener(){}};
 const st={getItem(){return null},setItem(){},removeItem(){}};
 new Function('window',read('cards.js')+'\n'+read('engine.js')+'\n'+read('ai-policy.js'))(w);
 const a=read('app.js'),cut=a.lastIndexOf('  bindDiscardViewer();');
 assert(cut>=0);
 const src=a.slice(0,cut)+`window.test={attackableTargets,newFieldCard,instance,setState:s=>state=s};})();`;
 new Function('window','document','sessionStorage','localStorage','URLSearchParams',src)(w,d,st,st,URLSearchParams);
 const t=w.test;
 const make=(id,side,props={})=>Object.assign(t.newFieldCard(t.instance(id,side)),props);
 const side=field=>({field,bait:[],hand:[],deck:[],discard:[],territory:[]});
 for(const defender of ['cpu','player']){
  const attacker=defender==='cpu'?'player':'cpu';
  function check(label,spec,expected){
   const field=spec.map(x=>Array.isArray(x)?make(x[0],defender,x[1]):make(x,defender));
   t.setState({turn:attacker,turnSeq:2,turnNo:2,[defender]:side(field),[attacker]:side([])});
   assert.deepEqual(t.attackableTargets(attacker).map(x=>x.inst.cardId),expected,build+' '+defender+' '+label);
  }
  check('single',[714],[714]);
  check('two different',[714,730],[714,730]);
  check('two same',[714,714],[714,714]);
  check('all four variants',[438,628,714,730],[438,628,714,730]);
  check('ordinary insect',[714,730,1],[1]);
  check('hidden ordinary',[714,730,[1,{hidden:true}]],[714,730]);
  check('ordinary mimic protected',[714,[97,{mimicTurn:2}]],[]);
  check('suppressed Bates',[714,[730,{suppressKeywords:true}]],[730]);
 }
 for(const id of [438,628,714,730])assert(w.MUSHI_DATA.cards[id].passive.text.includes('この技を持つ虫だけ'));
 console.log(build+': Bates mimic regression OK');
}
