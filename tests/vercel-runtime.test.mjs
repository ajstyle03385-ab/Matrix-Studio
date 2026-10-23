import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {createRequire} from 'node:module';
import {createClient} from '@libsql/client';
const require=createRequire(import.meta.url);
function load(file,deps={}){const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const mod={exports:{}};new Function('require','module','exports',code)(name=>deps[name]??require(name),mod,mod.exports);return mod.exports;}
test('browser identities are signed and cannot be forged or reused after secret rotation',async()=>{
 const previous=process.env.BLOG_SESSION_SECRET;process.env.BLOG_SESSION_SECRET='test-only-reader-secret-at-least-32-chars';
 try{
  const reader=load('lib/reader-session.ts',{'./admin-crypto':load('lib/admin-crypto.ts')});
  const token=await reader.newReaderSession();assert.ok(token);assert.equal(await reader.readerId(token),token.split('.')[1]);
  assert.equal(await reader.readerId(token.replace(token.split('.')[1],crypto.randomUUID())),null);
  assert.equal(await reader.readerId(undefined),null);
  process.env.BLOG_SESSION_SECRET+='rotated';assert.equal(await reader.readerId(token),null);
 }finally{if(previous===undefined)delete process.env.BLOG_SESSION_SECRET;else process.env.BLOG_SESSION_SECRET=previous;}
});
test('Turso driver saves and reloads authors and article attribution with transactional revisions',async()=>{
 const client=createClient({url:'file::memory:'});
 const previous=process.env.TURSO_DATABASE_URL;process.env.TURSO_DATABASE_URL='file::memory:';
 try{
  for(const file of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())await client.executeMultiple(fs.readFileSync('drizzle/'+file,'utf8'));
  const schema=load('db/schema.ts');const adapter=load('db/index.ts',{'@libsql/client':{createClient:()=>client},'./schema':schema});const db=adapter.getDb();
  const security=load('lib/security.ts');
  const deps={'@/db':{getDb:()=>db},'@/db/schema':schema,'@/lib/security':security,'@/lib/blog-auth':{isBlogAdmin:async()=>true,validOrigin:security.sameOrigin},'@/lib/author-policy':load('lib/author-policy.ts'),'@/lib/blog-policy':load('lib/blog-policy.ts'),'@/lib/home-guide':{HOME_GUIDE_SLUG:'homepage-calculator-guide'},'@/app/chatgpt-auth':{getChatGPTUser:async()=>null}};
  const profiles=load('app/api/admin/profile/route.ts',deps),articles=load('app/api/admin/blog/route.ts',deps);
  const request=(body,method='POST')=>new Request('https://site.test/api/admin/blog',{method,headers:{Origin:'https://site.test','Content-Type':'application/json'},body:JSON.stringify(body)});
  let response=await profiles.PUT(request({name:'Runtime test author',slug:'runtime-test-author',bio:'A fixture author used only to verify the Turso database driver.',experience:'',expertise:'',photo:'',links:[],published:true},'PUT'));assert.equal(response.status,200);const author=(await response.json()).profile;
  response=await articles.POST(request({title:'Runtime test article',slug:'runtime-test-article',excerpt:'Test excerpt',content:'Test article',category:'Test',author:'Ignored byline',authorId:author.userId,coverImage:'',coverAlt:'',status:'draft'}));assert.equal(response.status,201);const created=(await response.json()).post;
  assert.equal(created.author,author.name);assert.equal(created.authorId,author.userId);
  const reloaded=(await(await articles.GET()).json()).posts[0];assert.equal(reloaded.authorId,author.userId);
  response=await articles.POST(request({...created,title:'Changed article'}));assert.equal(response.status,200);
  response=await articles.POST(request({...created,title:'Stale change',authorId:'',useAuthorProfile:false}));assert.equal(response.status,409);
  assert.equal((await(await articles.GET()).json()).posts[0].authorId,author.userId);
 }finally{client.close();if(previous===undefined)delete process.env.TURSO_DATABASE_URL;else process.env.TURSO_DATABASE_URL=previous;}
});
