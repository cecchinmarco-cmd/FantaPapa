// Side-by-side official TOT snapshots. Missing rows are observations, never proof of a transfer.
import {quoteRows} from './gazzetta-import.mjs';
export const clubCodes = ['ATA','BOL','CAG','COM','FIO','FRO','GEN','INT','JUV','LAZ','LEC','MIL','MON','NAP','PAR','ROM','SAS','TOR','UDI','VEN'];
export function marketRows(input) {
 const rows=quoteRows(input),teams=new Set(rows.map(p=>p.team));
 if(teams.size!==20||clubCodes.some(t=>!teams.has(t)))throw Error('Il TOT deve contenere tutte le 20 squadre della stagione');
 return rows;
}
export function compareMarket(previous,current) {
 if(!previous)return [];
 const a=new Map(previous.map(p=>[String(p.id),p])),b=new Map(current.map(p=>[String(p.id),p])),events=[];
 for(const [id,p] of b){
  const old=a.get(id);
  if(!old){events.push({id,type:'new',before:null,after:p});continue;}
  if(old.team!==p.team)events.push({id,type:'transfer',before:old,after:p});
  if(old.role!==p.role)events.push({id,type:'role',before:old,after:p});
  if(old.quote!==p.quote)events.push({id,type:'quote',before:old,after:p});
 }
 for(const [id,p] of a)if(!b.has(id))events.push({id,type:'missing',before:p,after:null});
 return events;
}
export function marketImpact(roster,current) {
 const byId=new Map(current.map(p=>[String(p.id),p]));
 return roster.flatMap(p=>{
  const z=byId.get(String(p.id));
  const owned={id:String(p.id),name:p.name,owner:p.owner,role:p.role,team:p.team,price:p.price};
  if(!z)return [{...owned,type:'missing',current:null}];
  const events=[];
  if(p.team!==z.team)events.push({...owned,type:'transfer',current:z});
  if(p.role!==z.role)events.push({...owned,type:'role',current:z});
  return events;
 });
}
export function marketDate(ms) {
 return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms));
}
