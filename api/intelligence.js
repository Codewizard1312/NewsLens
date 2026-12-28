import {liveFeed} from '../database/feeds.js';
import {verify, sentiment, compare, articles, evidence} from '../public/engine.js';
import {catalog,health} from '../database/catalog.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json');
 if(req.method==='GET'&&new URL(req.url,'http://localhost').searchParams.get('mode')==='live') return res.status(200).json(await liveFeed());
 if(req.method==='GET') return res.status(200).json({status:'ok',mode:'demo',database:'SQLite in-memory seeded catalog; private browser history',...health(),catalog:catalog()});
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 let data=req.body;try{if(typeof data==='string')data=JSON.parse(data)}catch{return res.status(400).json({error:'Invalid JSON'})}
 if(!data||typeof data.text!=='string'||!data.text.trim()||data.text.length>12000)return res.status(400).json({error:'Text must contain 1–12000 characters'});
 const {action,text,other}=data;
 if(action==='verify')return res.status(200).json(verify(text));
 if(action==='sentiment')return res.status(200).json(sentiment(text));
 if(action==='compare'&&typeof other==='string'&&other.length<=12000)return res.status(200).json(compare(text,other));
 return res.status(400).json({error:'Unknown action or missing comparison text'});
}
