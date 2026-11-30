import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const src=readFileSync(new URL("../auth.js",import.meta.url),"utf8");
const core=src.slice(src.indexOf("function calculateSheetProgress(p,votes)"),src.indexOf("const pdfEventFields"));
const calc=Function(core+";return calculateSheetProgress")();
const projection=src.slice(src.indexOf("const fpSimSerieFixtures="),src.indexOf("async function fpRoundInputs"));
const {fpProject,fpGoals,fpSimAccess}=Function(projection+";return {fpProject,fpGoals,fpSimAccess}")();
const modules=["3-4-3","4-3-3","4-4-2","3-5-2","5-3-2","4-5-1","5-4-1"];
const make=(rows,departments={},exceptions=[],mods=modules,pairs=[])=>{const order={},votes={};for(const [k,list] of Object.entries(rows)){order[k]=list.map((q,i)=>{const id=k+i;votes[id]=[q[0],null,q[1]];return id;});}return [{order,modules:mods,departments,exceptions,pairs},votes];};
const T=v=>["T",v],S=v=>["S",v],N=["-",null];
const base=()=>({P:[T(6),T(8),N],D:[T(5),T(6),T(7),T(9),T(6),N,N,N],C:[T(5),T(6),T(7),T(8),T(9),N,N,N],A:[T(5),T(6),T(7),S(10),T(8),N]});
const cases=[];
const check=(name,fn)=>{cases.push([name,fn]);};
check("Michele: titolari e riserva reale, 442",()=>{const r=calc(...make({P:[T(6),T(2),N],D:[T(6),T(7.5),T(6.5),T(6),T(6),T(5),T(5),N],C:[T(5),T(5.5),T(6),T(8.5),S(6),T(6.5),S(5.5),T(6)],A:[T(14),T(5),N,S(5.5),T(4.5),N]}));assert.equal(r.module,"4-4-2");assert.equal(r.finalTotal,77.5);});
check("Daniele: tre punte, Castro 9 entra, Adams 5.5 esce",()=>{const r=calc(...make({P:[T(6),T(2.5),N],D:[T(7),N,T(5),T(6),T(6),T(5.5),N,T(5.5)],C:[T(6),T(7),T(6),T(6),T(5.5),N,T(6),N],A:[S(9),T(11.5),T(6.5),T(5.5),S(5),S(5.5)]},{A:[3,2,1]},[{type:"first",id:"A0"}],["3-4-3","4-3-3","3-5-2","4-4-2","5-3-2","4-5-1","5-4-1"]));assert.equal(r.module,"3-4-3");assert.equal(r.finalTotal,77);assert.ok(r.finalIds.includes("A0"));assert.ok(!r.finalIds.includes("A3"));});
check("Primo modulo quando copertura completa",()=>{const r=calc(...make(base(),{},[],["4-3-3","3-4-3"]));assert.equal(r.module,"4-3-3");});
check("Due cambi migliori e reparti distinti",()=>{const r=calc(...make(base(),{},[{id:"A3",type:"first"}],["3-4-3"]));assert.equal(r.changes.length,2);assert.deepEqual(r.changes.map(x=>x.gain),[5,4]);assert.equal(new Set(r.changes.map(x=>x.incoming[0])).size,2);});
check("Primo cambio senza voto non brucia il cambio ordinario",()=>{const x=base();x.A[3]=S(null);const r=calc(...make(x,{},[{id:"A3",type:"first"}],["3-4-3"]));assert.ok(r.reserveIds.includes("A4"));});
check("Primo cambio titolare segue ordine ordinario",()=>{const x=base();x.A[3]=T(8);x.A[4]=T(10);const r=calc(...make(x,{},[{id:"A4",type:"first"}],["3-4-3"]));assert.ok(r.reserveIds.includes("A3"));assert.ok(!r.reserveIds.includes("A4"));});
check("Obbligatorio da subentrato, non sostituibile",()=>{const x=base();x.A[3]=S(1);const r=calc(...make(x,{},[{id:"A3",type:"must"}],["3-4-3"]));assert.ok(r.initialIds.includes("A3"));assert.ok(r.finalIds.includes("A3"));});
check("Obbligatorio senza voto perde posto",()=>{const x=base();x.A[3]=S(null);const r=calc(...make(x,{},[{id:"A3",type:"must"}],["3-4-3"]));assert.equal(r.final,10);});
check("Gancio: il secondo titolare passa davanti",()=>{const x=base();x.A[0]=S(6);const r=calc(...make(x,{},[],["3-4-3"],[["A0","A4"]]));assert.equal(r.initialIds.filter(id=>id.startsWith("A"))[0],"A4");});
check("Gancio: primo titolare resta davanti",()=>{const r=calc(...make(base(),{},[],["3-4-3"],[["A0","A4"]]));assert.equal(r.initialIds.filter(id=>id.startsWith("A"))[0],"A0");});
check("Senza voto ordinario: riserva utile",()=>{const x=base();x.D[0]=T(null);const r=calc(...make(x,{},[],["3-4-3"]));assert.equal(r.final,11);assert.ok(!r.initialIds.includes("D0"));assert.ok(r.initialIds.includes("D3"));});
check("Nessuna riserva: inferiorità numerica",()=>{const x=base();x.A=[T(6),N,N,N,N,N];const r=calc(...make(x,{},[],["3-4-3"]));assert.equal(r.final,9);});
check("Fasce e fattore campo",()=>{assert.deepEqual([65.5,66,71.5,72,77.5,78].map(fpGoals),[0,1,1,2,2,3]);const p=Object.fromEntries(["marco","tomaso","fabrizio","alfonso","paolo","michele","daniele","cepe"].map(k=>[k,{allKnown:true,finalTotal:76}]));assert.equal(fpProject(2,p)[0].hf,78);assert.equal(fpProject(2,p)[0].hg,3);assert.equal(fpProject(15,p)[0].hf,76);});
check("Permessi simulatore",()=>{assert.equal(fpSimAccess({level:1,views:["statistiche","calendario"],results:true}),true);assert.equal(fpSimAccess({level:1,views:["calendario"],results:true}),false);assert.equal(fpSimAccess({level:1,views:["statistiche","calendario"],results:false}),false);assert.equal(fpSimAccess({level:3}),true);});

