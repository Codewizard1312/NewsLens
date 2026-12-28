// Ephemeral, seeded SQLite demo database; no user-identifiable data stored here.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const seed=JSON.parse(readFileSync(new URL('./seed.json',import.meta.url),'utf8'));
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE articles(id TEXT PRIMARY KEY, topic TEXT NOT NULL, region TEXT NOT NULL, data TEXT NOT NULL); CREATE TABLE evidence(id TEXT PRIMARY KEY, source TEXT NOT NULL, data TEXT NOT NULL); CREATE INDEX article_topic ON articles(topic);');
const articleInsert=db.prepare('INSERT INTO articles VALUES(?,?,?,?)');
for(const a of seed.articles)articleInsert.run(a.id,a.topic,a.region,JSON.stringify(a));
const evidenceInsert=db.prepare('INSERT INTO evidence VALUES(?,?,?)');
for(const e of seed.evidence)evidenceInsert.run(e.id,e.source,JSON.stringify(e));
export function catalog(){return {articles:db.prepare('SELECT data FROM articles ORDER BY id').all().map(r=>JSON.parse(r.data)),evidence:db.prepare('SELECT data FROM evidence ORDER BY id').all().map(r=>JSON.parse(r.data))}}
export function health(){return {articles:db.prepare('SELECT count(*) AS n FROM articles').get().n,evidence:db.prepare('SELECT count(*) AS n FROM evidence').get().n}}
