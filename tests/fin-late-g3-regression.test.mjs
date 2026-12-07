import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const s=readFileSync(new URL("../auth.js",import.meta.url),"utf8");
const calc=new Function(s.slice(s.indexOf("function calculateSheetProgress("),s.indexOf("const pdfEventFields"))+";return calculateSheetProgress")();
const teams=[
  [
    "Marco",
    "343 433 352 442 532 451 541",
    [
      "Caprile:? Falcone:T10.5 Palmisani:T2.5",
      "Lulli:S6 Olivera:T4.5 Spence:T5 Ghilardi:- Obert:? Calvani:S5 Rodriguez:? Gallo:T6",
      "Gudmundsson:- Pessina:T6 Bernabe:- Sucic:T6 Jones:S6.5 Hainaut:? Liberali:- Cacciamani:-",
      "Malen:S2 Thuram:T10 Robinson:T6.5 Gonzalez:S6 Nzola:? Toure:S5.5"
    ],
    [
      "Thuram:must",
      "Malen:first"
    ],
    {
      "C": [
        4
      ]
    },
    [],
    2
  ],
  [
    "Alfonso",
    "352 343 442 433 451 532 541",
    [
      "Svilar:T5.5 Gollini:- Stankovic:?",
      "Bisseck:- Akanji:T4 Pavlovic:S6 Miranda:S6 Tavares:- Delprato:T5.5 Monterisi:T5.5 Cittadini:T5",
      "Mastantuono:? Orsolini:T6 Cisse:S6.5 Kone:- Mandragora:T5.5 Musah:T5.5 Thorstvedt:? Mbangula:-",
      "Krstovic:T10 Berardi:? Raimondo:S5.5 Cambiaghi:T7 Yeboah:? Scamacca:-"
    ],
    [
      "Cisse:first"
    ],
    {},
    [],
    0
  ],
  [
    "Tomaso",
    "352 451 541 442 343 433 532",
    [
      "Butez:T4 DeGea:? Sanchez:-",
      "Hermoso:- Ramon:T4.5 Dimarco:T6.5 Mancini:T5 Augusto:T5 Gila:- Theate:T6 Bastoni:-",
      "Moreira:T7 Rabiot:T6.5 DaCunha:T5 Perrone:T4.5 Diouf:S8 Milla:- Douglas:- Modric:T6",
      "Douvikas:T4.5 Pellegrino:? Bonny:S6 Boga:S9.5 Yildiz:- Romero:-"
    ],
    [],
    {
      "A": [
        2,
        3,
        1
      ]
    },
    [
      [
        "Butez",
        "Sanchez"
      ]
    ],
    2
  ],
  [
    "Michele",
    "343 433 352 442 532 451 541",
    [
      "Milinkovic:T5 Vicario:T6 Meret:-",
      "Wesley:T6 Ndicka:S5.5 Spinazzola:- Rrahmani:T5 Lucumi:- Scalvini:T6 Belghali:S6 Dragusin:?",
      "Mctominay:T1 Conceicao:T8.5 Zielinski:T5 Zaniolo:T5 Bernardeschi:S6 Barella:T5 Cristante:T6 Matic:?",
      "Soule:S6 Hojlund:T4 Woltemade:T10.5 Esposito:? Davis:- Kean:-"
    ],
    [
      "Soule:first"
    ],
    {
      "A": [
        3,
        2
      ]
    },
    [],
    0
  ],
  [
    "Fabrizio",
    "343 433 442 352 532 451 541",
    [
      "Bijlow:T4 Perri:T3.5 Okoye:T2",
      "Kalulu:T6.5 Balerdi:T5.5 Molina:T5 Pedro:? Zappacosta:T5.5 Comuzzo:T7.5 Doig:? Abankwah:T5",
      "Paz:T5 Taylor:- Mora:T5 Pobega:T10 Pisilli:S5.5 Ekkelenkamp:T5.5 Baturina:S5 Maleh:T6",
      "Isaksen:T6.5 Njie:? Esposito:S14 DeKetelaere:T5.5 Kvernadze:- Kolo:-"
    ],
    [
      "Esposito:first"
    ],
    {},
    [],
    2
  ],
  [
    "Cepe",
    "343 433 352 442 532 451 541",
    [
      "Mandas:T4.5 Skorupski:T11 Motta:-",
      "Couto:T5 Marin:- Kempf:- Coco:T6 Solet:T5 Oyono:T9.5 Bracaglia:T5.5 Mangas:T11.5",
      "Pulisic:T5 Politano:S5 Zaccagni:T10 Elmas:T6 Adopo:? Ederson:S6 Romano:? Winks:?",
      "Noslin:T7.5 Lauriente:? Dybala:T5.5 Adams:T6 Diao:S6.5 Mendy:?"
    ],
    [
      "Dybala:first"
    ],
    {
      "A": [
        3,
        2,
        1
      ]
    },
    [],
    0
  ],
  [
    "Paolo",
    "343 433 442 352 532 451 541",
    [
      "Provedel:T1.5 Martinez:- Carnesecchi:-",
      "DiLorenzo:T4.5 Bremer:T8 Floriani:T9.5 Provstgaard:T6 Cabal:- DeWinter:T6 Jimenez:? Zanoli:-",
      "DeBruyne:- Frattesi:T6.5 Mckennie:T6.5 Koopmeiners:T7 Belahyane:T6.5 Ferguson:T6.5 Calhanoglu:- Adzic:?",
      "Ramos:T5 Varela:T11 Osmajic:T6 Pinamonti:S6 Simeone:T5.5 Lontani:T5.5"
    ],
    [],
    {},
    [],
    2
  ],
  [
    "Daniele",
    "343 433 442 352 532 451 541",
    [
      "Maignan:T6 Daffara:T5 Corvi:-",
      "Zortea:T6.5 Vasquez:T6 Kouadio:T6 Kamara:T4.5 Gabriel:- Valeri:T6 Ostigard:- Veiga:-",
      "Schmid:T7 Calo:T6.5 Messias:T10 Maldini:? Vlasic:T5.5 Baldanzi:- Caqueret:T4.5 Keita:T6",
      "Castro:T4.5 Lautaro:T7 Ghedjemis:T10 Adams:? Vitinha:S5.5 Alajbegovic:T10"
    ],
    [],
    {
      "A": [
        3,
        2,
        1
      ]
    },
    [],
    0
  ]
];
let seed=20261207;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const [name,mods,lines,ex,dep,pairs,bonus] of teams){
 const p={order:{},modules:mods.split(" ").map(x=>x.split("").join("-")),exceptions:ex.map(x=>{const [id,type]=x.split(":");return{id,type}}),departments:dep,pairs};
 const v={};lines.forEach((line,i)=>{p.order["PDCA"[i]]=line.split(" ").map(z=>{const [id,x]=z.split(":");if(x!=="?")v[id]=[x[0],null,x==="-"?null:Number(x.slice(1))];return id})});
 const z=calc(p,v),pending=Object.values(p.order).flat().filter(id=>!v[id]);
 if(name==="Paolo"){assert.equal(z.finalIds.length,11);assert.equal(z.finalTotal+bonus,76)}
 if(name==="Fabrizio")assert.ok(z.finalIds.includes("Esposito"));
 if(name==="Daniele"){assert.ok(z.finalIds.includes("Lautaro"));assert.ok(z.finalIds.includes("Ghedjemis"))}
 for(let t=0;t<1000;t++){const vv={...v};for(const id of pending){const n=rand();vv[id]=n<.25?["-",null,null]:n<.35?["T",null,null]:[n<.65?"T":"S",null,Math.round((rand()*22-5)*2)/2]};const q=calc(p,vv);assert.ok(z.finalIds.every(id=>q.finalIds.includes(id)),name+" "+JSON.stringify(vv))}
}
console.log("G3 FIN: eight reconstructed PDF rosters and 8000 completions passed");