// Regression across the actual PDF renderer, not just the lineup engine.
check("Daniele partial: PDF renders Castro in FIN*, Adams out, 77 points",()=>{
 const [p,v]=make({P:[T(6),T(2.5),N],D:[T(7),N,T(5),T(6),T(6),T(5.5),N,T(5.5)],C:[T(6),T(7),T(6),T(6),T(5.5),N,T(6),N],A:[S(9),T(11.5),T(6.5),T(5.5),S(5),S(5.5)]},{A:[3,2,1]},[{type:"first",id:"A0"}],["3-4-3","4-3-3","3-5-2","4-4-2","5-3-2","4-5-1","5-4-1"]);
 delete v.D6;delete v.C7;delete v.A5;
 const progress=calc(p,v);
 const html=readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
 const slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1));
 const adapter=slice("function sheetProgress(","function htmlSheetProgress("),marks=slice("function rowMarks(","function htmlMark("),drawMark=slice("function drawPdfMark(","\n"),pdf=slice("function formationPdf(","\nfunction ");
 const calls=[],canvas={text:(...x)=>calls.push(["text",...x]),rect:(...x)=>calls.push(["rect",...x]),arrow:(...x)=>calls.push(["arrow",...x]),symbol:()=>{},dot:()=>{},line:()=>{},done:()=>calls};
 const {sheetProgress,rowMarks,formationPdf}=Function("pdfCanvas","fixedPdf","actorDot","compactStamp","fmt","fpPairShape","pdfMatchEvents","presenceColor","progressLabel",[adapter,marks,drawMark,pdf,"return {sheetProgress,rowMarks,formationPdf}"].join("\n"))(()=>canvas,x=>x,()=>null,()=>"",String,()=>0,()=>0,()=>null,n=>String(n)+"/11");
 const pr=sheetProgress({progress}),c=rowMarks(pr,"A0"),ad=rowMarks(pr,"A3");
 assert.equal(c.fin,9);assert.equal(c.inc,true);assert.equal(ad.fin,null);assert.equal(ad.out,true);assert.equal(pr.finalTotal,77);
 const players=Object.values(p.order).flat().map(id=>({id,name:id==="A0"?"Castro":id==="A3"?"Akor Adams":id,team:""}));
 formationPdf(2,[["Daniele","Michele"]],{daniele:{formation:{payload:p},players,progress}},{label:"test"});
 const cy=calls.find(x=>x[0]==="text"&&x[3]==="Castro")[2],ay=calls.find(x=>x[0]==="text"&&x[3]==="Akor Adams")[2],near=(a,b)=>Math.abs(a-b)<5;
 assert.ok(calls.some(x=>x[0]==="arrow"&&near(x[2],cy)&&x[4]===true));
 assert.ok(calls.some(x=>x[0]==="arrow"&&near(x[2],ay)&&x[4]===false));
 assert.ok(calls.some(x=>x[0]==="text"&&near(x[2],cy)&&x[3]==="9"&&x[6]==="32825c"));
});

check("Michele: copertura reale precede i moduli a tre punte anche con voti mancanti",()=>{
 for(const d of [5,6,7,8])for(const missing of [false,true]){
  const rows={P:[T(6),S(6),N],D:Array.from({length:8},(_,i)=>i<d?T(6):S(6)),C:Array.from({length:8},(_,i)=>i<5?T(6):S(6)),A:[T(6),T(6),T(6),S(9),S(7),N]};
  const [p,v]=make(rows);if(missing)delete v.D7;
  const r=calc(p,v);assert.equal(r.module,"4-4-2");const ids=r.currentIds||r.finalIds;assert.equal(ids.filter(id=>id.startsWith("A")).length,2);
  assert.equal(ids.filter(id=>id.startsWith("D")).length,4);assert.equal(ids.filter(id=>id.startsWith("C")).length,4);
  assert.equal(calc({...p,departments:{A:[3,2,1]}},v).module,"3-4-3");
 }
});
for(const [name,fn] of cases)test(name,fn);
