import {corpusVectors} from './vectors.js';
import {model} from './model.js';
/* NewsLens: reproducible, bounded offline evidence retrieval. All fixture records are labeled. */
export const evidence=[
{id:'ev-1',topic:'Science',source:'NASA Space Place',title:'All about the Moon',url:'https://spaceplace.nasa.gov/all-about-the-moon/en/',text:'Earth has one natural satellite, the Moon. It orbits Earth.',keywords:['earth','moon','satellite'],match:/^earth has (?:one|1|a single|only one) (?:natural )?(?:satellite|moon)(?:, the moon)?[.!]?$/i,contradict:/^earth has (?:two|2|three|3|multiple) (?:natural )?(?:satellites|moons)[.!]?$/i},
{id:'ev-2',topic:'Culture',source:'Musée du Louvre',title:'Mona Lisa — collection record',url:'https://collections.louvre.fr/en/ark%3A/53355/cl010062370',text:'The Louvre attributes the Mona Lisa to Leonardo da Vinci and records it as part of its collection.',keywords:['mona','lisa','painting','leonardo','rembrandt','louvre'],match:/^(?:the )?mona lisa was painted by leonardo da vinci[.!]?$/i,contradict:/^(?:the )?mona lisa was painted by (?:rembrandt|picasso|van gogh)[.!]?$/i},
{id:'ev-3',topic:'Technology',source:'ISRO',title:'Release of Chandrayaan-3 science data',url:'https://www.isro.gov.in/ISRO_EN/Release_of_Chandrayaan-3_science_data_to_the_Scientific_Community.html',text:'ISRO records that the Chandrayaan-3 lander touched down on the Moon on 23 August 2023.',keywords:['chandrayaan','moon','landing','landed','isro','2023','august'],match:/^chandrayaan[- ]?3(?: lander)? (?:landed|soft-landed|touched down)(?: on the moon)? on (?:23 august 2023|august 23,? 2023|23 aug 2023)[.!]?$/i,contradict:/^chandrayaan[- ]?3(?: lander)? (?:landed|soft-landed|touched down)(?: on the moon)? (?:on |in )(?:\d{1,2} \w+ )?(?:2020|2021|2022|2024|2025)[.!]?$/i},
{id:'ev-4',topic:'Science',source:'NASA',title:'Earth facts',url:'https://science.nasa.gov/earth/facts/',text:'Earth is the third planet from the Sun.',keywords:['earth','planet','sun'],match:/^earth is the third planet from the sun[.!]?$/i,contradict:/^earth is the (?:first|second|fourth|fifth) planet from the sun[.!]?$/i}
];
export const articles=[
{id:'a1',topic:'Technology',region:'India',source:'NewsLens Demo Desk',title:'Chandrayaan-3: a milestone in lunar exploration',summary:'An explainer looks at the mission’s landing and scientific objectives. Historical training scenario, not a current headline.',date:'2026-12-28',tone:'Positive',event:'Space exploration',link:evidence[2].url},
{id:'a2',topic:'Science',region:'Global',source:'NewsLens Demo Wire',title:'Why the Moon matters to Earth',summary:'An educational overview of Earth’s natural satellite and observational science.',date:'2026-12-28',tone:'Neutral',event:'Space exploration',link:evidence[0].url},
{id:'a3',topic:'Culture',region:'Europe',source:'NewsLens Demo Culture',title:'Tracing the history of the Mona Lisa',summary:'A museum-based example of how art attribution can be checked against collection records.',date:'2026-12-27',tone:'Neutral',event:'Museum collections',link:evidence[1].url},
{id:'a4',topic:'Technology',region:'India',source:'NewsLens Demo Research',title:'Research data provides new paths for lunar study',summary:'A sample analysis of the scientific data announcement from ISRO.',date:'2026-12-27',tone:'Positive',event:'Space exploration',link:evidence[2].url},
{id:'a5',topic:'Science',region:'Global',source:'NewsLens Demo Wire',title:'How to verify planetary facts online',summary:'A classroom example of evidence evaluation and source transparency.',date:'2026-12-26',tone:'Neutral',event:'Evidence literacy',link:evidence[3].url},
{id:'a6',topic:'Education',region:'India',source:'NewsLens Demo Desk',title:'Students investigate the difference between claims and opinions',summary:'A fictional editorial learning exercise about critical reading.',date:'2026-12-26',tone:'Positive',event:'Evidence literacy',link:''},
{id:'a7',topic:'Business',region:'Global',source:'NewsLens Demo Research',title:'Analysts debate conflicting economic forecasts',summary:'Synthetic teaching scenario: forecasts can use different assumptions and time horizons.',date:'2026-12-25',tone:'Mixed',event:'Economic outlook',link:''},
{id:'a8',topic:'Politics',region:'India',source:'NewsLens Demo Wire',title:'Public policy debate draws competing interpretations',summary:'Fictional neutral training item examining how framing changes emphasis; no real person or party is named.',date:'2026-12-25',tone:'Mixed',event:'Policy debate',link:''},
{id:'a9',topic:'Environment',region:'Global',source:'NewsLens Demo Desk',title:'Researchers discuss climate data quality',summary:'Synthetic newsroom item demonstrating how to compare evidence and uncertainty.',date:'2026-12-24',tone:'Neutral',event:'Environment',link:''}
];
export const examples=['Earth has one natural satellite, the Moon.','The Mona Lisa was painted by Rembrandt.','Chandrayaan-3 landed on 23 August 2023.','A new undisclosed experiment proves all satellites are artificial.'];
const stop=new Set('a an the and is was were to on in of as by at with for from that this it has have had be are'.split(' '));
export const tokens=t=>String(t).toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(w=>!stop.has(w))||[];
export function similarity(a,b){const x=new Set(tokens(a)),y=new Set(tokens(b));return [...x].filter(v=>y.has(v)).length/Math.max(1,Math.sqrt(x.size*y.size))}
export function vectorRelevance(claim,id){const terms=new Set(tokens(claim));const vec=corpusVectors.vectors[corpusVectors.ids.indexOf(id)];const q=corpusVectors.vocabulary.map(x=>Number(terms.has(x)));const norm=Math.sqrt(q.reduce((a,b)=>a+b*b,0));return norm&&vec?vec.reduce((a,b,i)=>a+b*q[i]/norm,0):0}
export function verify(text){
 const start=Date.now();const claims=String(text).trim().split(/(?<=[.!?])\s+|\n+/).filter(Boolean).slice(0,20);
 const items=claims.map(claim=>{const ranked=evidence.map(e=>({e,score:vectorRelevance(claim,e.id)})).filter(x=>x.score>=.18).sort((a,b)=>b.score-a.score).slice(0,3);
 let verdict='Insufficient evidence';let rationale='No matching assertion in the limited offline evidence collection. Search primary sources before drawing a conclusion.';
 const matched=ranked.find(({e})=>e.contradict.test(claim)||e.match.test(claim));
 // Negation and multi-predicate statements are intentionally abstained from.
 if(/\b(not|never|no longer|isn.t|wasn.t|didn.t|except|but)\b/i.test(claim)||/\band\b/i.test(claim)){rationale='Compound or negated claim; the narrow rules cannot safely resolve it.'}
 else if(/\b(i think|i believe|in my opinion|best|worst|beautiful)\b/i.test(claim)){verdict='Opinion';rationale='This wording expresses a subjective assessment.'}
 else if(matched){const e=matched.e;verdict=e.contradict.test(claim)?'Contradicted':'Supported';rationale='A narrow, predefined assertion pattern matched the curated primary-source record. Independent review is recommended.'}
 return {claim,verdict,rationale,evidence:ranked.map(({e,score})=>({id:e.id,title:e.title,source:e.source,url:e.url,text:e.text,relevance:Math.round(score*100)}))};});
 return {id:'v-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),text:String(text),items,created:new Date().toISOString(),duration:Date.now()-start,mode:'Offline demo corpus',agents:[{name:'Claim parser',status:'Completed',detail:items.length+' assertions'},{name:'Evidence retriever',status:'Completed',detail:'NumPy-generated cosine vector search over '+evidence.length+' curated primary sources'},{name:'Assertion matcher',status:'Completed',detail:'Conservative rules with abstention'},{name:'Supervisor',status:'Completed',detail:'Provenance and uncertainty included'}]};
}
export function sentiment(text){
 const terms=String(text).toLowerCase().match(/\b\w{2,}\b/g)||[];const counts={};for(const term of terms)if(Object.hasOwn(model.vocabulary,term))counts[term]=(counts[term]||0)+1;
 const scores=model.intercept.map((base,i)=>base+Object.entries(counts).reduce((s,[term,n])=>s+model.coef[i][model.vocabulary[term]]*n,0));
 const exp=scores.map(x=>Math.exp(x-Math.max(...scores)));const probs=exp.map(x=>x/exp.reduce((a,b)=>a+b,0));const ranked=probs.map((p,i)=>({label:model.classes[i],score:Math.round(p*100)})).sort((a,b)=>b.score-a.score);
 return {label:Object.keys(counts).length?ranked[0].label:'Neutral',scores:ranked,total:terms.length,matched:Object.keys(counts).length,method:'Trained logistic-regression baseline on 30 synthetic English examples. Not a validated political sentiment model.'};
}
export function compare(a,b){const A=new Set(tokens(a)), B=new Set(tokens(b));return {similarity:Math.round(similarity(a,b)*100),shared:[...A].filter(t=>B.has(t)).slice(0,30),uniqueA:[...A].filter(t=>!B.has(t)).slice(0,20),uniqueB:[...B].filter(t=>!A.has(t)).slice(0,20),sentimentA:sentiment(a),sentimentB:sentiment(b)}}
export function countBy(arr,key){return Object.entries(arr.reduce((o,v)=>(o[v[key]]=(o[v[key]]||0)+1,o),{})).sort((a,b)=>b[1]-a[1]);}
export function recommend(preferences){return [...articles].sort((a,b)=>Number(preferences.includes(b.topic))-Number(preferences.includes(a.topic))||b.date.localeCompare(a.date))}
export function safeJson(value,fallback){try{return JSON.parse(value)||fallback}catch{return fallback}}
