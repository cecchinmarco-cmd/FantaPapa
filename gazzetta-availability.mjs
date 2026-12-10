const articleClubs={Lazio:"LAZ",Roma:"ROM",Inter:"INT",Milan:"MIL",Como:"COM",Frosinone:"FRO",Juventus:"JUV",Napoli:"NAP",Bologna:"BOL",Atalanta:"ATA",Genoa:"GEN",Cagliari:"CAG",Torino:"TOR",Monza:"MON",Lecce:"LEC",Fiorentina:"FIO",Udinese:"UDI",Sassuolo:"SAS",Parma:"PAR",Venezia:"VEN"};
function parseArticle(lines){
 const title=/^Indisponibili Serie A:.*?\b(\d+)\s*[ª°a]?\s+giornata/i;
 const first=lines.findIndex(x=>title.test(x));
 const end=lines.findIndex((x,i)=>i>first&&/^(Leggi anche|POTREBBE INTERESSARTI ANCHE|© RIPRODUZIONE RISERVATA|RCS MediaGroup S\.p\.A\.)$/i.test(x));
 const body=lines.slice(first,end<0?undefined:end);
 const days=[...new Set(body.filter(x=>title.test(x)).map(x=>Number(x.match(title)[1])))];
 if(days.length!==1)throw Error("Giornata della fonte assente o ambigua.");
 const dateLine=body.find(x=>/^\d{1,2}\s+[a-zà]+\s*[-–—]\s*\d{1,2}:\d{2}/i.test(x));
 const clock=dateLine?.match(/\b(\d{1,2}:\d{2})\b/)?.[1];
 if(!clock)throw Error("Orario di aggiornamento non trovato: copia anche la data dell’articolo.");
 const blocks=[],records=[];
 for(let i=0;i<body.length;i++)if(Object.hasOwn(articleClubs,body[i]))blocks.push({team:body[i],index:i});
 if(!blocks.length||new Set(blocks.map(x=>x.team)).size!==blocks.length)throw Error("Squadre mancanti o duplicate.");
 for(let k=0;k<blocks.length;k++){
  const {team,index}=blocks[k],chunk=body.slice(index+1,blocks[k+1]?.index??body.length);
  for(const [label,status] of [["Infortunati","injured"],["Squalificati","suspended"]]){
   const rows=chunk.filter(x=>new RegExp("^"+label+"\\s*:","i").test(x));
   if(rows.length!==1)throw Error(team+": elenco "+label.toLowerCase()+" mancante o duplicato.");
   const list=rows[0].replace(/^[^:]+:\s*/,"").replace(/\.\s*$/,"").trim();
   if(/^nessun[oa]$/i.test(list))continue;
   for(const item of list.split(/,\s*(?![^()]*\))/)){
    const m=item.trim().match(/^([^()]+?)\s*\(([^()]+)\)$/);
    if(!m||!m[1].trim()||!m[2].trim())throw Error(team+": nominativo non riconosciuto: "+item);
    const note=m[2].trim();
    records.push({team,code:articleClubs[team],name:m[1].trim(),role:"-",status:status==="suspended"?status:/da valutare/i.test(note)?"doubt":"injured",note});
   }
  }
 }
 if(blocks.length!==20)throw Error("Articolo incompleto: "+blocks.length+" squadre su 20. Copia l’intero elenco.");
 return {day:days[0],clock,records,teams:blocks.length,missing:[],sourceLabel:dateLine};
}
export function parseGazzetta(raw, options={}){
 const lines=String(raw).split(/\r?\n/).map(x=>x.replace(/\u00a0/g," ").trim()).filter(Boolean);
 if(lines.some(x=>/^Indisponibili Serie A:.*?\b\d+\s*[ª°a]?\s+giornata/i.test(x)))return parseArticle(lines);
 const header=lines.findIndex(x=>/indisponibili.*\b\d+\s*[ª°a]?\s*giornata/i.test(x));
 const day=header>=0?Number(lines[header].match(/\d+/)[0]):Number(options.day);
 if(!Number.isInteger(day)||day<1||day>38)throw Error("Indica la giornata di Serie A oppure copia il titolo della lista.");
 const time=lines.find(x=>/aggiornat[oa]/i.test(x)&&/\d{1,2}:\d{2}/.test(x))||"";
 const clock=time.match(/\d{1,2}:\d{2}/)?.[0]||options.clock;
 if(!/^([01]?\d|2[0-3]):[0-5]\d$/.test(clock||""))throw Error("Indica l’orario effettivo riportato sulla Gazzetta.");
 const clubs={Lazio:"LAZ",Roma:"ROM",Inter:"INT",Milan:"MIL",Como:"COM",Frosinone:"FRO",Juventus:"JUV",Napoli:"NAP",Bologna:"BOL",Atalanta:"ATA",Genoa:"GEN",Cagliari:"CAG",Torino:"TOR",Monza:"MON",Lecce:"LEC",Fiorentina:"FIO",Udinese:"UDI",Sassuolo:"SAS",Parma:"PAR",Venezia:"VEN"};
 const footer=lines.findIndex((x,i)=>i>header&&/^(I più commentati|RCS MediaGroup S\.p\.A\.|Links utili|Link utili|Sitemap)$/i.test(x));
 const end=footer<0?lines.length:footer;
 const blocks=[];for(let i=header+1;i<end;i++){if(clubs[lines[i]]){const j=lines[i]===lines[i+1]?i+2:i+1;if(/^\d+ indisponibil[ei]$/i.test(lines[j]||"")){blocks.push({team:lines[i],code:clubs[lines[i]],count:Number(lines[j].match(/\d+/)[0]),start:j+1,index:i});i=j;}}}
 if(!blocks.length)throw Error("Nessuna squadra riconosciuta. Apri la lista completa Gazzetta e copia anche i nomi dei giocatori, non soltanto il fondo pagina.");if(new Set(blocks.map(b=>b.code)).size!==blocks.length)throw Error("Squadre duplicate: copia una sola lista.");
 const records=[];
 const role=/^(Portiere|Difensore|Centrocampista|Attaccante|-)$/i;
 const returnPattern=/^(Da valutare|Stagione finita|Rientro alla \d+(?:[ª°a])?(?:\s+giornata)?)$/i;
 const playerAt=(i,stop)=>{const name=lines[i];if(!name||/^(Infortunati|Squalificati)$/i.test(name))return null;const offset=lines[i+1]===name?2:1;if(i+offset>=stop||!role.test(lines[i+offset]||""))return null;const hasReturn=i+offset+1<stop&&returnPattern.test(lines[i+offset+1]||"");return {offset,role:lines[i+offset],returnNote:hasReturn?lines[i+offset+1]:"Rientro non indicato",next:i+offset+1+(hasReturn?1:0)};};
 for(let k=0;k<blocks.length;k++){const b=blocks[k], stop=blocks[k+1]?.index??end;let status="", n=0;
 for(let i=b.start;i<stop;){const v=lines[i];if(/^(Infortunati|Squalificati)$/i.test(v)){status=/^Squalificati$/i.test(v)?"suspended":"injured";i++;continue;}
 const entry=playerAt(i,stop);
 if(!status||!entry)throw Error("Formato non riconosciuto: "+b.team+" · "+v);
 const returnNote=entry.returnNote;let j=entry.next,notes=[];while(j<stop&&!/^(Infortunati|Squalificati)$/i.test(lines[j])&&!playerAt(j,stop)){notes.push(lines[j++]);}
 const note=[returnNote,...notes].join(" · ").slice(0,250);
 records.push({team:b.team,code:b.code,name:v,role:entry.role,status:status==="suspended"?status:/da valutare/i.test(note)?"doubt":"injured",note});n++;i=j;
 }
 if(n!==b.count)throw Error("Conteggio non coerente per "+b.team+": "+n+"/"+b.count);
 }
 const listed=new Set(blocks.map(b=>b.code));return {day,clock,records,teams:blocks.length,missing:Object.entries(clubs).filter(([_,c])=>!listed.has(c)).map(([n])=>n)};
}

