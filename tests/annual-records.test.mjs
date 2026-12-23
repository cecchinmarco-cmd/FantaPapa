import test from "node:test";
import assert from "node:assert/strict";
import {currentAnnualRows,annualRecords,editorialSignals} from "../public/annual-records.mjs";
import {historicalAnnualRows} from "../public/annual-history.mjs";
const names=["Marco","Tomaso","Alfonso","Cepe","Daniele","Fabrizio","Michele","Paolo"];
const round=(season,day,year,score=5)=>Array.from({length:4},(_,i)=>({year,season,round:day,label:season+"/"+String(season+1).slice(-2)+" G"+day,phase:"R",source:"Convalidato",a:names[i*2],b:names[i*2+1],g:i===0?score:2,h:1,f:i===0?90:74,e:69}));
const find=(r,n)=>r.streaks.find(t=>t.name===n).series;
test("Tre volte esattamente cinque gol, unico leader; sei non equivale a cinque",()=>{
 const r=annualRecords([...round(2026,6,2027),...round(2026,7,2027),...round(2026,8,2027),...round(2026,9,2027,6)],2027,"R");
 assert.equal(r.people.find(x=>x.name==="Marco").scored["5"],3);
 assert.equal(r.people.find(x=>x.name==="Marco").scored["6+"],1);
 const x=editorialSignals(r).find(x=>x.label==="Partite con 5 GF");assert.equal(x.value,3);assert.deepEqual(x.names,["Marco"]);assert.equal(x.evidence.length,3);
});
test("Serie a cavallo del 31 dicembre con record annuo separato",()=>{
 const r=annualRecords([...round(2026,3,2026),...round(2026,4,2026),...round(2026,5,2026),...round(2026,6,2027),...round(2026,7,2027),...round(2026,8,2027)],2027,"R");
 assert.equal(find(r,"Marco").wins.active.length,6);assert.equal(find(r,"Marco").wins.annual.length,3);assert.equal(find(r,"Marco").wins.active.fromYear,2026);
 assert.equal(find(r,"Tomaso").losses.active.length,6);
});
test("Una giornata mancante o incompleta interrompe la serie",()=>{
 const r=annualRecords([...round(2026,5,2026),...round(2026,6,2027).slice(0,3),...round(2026,7,2027)],2027,"R");assert.equal(find(r,"Marco").wins.active.length,1);
});
test("Transizione stagionale documentata, ma non salti di giornate",()=>{
 const r=annualRecords([...round(2025,13,2026),...round(2025,14,2026),...round(2026,1,2026)],2026,"R");assert.equal(find(r,"Marco").wins.active.length,3);
 const q=annualRecords([...round(2025,13,2026),...round(2026,1,2026)],2026,"R");assert.equal(find(q,"Marco").wins.active.length,1);
});
test("Pareggi, sconfitte, difesa, e serie interrotte da risultato opposto",()=>{
 const rows=[...round(2026,6,2027,1),...round(2026,7,2027,1),...round(2026,8,2027,0)];const r=annualRecords(rows,2027,"R");
 assert.equal(find(r,"Marco").draws.annual.length,2);assert.equal(find(r,"Marco").draws.active.length,0);assert.equal(find(r,"Marco").scoreless.active.length,1);assert.equal(find(r,"Marco").winless.active.length,3);
});
test("Playoff senza fantagol non attribuisce zero o record di frequenza",()=>{
 const r=annualRecords([{year:2026,phase:"P",a:"Marco",b:"Tomaso",winner:"Marco",label:"Quarti"}],2026,"P");assert.equal(r.people[0].known,0);assert.equal(r.completeGoals,false);assert.equal(r.records.length,0);
});
test("Storico conserva 64 incontri recuperati, con playoff senza FG",()=>{assert.equal(historicalAnnualRows.length,64);assert.equal(historicalAnnualRows.filter(r=>r.phase==="P").length,8);assert.ok(historicalAnnualRows.some(r=>r.year===2025));});
