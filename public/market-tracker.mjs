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

// Market access follows the existing visibility of the league rosters.
// Collaborators have their existing rights, not administrator upload rights.
export function marketAccess(user,write=false) {
 return !!user&&(user.level===3||(!write&&Array.isArray(user.views)&&user.views.includes('rose')));
}
export function marketTimeline(snapshots,roster,impact=[]) {
 const ownerById=new Map(roster.map(p=>[String(p.id),p.owner]));
 const events=snapshots.flatMap(s=>(s.events||[]).filter(e=>e.type!=='quote').map(e=>({
  ...e,id:String(e.id),owner:ownerById.get(String(e.id))||null,
  date:s.date,updated:s.updated
 })));
 const latest=snapshots[0];
 // A first/current list can disagree with an official fantasy roster even without
 // a previous export. Show these discrepancies once, not as confirmed movements.
 if(latest)for(const p of impact){
  const id=String(p.id);
  if(events.some(e=>e.id===id&&e.type===p.type&&e.before?.team===p.team&&(e.after?.team??null)===(p.current?.team??null)&&(p.type!=='role'||e.after?.role===p.current?.role)))continue;
  events.push({id,type:p.type,owner:p.owner||null,date:latest.date,updated:latest.updated,rosterOnly:true,
   before:{id,name:p.name,role:p.role,team:p.team},after:p.current||null});
 }
 return events.sort((a,b)=>b.updated-a.updated||String((a.after||a.before).name).localeCompare(String((b.after||b.before).name),'it'));
}

// A complete archived Serie A list can initialize the catalog before the first
// market TOT. Its round is kept separate from market acquisition dates.
export function archivedCatalog(input) {
 if(!Array.isArray(input)||input.length<100||input.length>1000)return null;
 const ids=new Set(),teams=new Set(),rows=[];
 for(const raw of input){
  const id=Number(raw.id),name=String(raw.name||"").trim(),role=raw.role,team=raw.team;
  if(!Number.isSafeInteger(id)||id<=0||ids.has(id)||!name||!['P','D','C','A'].includes(role)||!clubCodes.includes(team))return null;
  ids.add(id);teams.add(team);rows.push({id,name,role,team,quote:Number.isFinite(raw.quote)?raw.quote:null});
 }
 if(teams.size!==20)return null;
 return rows.sort((a,b)=>a.id-b.id);
}
export function attachMarketOwners(rows,roster) {
 const owners=new Map(roster.map(p=>[String(p.id),p.owner]));
 return rows.map(p=>({...p,owner:owners.get(String(p.id))||null}));
}
