// Deterministic parser for the copied Gazzetta probable-lineups page.
export function parseProbables(text, teamAliases) {
 const raw=String(text||"").replace(/\r/g,"").replace(/\u00a0/g," ");
 const header=raw.match(/(\d{1,2})\s*[°ºª]\s*Giornata\s*\/\s*Aggiornato:\s*([^\n]+)/i);
 if(!header)throw Error("Intestazione della giornata non trovata: copia la pagina completa.");
 const teams=[],warnings=[];
 const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 for(const block of raw.split(/^Ultimo aggiornamento:/m).slice(1)){
  const lines=block.split("\n").map(x=>x.trim()).filter(Boolean),marker=lines.indexOf("DISPOSIZIONE IN CAMPO");
  if(marker<0)continue;
  const clubs=lines.slice(marker+1,marker+3).map(n=>teamAliases[n.toUpperCase()]);
  const modules=lines.slice(0,marker).map(x=>x.match(/^Modulo:\s*([\d-]+)$/)).filter(Boolean);
  if(clubs.some(x=>!x)||modules.length!==2)throw Error("Squadre o moduli non riconosciuti.");
  const home=[],away=[];
  for(const l of lines.slice(0,marker).slice(lines.slice(0,marker).findLastIndex(x=>x.startsWith("Allenatore:"))+1)){
   let m=l.match(/^(.+?)\s+(\d{1,3})$/);if(m&&!/^\d|:/.test(m[1]))home.push({name:m[1],number:Number(m[2])});
   m=l.match(/^(\d{1,3})\s+(.+)$/);if(m)away.push({name:m[2],number:Number(m[1])});
  }
  if(home.length!==11||away.length!==11)throw Error("Undici incompleti: "+clubs.join(" - "));
  const fields=k=>lines.slice(marker+3).filter(l=>l.startsWith(k+":")).map(l=>l.slice(k.length+1).trim());
  const bench=fields("Panchina"),ballot=fields("Ballottaggio"),injured=fields("Indisponibili"),banned=fields("Squalificati");
  if([bench,ballot,injured,banned].some(x=>x.length!==2))throw Error("Dettagli incompleti: "+clubs.join(" - "));
  for(let i=0;i<2;i++){
   const starters=[home,away][i],reserves=bench[i].split(",").map(x=>x.trim().match(/^(\d+)\s+(.+?)\.?$/)).filter(Boolean).map(m=>({name:m[2],number:Number(m[1])}));
   const players=new Map();
   const put=(name,status,extra={})=>{const key=norm(name);if(!key||key==="nessuno")return;const old=players.get(key);players.set(key,{...old,name:old?.name||name,status,...extra});};
   for(const p of reserves)put(p.name,"panchina",{number:p.number});
   for(const p of starters)put(p.name,"titolare",{number:p.number,starting:true});
   const names=[...players.values()].map(p=>p.name);
   for(const m of ballot[i].matchAll(/([^,;]+?)\s+(\d{1,3})\s*%?\s*[-–]\s*(\d{1,3})\s*%/g)){
    const pair=m[1].trim().replace(/^[.\s]+/,""),p1=Number(m[2]),p2=Number(m[3]);
    const choices=[];
    for(const n of names){const k=norm(n),v=norm(pair);if(v.startsWith(k)&&v.length>k.length){let j=0;while(j<pair.length&&norm(pair.slice(0,j)).length<k.length)j++;const rest=pair.slice(j).replace(/^[\s\-–]+/,"").trim();if(rest)choices.push([n,rest]);}}
    choices.sort((a,b)=>a[1].length-b[1].length);
    let sides=choices[0];
    if(!sides){const fragments=pair.split(/\s*[-–]\s*/);if(fragments.length===2)sides=fragments;}
    if(!sides||p1+p2!==100){warnings.push(clubs[i]+": "+m[0]);continue;}
    const label=sides[0]+" "+p1+"% – "+sides[1]+" "+p2+"%";
    sides=sides.map(n=>{if(names.some(x=>norm(x)===norm(n)))return n;const hits=names.filter(x=>norm(x).length===norm(n).length+1&&norm(x).endsWith(norm(n)));if(hits.length===1){warnings.push(clubs[i]+": "+n+" → "+hits[0]+" (controllare refuso)");return hits[0];}return n;});
    put(sides[0],"ballottaggio",{ballot:label,percentage:p1});put(sides[1],"ballottaggio",{ballot:label,percentage:p2});
   }
   for(const [field,status] of [[injured[i],"indisponibile"],[banned[i],"squalificato"]]){
    for(const item of field.split(",").map(s=>s.trim())){
     const m=item.match(/^(.+?)(?:\s*\(([^()]*)\))?$/);if(!m||norm(m[1])==="nessuno")continue;
     const detail=m[2]||"",st=status==="indisponibile"&&/da valutare/i.test(detail)?"dubbio":status;
     put(m[1],st,{detail});
    }
   }
   teams.push({team:clubs[i],module:modules[i][1],updated:lines[0],kickoff:[lines.find(l=>/^(Lunedì|Martedì|Mercoledì|Giovedì|Venerdì|Sabato|Domenica)\s+\d/i.test(l)),lines.find(l=>/^Ore:/i.test(l))].filter(Boolean).join(" · "),starters,players:[...players.values()]});
  }
 }
 if(teams.length!==20||new Set(teams.map(t=>t.team)).size!==20)throw Error("Testo incompleto: servono tutte le 20 squadre di Serie A.");
 return {serieDay:Number(header[1]),sourceUpdated:header[2].trim(),teams,warnings};
}
