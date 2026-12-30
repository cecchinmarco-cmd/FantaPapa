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
 assert.equal(marketImpact([owned],[])[0].type,'missing');
});
test('reject incomplete/wrong clubs; verify Italian calendar date',()=>{
 const rows=Array.from({length:200},(_,i)=>({...a,id:i+1,team:clubCodes[i%20]}));
 assert.equal(marketRows(rows).length,200);assert.throws(()=>marketRows(rows.filter(x=>x.team!=='MON')));
 assert.equal(marketDate(Date.parse('2026-12-30T23:30:00Z')),'2026-12-31');
});
