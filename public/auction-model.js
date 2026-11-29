function arMeasure(players,stats,start,end){
 const n=end-start;if(n<=0)return [];
 return players.flatMap(p=>{const h=stats.get(String(p.id))?.history;const price=Number(p.price);if(!Array.isArray(h)||h.length<end||p.price==null||!Number.isFinite(price)||price<0)return [];const days=h.slice(start,end);if(days.some(q=>!Array.isArray(q)||!["T","S","-"].includes(q[0])))return [];const v=days.map(q=>Number.isFinite(q[2])?q[2]:null);const count=v.filter(Number.isFinite).length,total=v.reduce((s,x)=>s+(x??0),0);return [{...p,price,days,v,count,total,mean:total/n,fm:count?total/count:null,starts:days.filter(q=>q[0]==="T").length,n}];});
}

function arBenchmark(rows){
 const out=[];
 for(const role of ["P","D","C","A"]){
  const rr=rows.filter(p=>p.role===role).sort((a,b)=>a.price-b.price);if(!rr.length)continue;
  const groups=[];for(const p of rr){const last=groups.at(-1);if(last?.price===p.price){last.sum+=p.mean;last.n++;last.items.push(p)}else groups.push({price:p.price,sum:p.mean,n:1,items:[p]});}
  // pool adjacent violators, exact monotone least-squares fit
  const blocks=[];for(const g of groups){blocks.push({...g});while(blocks.length>1&&blocks.at(-2).sum/blocks.at(-2).n>blocks.at(-1).sum/blocks.at(-1).n){const b=blocks.pop(),a=blocks.pop();blocks.push({sum:a.sum+b.sum,n:a.n+b.n,items:[...a.items,...b.items]});}}
  const demand={P:8,D:32,C:32,A:24}[role];const sorted=rr.map(p=>p.mean).sort((a,b)=>b-a);const replacement=sorted[Math.min(demand,sorted.length-1)];
  for(const b of blocks){const expected=b.sum/b.n;for(const p of b.items){const better=rr.filter(q=>q.mean>p.mean).length;const alternatives=rr.filter(q=>q.id!==p.id&&q.price<=p.price&&q.mean>=p.mean&&(q.price<p.price||q.mean>p.mean)).sort((a,b)=>b.mean-a.mean||a.price-b.price);out.push({...p,expected,score:p.mean-expected,rarity:better+1,roleCount:rr.length,aboveReplacement:p.mean-replacement,alternative:alternatives[0]||null,alternativeCount:alternatives.length});}}
 }
 return out;
}

function arLineup(roster,day,mode){
 const modules=[[3,4,3],[4,3,3],[4,4,2],[3,5,2],[5,3,2],[4,5,1],[5,4,1]],roles=["P","D","C","A"];
 const groups=roles.map(role=>roster.filter(p=>p.role===role&&Number.isFinite(p.v[day])).sort((a,b)=>b.v[day]-a.v[day]));
 let best={points:0,count:-1};for(const m of modules){const limits=[1,...m];let pts=0,count=0;for(let i=0;i<4;i++){const sel=groups[i].slice(0,limits[i]);count+=sel.length;pts+=sel.reduce((s,p)=>s+p.v[day],0);}if(count>best.count||(count===best.count&&pts>best.points))best={points:pts,count};}return best;
}

function arCoverage(roster){
 const n=roster[0]?.n||0;if(!n)return {points:0,full:0,missing:0,worst:0};let points=0,full=0,missing=0,worst=Infinity;for(let d=0;d<n;d++){const r=arLineup(roster,d);points+=r.points;full+=Number(r.count===11);missing+=11-r.count;worst=Math.min(worst,r.points);}return {points:points/n,full:full/n,missing:missing/n,worst};
}

function arPairs(rows){
 const out=[];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const a=rows[i],b=rows[j];if(a.role!==b.role||a.team!==b.team)continue;let either=0,both=0,coverA=0,coverB=0,total=0;for(let d=0;d<a.n;d++){const av=a.v[d],bv=b.v[d],x=Number.isFinite(av),y=Number.isFinite(bv);either+=Number(x||y);both+=Number(x&&y);coverA+=Number(!x&&y);coverB+=Number(x&&!y);total+=x&&y?Math.max(av,bv):x?av:y?bv:0;}out.push({a,b,price:a.price+b.price,either:either/a.n,both:both/a.n,coverA,coverB,mean:total/a.n,gain:(either-Math.max(a.count,b.count))/a.n});}return out.sort((a,b)=>b.gain-a.gain||b.either-a.either||b.mean-a.mean);
}

function arOptimize(pool,budget,seed,weight){
 const quota={P:3,D:8,C:8,A:6},roles=Object.keys(quota),cost=r=>r.reduce((s,p)=>s+p.price,0),objective=r=>{const m=arCoverage(r);return m.points-weight*m.missing;};
 let roster=seed&&cost(seed)<=budget?seed.slice():roles.flatMap(k=>pool.filter(p=>p.role===k).sort((a,b)=>a.price-b.price||b.mean-a.mean).slice(0,quota[k]));if(roles.some(k=>roster.filter(p=>p.role===k).length!==quota[k])||cost(roster)>budget)return null;
 let score=objective(roster);for(let step=0;step<12;step++){let best=score,next=null,spent=cost(roster),ids=new Set(roster.map(p=>p.id));for(let i=0;i<roster.length;i++)for(const p of pool){if(ids.has(p.id)||p.role!==roster[i].role||spent-roster[i].price+p.price>budget)continue;const trial=roster.slice();trial[i]=p;const q=objective(trial);if(q>best+1e-8){best=q;next=trial;}}if(!next)break;roster=next;score=best;}return {roster,cost:cost(roster),metrics:arCoverage(roster),score};
}
