import {auth,fpGazetteScheduled} from "./auth.js";
export default {async scheduled(event,env,ctx){ctx.waitUntil(fpGazetteScheduled(env).catch(e=>console.error("PapaGazzetta scheduler",e)));},async fetch(request,env){
 const path=new URL(request.url).pathname;
if(["/apple-touch-icon.png","/apple-touch-icon-precomposed.png","/favicon.ico","/favicon.png","/fantapapa-share.png"].includes(path)){
 const size=path==="/favicon.ico"||path==="/favicon.png"?32:path==="/fantapapa-share.png"?512:180;
 const bytes=fpBrandPng(size);
 let body=bytes,type="image/png";
 if(path==="/favicon.ico"){body=new Uint8Array(22+bytes.length);const v=new DataView(body.buffer);v.setUint16(2,1,true);v.setUint16(4,1,true);body[6]=size;body[7]=size;v.setUint16(10,1,true);v.setUint16(12,32,true);v.setUint32(14,bytes.length,true);v.setUint32(18,22,true);body.set(bytes,22);type="image/x-icon";}
 return new Response(body,{headers:{"Content-Type":type,"Cache-Control":"public,max-age=300","X-Content-Type-Options":"nosniff"}});
}

 if(path.startsWith("/api/auth/"))return auth(request,env,path);
 // Return the browser-generated PDF with a real filename; no storage or database writes.
 if(path==="/api/pdf-download" && request.method==="POST"){
  if(request.headers.get("Origin")!==new URL(request.url).origin)return new Response("Origine non valida",{status:403});
  try{
   const max=8*1024*1024;
   if(Number(request.headers.get("Content-Length"))>max)return new Response("File troppo grande",{status:413});
   const raw=await request.text();if(raw.length>max)return new Response("File troppo grande",{status:413});
   const fields=new URLSearchParams(raw),pdf=atob(fields.get("pdf")||""),name=fields.get("filename")||"FantaPapa.pdf";
   if(!pdf||!pdf.startsWith("%PDF-")||!pdf.trimEnd().endsWith("%%EOF")||pdf.length>max)return new Response("PDF non valido",{status:400});
   const safe=name.replace(/[^a-zA-Z0-9 ._-]/g,"-").slice(0,180);
   const filename=safe.toLowerCase().endsWith(".pdf")?safe:safe+".pdf";
   return new Response(Uint8Array.from(pdf,c=>c.charCodeAt(0)),{headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="'+filename+'"',"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  }catch{return new Response("Download non riuscito",{status:400});}
 }

 if(path==="/api/collaudo" && request.method==="POST"){
 try{
 if(new URL(request.url).origin!==request.headers.get("Origin"))return new Response("Origine non valida",{status:403});
 const data=await request.json();
 const b64=data.pdf;
 if(typeof b64!=="string"||b64.length>16000)return new Response("File non valido",{status:400});
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
 if(new TextDecoder().decode(bytes.slice(0,5))!=="%PDF-")return new Response("Non PDF",{status:400});
 const id=crypto.randomUUID();
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS test_files (id TEXT PRIMARY KEY, body BLOB NOT NULL)").run();
 try{
 await env.DB.prepare("INSERT INTO test_files VALUES (?,?)").bind(id,bytes.buffer).run();
 const row=await env.DB.prepare("SELECT body FROM test_files WHERE id=?").bind(id).first();
 const restored=new Uint8Array(row.body);
 const upload=restored.length===bytes.length&&restored.every((v,i)=>v===bytes[i]);
 const password=crypto.randomUUID();
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const derive=async p=>{const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(p),"PBKDF2",false,["deriveBits"]);return new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:100000,hash:"SHA-256"},key,256));};
 const hash=await derive(password),good=await derive(password),bad=await derive("incorrect");
 const authentication=hash.every((v,i)=>v===good[i])&&!hash.every((v,i)=>v===bad[i]);
 return Response.json({upload,authentication,bytes:bytes.length},{headers:{"Cache-Control":"no-store"}});
 }finally{await env.DB.prepare("DELETE FROM test_files WHERE id=?").bind(id).run();}
 }catch{return Response.json({error:"Collaudo non riuscito"},{status:500});}
 }

 if(path==="/api/test" && request.method==="GET"){
 try {
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS technical_test (id INTEGER PRIMARY KEY, value TEXT NOT NULL)").run();
 await env.DB.prepare("INSERT OR IGNORE INTO technical_test VALUES (1, 'test')").run();
 await env.DB.prepare("UPDATE technical_test SET value = 'verified' WHERE id=1").run();
 const row=await env.DB.prepare("SELECT value FROM technical_test WHERE id=1").first();
 return Response.json({database:row?.value==="verified",pdf:"/api/test.pdf"},{headers:{"Cache-Control":"no-store"}});
 }catch{return Response.json({database:false},{status:503});}
 }
 if(path==="/api/test.pdf" && request.method==="GET"){
 const stream="BT /F1 18 Tf 50 750 Td (FantaPapa - Test PDF) Tj ET";
 const objs=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream"];
 let pdf="%PDF-1.4\n";const offsets=[0];for(const [i,o] of objs.entries()){offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+o+"\nendobj\n";}const start=pdf.length;pdf+="xref\n0 6\n0000000000 65535 f \n"+offsets.slice(1).map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+start+"\n%%EOF\n";
 return new Response(pdf,{headers:{"Content-Type":"application/pdf","Content-Disposition":"attachment; filename=fantapapa-test.pdf"}});
 }
 const asset=await env.ASSETS.fetch(request);
 if((asset.headers.get("content-type")||"").includes("text/html")){
  const headers=new Headers(asset.headers);headers.set("Cache-Control","no-store, max-age=0, must-revalidate");headers.set("Pragma","no-cache");headers.delete("ETag");
  return new Response(asset.body,{status:asset.status,statusText:asset.statusText,headers});
 }
 return asset;
}};
function fpBrandPng(size){
 const glyphs={F:["11111","10000","10000","11110","10000","10000","10000"],a:["00000","01110","00001","01111","10001","10001","01111"],n:["00000","10110","11001","10001","10001","10001","10001"],t:["00100","00100","11111","00100","00100","00100","00011"],P:["11110","10001","10001","11110","10000","10000","10000"],p:["00000","11110","10001","10001","11110","10000","10000"]};
 const raw=new Uint8Array(size*(1+size*3));const set=(x,y,c)=>{if(x<0||y<0||x>=size||y>=size)return;raw.set(c,y*(1+size*3)+1+x*3)};
 const fill=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,c)};
 const white=[255,255,255],gold=[242,212,119],green=[16,60,48];fill(0,0,size,size,green);
 function word(str,scale,y,color){let x=Math.floor((size-(str.length*6-1)*scale)/2);for(const char of str){const g=glyphs[char];if(g)g.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==="1")fill(x+i*scale,y+j*scale,scale,scale,color)}));x+=6*scale;}}
 const border=[135,168,153]; const box=Math.round(size*(size<=32?.78:.48)),left=Math.floor((size-box)/2),top=Math.floor(size*(size<=32?.11:.11)),stroke=Math.max(1,Math.round(size*.012)),rad=Math.max(2,Math.round(box*.23));for(let y=top;y<top+box;y++)for(let x=left;x<left+box;x++){const dx=Math.max(left+rad-x,0,x-(left+box-rad-1)),dy=Math.max(top+rad-y,0,y-(top+box-rad-1));const d=Math.sqrt(dx*dx+dy*dy);if(d<=rad&&(d>=rad-stroke||((x-left<stroke||left+box-1-x<stroke)&&dy===0)||((y-top<stroke||top+box-1-y<stroke)&&dx===0)))set(x,y,border);}
 const scale=Math.max(1,Math.floor(box/10));word("F",scale,top+Math.floor((box-7*scale)/2),gold);if(size>32)word("FantaPapa",Math.max(1,Math.floor(size/60)),Math.floor(size*.70),white);
 const u32=n=>Uint8Array.of(n>>>24,n>>>16&255,n>>>8&255,n&255),join=parts=>{const out=new Uint8Array(parts.reduce((a,b)=>a+b.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length}return out};
 const chunk=(name,data)=>{const t=new TextEncoder().encode(name);let crc=0xffffffff;for(const b of join([t,data])){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return join([u32(data.length),t,data,u32((crc^0xffffffff)>>>0)])};
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521}const blocks=[Uint8Array.of(0x78,0x01)];for(let i=0;i<raw.length;i+=65535){const len=Math.min(65535,raw.length-i),inv=65535-len;blocks.push(Uint8Array.of(i+len===raw.length?1:0,len&255,len>>>8,inv&255,inv>>>8),raw.subarray(i,i+len))}blocks.push(u32((b<<16)|a));
 return join([Uint8Array.of(137,80,78,71,13,10,26,10),chunk("IHDR",join([u32(size),u32(size),Uint8Array.of(8,2,0,0,0)])),chunk("IDAT",join(blocks)),chunk("IEND",new Uint8Array())]);
}
