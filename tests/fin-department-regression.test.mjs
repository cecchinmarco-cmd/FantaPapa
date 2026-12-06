import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
// Execute the actual production FIN engine, not a duplicate implementation.
const source=readFileSync(new URL("../auth.js",import.meta.url),"utf8");
const start=source.indexOf("function calculateSheetProgress("),end=source.indexOf("const pdfEventFields",start);
assert.ok(start>=0&&end>start);
const {calc,possible}=new Function(source.slice(start,end)+"\nreturn {calc:calculateSheetProgress,possible:fpPossibleFinModules};")();
const p={order:{P:["Maignan","Daffara","Corvi"],D:["Zortea","Vasquez","Kouadio","Kamara","Gabriel","Valeri","Ostigard","Veiga"],C:["Schmid","Calo","Messias","Maldini","Vlasic","Baldanzi","Caqueret","Keita"],A:["Castro","Lautaro","Ghedjemis","Adams","Vitinha","Alajbegovic"]},modules:["3-4-3","4-3-3","3-5-2","4-4-2","5-3-2","4-5-1","5-4-1"],exceptions:[],departments:{A:[3,2,1]}};
const v=Object.fromEntries(Object.entries({Zortea:6.5,Kouadio:6,Gabriel:null,Veiga:null,Schmid:7,Calo:6.5,Caqueret:4.5,Castro:4.5,Lautaro:7,Ghedjemis:10}).map(([id,fv])=>[id,[fv===null?"-":"T",null,fv]]));
const partial=calc(p,v);
assert.deepEqual(partial.finalIds,["Zortea","Schmid","Lautaro","Ghedjemis"]);
assert.equal(partial.finalTotal,30.5);
assert.deepEqual(calc({...p,departments:{}},v).finalIds,["Zortea","Schmid"]);
let seed=1234567;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const pending=Object.values(p.order).flat().filter(id=>!v[id]);
for(let i=0;i<5000;i++){const vv={...v};for(const id of pending){const n=rand();vv[id]=n<.25?["-",null,null]:n<.35?["T",null,null]:[n<.65?"T":"S",null,Math.round((rand()*17-2)*2)/2]};const z=calc(p,vv);assert.ok(partial.finalIds.every(id=>z.finalIds.includes(id)),JSON.stringify(vv));}
console.log("FIN Daniele G3: regression, control and 5000 completions passed");
