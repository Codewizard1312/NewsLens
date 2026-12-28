import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import handler from './api/intelligence.js';
const ROOT=path.resolve('public');const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};
http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/api/intelligence'){let body='';for await(const c of req){body+=c;if(body.length>30000){res.writeHead(413);return res.end()}}req.body=body;res.status=n=>(res.statusCode=n,res);res.json=v=>res.end(JSON.stringify(v));return handler(req,res)}
 let file=path.resolve(ROOT,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!file.startsWith(ROOT+path.sep))throw Error('invalid path');
 const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(data)
 }catch{res.writeHead(404);res.end('Not found')}}).listen(process.env.PORT||3000,()=>console.log('NewsLens demo listening'));