export function matchGazzetta(records,players){
 const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const team=s=>({monz:"mon",monza:"mon",atalanta:"ata",bologna:"bol",cagliari:"cag",como:"com",fiorentina:"fio",frosinone:"fro",genoa:"gen",inter:"int",juventus:"juv",lazio:"laz",lecce:"lec",milan:"mil",napoli:"nap",parma:"par",roma:"rom",sassuolo:"sas",torino:"tor",udinese:"udi",venezia:"ven"})[norm(s)]||norm(s);
 const matched=[],unmatched=[],seen=new Set();for(const r of records){const words=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ø/g,"o").replace(/ł/g,"l").split(/[^a-z0-9]+/).filter(Boolean);
 const source=words(r.name).join(" ");
 const candidates=players.filter(p=>{
 if(team(p.team)!==team(r.code))return false;
 if(norm(p.name)===norm(r.name))return true;
 const w=words(p.name),n=w.join(" ");
 return !!source&&(n===source||n.startsWith(source+" ")||n.endsWith(" "+source));
 });const ids=[...new Set(candidates.map(p=>p.id))];if(ids.length!==1||seen.has(ids[0])){unmatched.push({...r,reason:ids.length?"Corrispondenza ambigua o duplicata":"Non presente nelle rose o nome differente"});continue;}seen.add(ids[0]);matched.push({...r,id:ids[0],owner:candidates.map(p=>p.owner).join(", ")});}return {matched,unmatched};
}
