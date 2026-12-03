export function parseGazzetta(raw){
 const lines=String(raw).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const header=lines.findIndex(x=>/^Gli indisponibili della \d+ª giornata di Serie A$/i.test(x));
 if(header<0)throw Error("Intestazione della giornata non trovata");
 const day=Number(lines[header].match(/\d+/)[0]);
 const time=lines.slice(header+1,header+5).find(x=>/^Aggiornato /i.test(x))||"";
 const clock=time.match(/(?:alle|ore)\s+(\d{1,2}:\d{2})/i)?.[1];
 if(!clock)throw Error("Orario di aggiornamento della fonte non trovato");
 const clubs={Lazio:"LAZ",Roma:"ROM",Inter:"INT",Milan:"MIL",Como:"COM",Frosinone:"FRO",Juventus:"JUV",Napoli:"NAP",Bologna:"BOL",Atalanta:"ATA",Genoa:"GEN",Cagliari:"CAG",Torino:"TOR",Monza:"MON",Lecce:"LEC",Fiorentina:"FIO",Udinese:"UDI",Sassuolo:"SAS",Parma:"PAR",Venezia:"VEN"};
 const end=lines.findIndex((x,i)=>i>header&&/^(I più commentati|RCS MediaGroup S\.p\.A\.)$/i.test(x));
 if(end<0)throw Error("Fine elenco non trovata: copia la pagina completa");
 const blocks=[];for(let i=header+1;i<end;i++){if(clubs[lines[i]]&&lines[i]===lines[i+1]&&/^\d+ indisponibil[ei]$/i.test(lines[i+2]||""))blocks.push({team:lines[i],code:clubs[lines[i]],count:Number(lines[i+2].match(/\d+/)[0]),start:i+3,index:i});}
 if(!blocks.length||new Set(blocks.map(b=>b.code)).size!==blocks.length)throw Error("Blocchi squadra mancanti o duplicati");
 const records=[];
 const role=/^(Portiere|Difensore|Centrocampista|Attaccante|-)$/i;
 const returnPattern=/^(Da valutare|Stagione finita|Rientro alla \d+)$/i;
 for(let k=0;k<blocks.length;k++){const b=blocks[k], stop=blocks[k+1]?.index??end;let status="", n=0;
 for(let i=b.start;i<stop;){const v=lines[i];if(/^(Infortunati|Squalificati)$/i.test(v)){status=/^Squalificati$/i.test(v)?"suspended":"injured";i++;continue;}
 if(!status||v!==lines[i+1]||!role.test(lines[i+2]||"")||!returnPattern.test(lines[i+3]||""))throw Error("Formato non riconosciuto: "+b.team+" · "+v);
 const returnNote=lines[i+3];let j=i+4,notes=[];while(j<stop&&!/^(Infortunati|Squalificati)$/i.test(lines[j])&&!(lines[j]===lines[j+1]&&role.test(lines[j+2]||""))){notes.push(lines[j++]);}
 const note=[returnNote,...notes].join(" · ").slice(0,250);
 records.push({team:b.team,code:b.code,name:v,role:lines[i+2],status:status==="suspended"?status:/da valutare/i.test(note)?"doubt":"injured",note});n++;i=j;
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
 const rosterRole={Portiere:"P",Difensore:"D",Centrocampista:"C",Attaccante:"A"}[r.role];
 const candidates=players.filter(p=>{
 if(team(p.team)!==team(r.code))return false;
 if(norm(p.name)===norm(r.name))return true;
 if(rosterRole&&p.role&&p.role!==rosterRole)return false;
 const w=words(p.name),n=w.join(" ");
 return !!source&&(n===source||n.startsWith(source+" ")||n.endsWith(" "+source));
 });const ids=[...new Set(candidates.map(p=>p.id))];if(ids.length!==1||seen.has(ids[0])){unmatched.push({...r,reason:ids.length?"Corrispondenza ambigua o duplicata":"Non presente nelle rose o nome differente"});continue;}seen.add(ids[0]);matched.push({...r,id:ids[0],owner:candidates.map(p=>p.owner).join(", ")});}return {matched,unmatched};
}
