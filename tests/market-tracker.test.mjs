import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareMarket,marketImpact,marketRows,marketDate,clubCodes} from '../public/market-tracker.mjs';
const a={id:1,name:'Palmisani',role:'P',team:'FRO',quote:5};
const b={id:2,name:'Player two',role:'D',team:'ROM',quote:4};
test('first file baseline, not a fictional list of arrivals',()=>assert.deepEqual(compareMarket(null,[a,b]),[]));
test('transfer and quote change are distinct; missing is not an exit',()=>{
 const changes=compareMarket([a,b],[{...a,team:'MON',quote:8},{id:3,name:'New',role:'A',team:'INT',quote:10}]);
 assert.deepEqual(changes.map(x=>x.type),['transfer','quote','new','missing']);
 assert.equal(changes[0].before.team,'FRO');assert.equal(changes[0].after.team,'MON');
});
test('owned player keeps ID, owner, role and original price; input unchanged',()=>{
 const owned={...a,owner:'marco',price:2};
 const result=marketImpact([owned],[{...a,team:'MON',role:'D'}]);
 assert.deepEqual(result.map(x=>x.type),['transfer','role']);
 assert.equal(result[0].price,2);assert.equal(result[0].owner,'marco');assert.equal(owned.team,'FRO');
 assert.equal(marketImpact([owned],[],[a])[0].type,'missing');
});
test('reject incomplete/wrong clubs; verify Italian calendar date',()=>{
 const rows=Array.from({length:200},(_,i)=>({...a,id:i+1,team:clubCodes[i%20]}));
 assert.equal(marketRows(rows).length,200);assert.throws(()=>marketRows(rows.filter(x=>x.team!=='MON')));
 assert.equal(marketDate(Date.parse('2026-12-30T23:30:00Z')),'2026-12-31');
});

import {marketTimeline,marketAccess} from '../public/market-tracker.mjs';
test('market joins movements to fantasy coach by stable ID, excludes quotes and avoids duplicate roster discrepancy',()=>{
 const owned={...a,owner:'marco',price:2};
 const moved={...a,team:'MON',quote:8};
 const changes=compareMarket([a,b],[moved,{id:3,name:'New',role:'A',team:'INT',quote:10}]);
 const dates=[{date:'2026-12-30',updated:2,events:changes}];
 const result=marketTimeline(dates,[owned],marketImpact([owned],[moved]));
 assert.equal(result.length,3);assert.equal(result.find(e=>e.id==='1').owner,'marco');assert.equal(result.find(e=>e.id==='3').owner,null);
 assert(!result.some(e=>e.type==='quote'));assert(!result.some(e=>e.rosterOnly));
});
test('first file mismatch is labelled a roster comparison, only once, not a confirmed transfer',()=>{
 const owned={...a,owner:'marco',price:2},moved={...a,team:'MON'};
 const result=marketTimeline([{date:'2026-12-30',updated:2,events:[]}],[owned],marketImpact([owned],[moved]));
 assert.equal(result.length,1);assert.equal(result[0].rosterOnly,true);
});
test('guest, coach and collaborator visibility follows rose permission; admin alone writes',()=>{
 for(const level of [0,1,2])for(const collaborator of [false,true]){
  assert.equal(marketAccess({level,collaborator,views:[]}),false);
  assert.equal(marketAccess({level,collaborator,views:['rose']}),true);
  assert.equal(marketAccess({level,collaborator,views:['rose']},true),false);
 }
 assert.equal(marketAccess(null),false);assert.equal(marketAccess({level:3,views:[]},true),true);
});

import {archivedCatalog,attachMarketOwners} from '../public/market-tracker.mjs';
test('valid archived scouting list can be baseline without quotations or fabricated transfers',()=>{
 const raw=Array.from({length:200},(_,i)=>({id:String(i+1),name:'Player '+i,role:'C',team:clubCodes[i%20]}));
 const catalog=archivedCatalog(raw);assert.equal(catalog.length,200);assert.equal(catalog[0].quote,null);
 assert.equal(archivedCatalog(raw.filter(p=>p.team!=='MON')),null);
 const result=attachMarketOwners(catalog,[{id:1,name:'Player 0',role:'C',team:clubCodes[0],owner:'marco'}]);assert.equal(result[0].owner,'marco');assert.equal(result[1].owner,null);
 assert.deepEqual(compareMarket(null,catalog),[]);
});
test('compare identical count still detects additions, removals and transfers',()=>{
 const before=[a,b,{id:5,name:'Third',role:'A',team:'JUV',quote:2}];
 const after=[{...a,team:'MON'},b,{id:6,name:'New',role:'A',team:'VEN',quote:4}];
 assert.deepEqual(compareMarket(before,after).map(v=>v.type),['transfer','new','missing']);
});

test('different IDs must use names, not assign all 200 owners as missing',()=>{
 const roster=[{id:100000,name:'Marco Palmisani',team:'FRO',role:'P',owner:'marco'},{id:2,name:'Lautaro Martinez',team:'INT',role:'A',owner:'daniele'}];
 const current=[{id:11,name:'Marco Palmisani',team:'MON',role:'P',quote:5},{id:2,name:'Josep Martinez',team:'INT',role:'P',quote:3},{id:43,name:'Lautaro Martinez',team:'INT',role:'A',quote:50}];
 assert.deepEqual(attachMarketOwners(current,roster).map(p=>p.owner),['marco',null,'daniele']);
 assert.deepEqual(marketImpact(roster,current).map(p=>[p.id,p.type]),[['11','transfer']]);
 assert.equal(marketImpact(roster,[],current).length,2);
 assert.equal(marketImpact(roster,[]).length,0);
});
