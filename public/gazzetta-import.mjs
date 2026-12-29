// Records from authorized Gazzetta exports. No external retrieval or credentials.
export function avgMode({allMatchesFinished, fullCoverage}) {
 return {live:!(allMatchesFinished===true&&fullCoverage===true),complete:allMatchesFinished===true&&fullCoverage===true};
}
export function quoteRows(rows) {
 if(!Array.isArray(rows)||rows.length<100||rows.length>1000)throw Error('File TOT non valido');
 const ids=new Set(),teams=new Set(),out=[];
 for(const row of rows){
  if(!row||!Number.isSafeInteger(row.id)||row.id<=0||ids.has(row.id)||typeof row.name!=='string'||!row.name.trim()||row.name.length>200||!['P','D','C','A'].includes(row.role)||!/^[A-Z]{2,4}$/.test(row.team)||!(row.quote===null||Number.isFinite(row.quote)&&row.quote>=0&&row.quote<=1000))throw Error('Riga TOT non valida: '+String(row?.name||''));
  ids.add(row.id);teams.add(row.team);out.push({id:row.id,name:row.name.trim(),role:row.role,team:row.team,quote:row.quote});
 }
 if(teams.size<20||out.filter(r=>r.quote!==null).length<100)throw Error('File TOT incompleto: servono tutte le squadre e le quotazioni');
 return out.sort((a,b)=>a.id-b.id);
}
export function importStatus(rows){
 return rows.flatMap(r=>{try{const d=JSON.parse(r.detail);if(!Number.isInteger(d.day))return [];return [{day:d.day,kind:r.action==='excel_tot_import'?'TOT':'AVG',updated:r.created,source:'Excel Gazzetta · manuale',complete:r.action==='excel_tot_import'||d.complete===true,count:d.count??d.matched??null,filename:d.filename??null}]}catch{return []}});
}
