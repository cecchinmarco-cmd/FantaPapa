// Shared verified statistics engine: browser Annuario and server editorial evidence.
// No guesses for absent goals, points, calendar dates or playoff results.
const fin=Number.isFinite;
const norm=n=>String(n).trim().replace(/^tommaso$/i,"Tomaso").replace(/^./,x=>x.toUpperCase());
export function calendarYear(ms){return Number(new Intl.DateTimeFormat("en",{year:"numeric",timeZone:"Europe/Rome"}).format(new Date(ms)));}
export function currentAnnualRows(results,deadlines){
 const dates=new Map(deadlines.filter(d=>fin(d.kickoff)&&d.kickoff>0).map(d=>[d.day,d.kickoff])),rounds=new Map(),rows=[],undated=[];
 for(const r of results){if(r.day<1||r.day>21||r.confirmed!==1)continue;if(!rounds.has(r.day))rounds.set(r.day,[]);rounds.get(r.day).push(r);}
 for(const [day,rr] of rounds){if(rr.length!==4||new Set(rr.map(r=>r.match_no)).size!==4||new Set(rr.flatMap(r=>[norm(r.home),norm(r.away)])).size!==8||!rr.every(r=>fin(r.hg)&&fin(r.ag)))continue;if(!dates.has(day)){undated.push(day);continue;}const year=calendarYear(dates.get(day));for(const r of rr)rows.push({year,a:norm(r.home),b:norm(r.away),g:r.hg,h:r.ag,f:r.hf,e:r.af,phase:"R",source:"Convalidato",label:"2026/27 G"+day,season:2026,round:day});}
 return {rows,undated:undated.sort((a,b)=>a-b)};
}
export const GOAL_BUCKETS=["0","1","2","3","4","5","6+"];
export const STREAKS=[
 ["wins","Vittorie consecutive",m=>m.gf>m.ga],
 ["draws","Pareggi consecutivi",m=>m.gf===m.ga],
 ["losses","Sconfitte consecutive",m=>m.gf<m.ga],
 ["unbeaten","Senza sconfitte",m=>m.gf>=m.ga],
 ["winless","Senza vittorie",m=>m.gf<=m.ga],
 ["scoring","A segno",m=>m.gf>0],
 ["scoreless","Senza segnare",m=>m.gf===0],
 ["clean","Senza subire gol",m=>m.ga===0],
 ["conceding","Con gol subiti",m=>m.ga>0],
 ["four","Almeno 4 GF consecutivi",m=>m.gf>=4],
 ["concedeFour","Almeno 4 GS consecutivi",m=>m.ga>=4]
];
const bucket=v=>v>=6?"6+":String(v);
const matchRef=(r,home)=>({label:r.label,year:r.year,opponent:home?r.b:r.a,gf:home?r.g:r.h,ga:home?r.h:r.g,fp:home?r.f:r.e,source:r.source,season:r.season,round:r.round});
const endpoints=a=>a.length?{length:a.length,from:a[0].label,to:a.at(-1).label,fromYear:a[0].year,toYear:a.at(-1).year,reconstructed:a.some(m=>m.source!=="Convalidato")}:{length:0};
function consecutive(a,b){if(!a)return false;if(a.year>b.year)return false;return a.season===b.season?b.round===a.round+1:a.season===2025&&a.round===14&&b.season===2026&&b.round===1;}
function runs(matches,year,pred){
 let active=[],annual=[],best=[],prior=null;
 for(const m of matches){
  const adjacent=consecutive(prior,m);if(!adjacent){active=[];annual=[];}
  if(pred(m)){active.push(m);if(m.year===year){if(prior?.year!==year)annual=[];annual.push(m);if(annual.length>best.length)best=[...annual];}}
  else {active=[];annual=[];}prior=m;
 }
 return {annual:endpoints(best),active:endpoints(active)};
}
export function annualRecords(rows,year,phase="all"){
 const yearly=rows.filter(r=>r.year===year&&(phase==="all"||r.phase===phase));
 const people=new Map(),get=n=>{if(!people.has(n))people.set(n,{name:n,games:0,known:0,fpKnown:0,faKnown:0,wins:0,draws:0,losses:0,leaguePoints:0,gf:0,ga:0,fp:0,fa:0,scored:Object.fromEntries(GOAL_BUCKETS.map(k=>[k,0])),conceded:Object.fromEntries(GOAL_BUCKETS.map(k=>[k,0])),scoreEvidence:{},matches:[]});return people.get(n);};
 for(const r of yearly)for(const home of [true,false]){
  const p=get(home?r.a:r.b),m=matchRef(r,home);p.games++;
  if(fin(m.gf)&&fin(m.ga)){p.known++;p.gf+=m.gf;p.ga+=m.ga;if(m.gf>m.ga){p.wins++;if(r.phase==="R")p.leaguePoints+=3;}else if(m.gf===m.ga){p.draws++;if(r.phase==="R")p.leaguePoints++;}else p.losses++;p.scored[bucket(m.gf)]++;p.conceded[bucket(m.ga)]++;(p.scoreEvidence[bucket(m.gf)]??=[]).push({...m,name:p.name});(p.scoreEvidence["against"+bucket(m.ga)]??=[]).push({...m,name:p.name});p.matches.push(m);}
  if(!fin(m.gf)&&r.winner){if(r.winner===p.name)p.wins++;else p.losses++;}if(fin(m.fp)){p.fpKnown++;p.fp+=m.fp;}const fa=home?r.e:r.f;if(fin(fa)){p.faKnown++;p.fa+=fa;}
 }
 const regular=rows.filter(r=>r.phase==="R"&&r.year<=year&&fin(r.season)&&fin(r.round)&&fin(r.g)&&fin(r.h));
 const grouped=new Map();for(const r of regular){const k=r.season+"/"+r.round;if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(r);}
 // Four valid matches, eight distinct coaches; never bridge an incomplete or unknown round.
 const validRounds=[...grouped.values()].filter(rr=>rr.length===4&&new Set(rr.flatMap(r=>[r.a,r.b])).size===8).sort((a,b)=>a[0].season-b[0].season||a[0].round-b[0].round);
 const timeline=new Map();if(phase!=="P")for(const rr of validRounds)for(const r of rr)for(const home of [true,false]){const n=home?r.a:r.b;(timeline.get(n)||timeline.set(n,[]).get(n)).push(matchRef(r,home));}
 const streaks=[...timeline].map(([name,ms])=>({name,latest:ms.at(-1)?.label,latestYear:ms.at(-1)?.year,series:Object.fromEntries(STREAKS.map(([id,,pred])=>[id,runs(ms,year,pred)]))}));
 const records=[],p=[...people.values()],complete=p.length>0&&p.every(x=>x.known===x.games),sameCoverage=p.length>0&&new Set(p.map(x=>x.known)).size===1;
 // Count records only when goals exist for all played matches and comparison is balanced.
 if(complete&&sameCoverage)for(const key of GOAL_BUCKETS){for(const [field,label] of [["scored","GF"],["conceded","GS"]]){const max=Math.max(...p.map(x=>x[field][key]));if(max>0){const leaders=p.filter(x=>x[field][key]===max);records.push({kind:"frequency",label:"Partite con "+key+" "+label,value:max,names:leaders.map(x=>x.name),unique:leaders.length===1,evidence:leaders.flatMap(x=>x.scoreEvidence[(field==="scored"?"":"against")+key]||[])});}}}
 const allMatches=p.flatMap(x=>x.matches.map(m=>({...m,name:x.name})));
 for(const [label,fn] of [["Massimo GF",m=>m.gf],["Massimo GS",m=>m.ga],["Massimo scarto vittoria",m=>m.gf>m.ga?m.gf-m.ga:null],["Massimo scarto sconfitta",m=>m.ga>m.gf?m.ga-m.gf:null],["Massimo FP",m=>m.fp],["Minimo FP",m=>m.fp]]){
  const applicable=allMatches.map(m=>({m,v:fn(m)})).filter(x=>fin(x.v));if(!applicable.length)continue;const max=(label==="Minimo FP"?Math.min:Math.max)(...applicable.map(x=>x.v)),leaders=applicable.filter(x=>x.v===max).map(x=>x.m);records.push({kind:"single",label,value:max,names:[...new Set(leaders.map(x=>x.name))],unique:new Set(leaders.map(x=>x.name)).size===1,evidence:leaders,documentedOnly:!complete||(label.endsWith(" FP")&&p.some(x=>x.fpKnown!==x.games))});
 }
 for(const [key,label] of STREAKS){const max=Math.max(0,...streaks.map(x=>x.series[key].annual.length));if(max){const leaders=streaks.filter(x=>x.series[key].annual.length===max);records.push({kind:"streak",label,value:max,names:leaders.map(x=>x.name),unique:leaders.length===1,evidence:leaders.map(x=>x.series[key].annual),documentedOnly:true});}}
 return {year,phase,matches:yearly.length,completeGoals:complete,balancedGoals:sameCoverage,people:p.map(({matches,scoreEvidence,...x})=>x),streaks,records,latestRound:validRounds.at(-1)?.[0].label??null,coverageNote:"Serie di campionato su giornate complete documentate, interrotte dalle lacune; attive fino all’ultima giornata nota, anche da anni precedenti. Dati recuperati non equivalgono a convalida. Record annuali calcolati solo nella selezione."};
}
export function editorialSignals(report){
 const signals=[];
 for(const r of report.records){if(r.kind==="frequency"&&r.unique&&r.value>=2&&/ [45] GF$| 6\+ GF$| 0 GF$| [45] GS$| 6\+ GS$/.test(r.label))signals.push(r);if(r.kind==="single"||r.kind==="streak"&&r.value>=3)signals.push(r);}
 for(const t of report.streaks)for(const [id,label] of STREAKS){const s=t.series[id].active;if(s.length>=3)signals.push({kind:"active",label,value:s.length,names:[t.name],evidence:[s],latest:t.latest,documentedOnly:true});}
 return signals.sort((a,b)=>{const recent=x=>x.kind==="active"||x.evidence?.some(e=>e.label===report.latestRound||e.to===report.latestRound);return Number(recent(b))-Number(recent(a));});
}
