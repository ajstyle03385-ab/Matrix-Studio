import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {createRequire} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
const require=createRequire(import.meta.url);
function load(file,deps={}){const code=ts.transpileModule(fs.readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const loaded={exports:{}};new Function('require','module','exports',code)(name=>deps[name]??require(name),loaded,loaded.exports);return loaded.exports;}
test('author attribution is explicit, transactional and protected by article revisions',async()=>{
 const sqlite=new DatabaseSync(':memory:');
 for(const file of ['0001_organic_boom_boom.sql','0002_author_profiles.sql'])sqlite.exec(fs.readFileSync(new URL('../drizzle/'+file,import.meta.url),'utf8'));
 function prepare(query,params=[]){return {bind(...values){return prepare(query,values);},async all(){return {results:sqlite.prepare(query).all(...params),success:true,meta:{}};},async raw(){return sqlite.prepare(query).all(...params).map(row=>Object.values(row));},async run(){return {results:[],success:true,meta:sqlite.prepare(query).run(...params)};}};}
 const client={prepare,async batch(statements){sqlite.exec('BEGIN');try{const results=[];for(const stmt of statements)results.push(await stmt.all());sqlite.exec('COMMIT');return results;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
 const schema=load('../db/schema.ts');const db=require('drizzle-orm/d1').drizzle(client,{schema});const security=load('../lib/security.ts');
 const deps={'@/db':{getDb:()=>db},'@/db/schema':schema,'@/app/chatgpt-auth':{getChatGPTUser:async()=>({userId:'qa-owner',email:'qa@example.invalid'})},'@/lib/security':security,'@/lib/blog-auth':{isBlogAdmin:async()=>true,validOrigin:security.sameOrigin},'@/lib/author-policy':load('../lib/author-policy.ts'),'@/lib/blog-policy':load('../lib/blog-policy.ts'),'@/lib/home-guide':{HOME_GUIDE_SLUG:'homepage-calculator-guide'}};
 const route=load('../app/api/admin/blog/route.ts',deps);
 const post={title:'QA draft',slug:'qa-draft',excerpt:'QA only',content:'QA only',category:'QA',author:'Unlinked byline',coverImage:'',coverAlt:'',status:'draft',useAuthorProfile:true};
 const request=body=>new Request('https://site.test/api/admin/blog',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://site.test'},body:JSON.stringify(body)});
 assert.equal((await route.POST(request(post))).status,400,'missing profile must not invent an author');
 await db.insert(schema.authorProfiles).values({userId:'qa-owner',slug:'qa-only',name:'QA test identity',bio:'A test fixture used only in an isolated in-memory database.',experience:'',expertise:'',photo:'',linksJson:'[]',published:true,updatedAt:1});
 let response=await route.POST(request(post));assert.equal(response.status,201);const created=(await response.json()).post;assert.equal(created.author,'QA test identity');assert.equal(sqlite.prepare('select count(*) as n from article_authors').get().n,1);
 response=await route.POST(request({...created,title:'Updated draft',useAuthorProfile:false}));assert.equal(response.status,200);assert.equal(sqlite.prepare('select count(*) as n from article_authors').get().n,0);
 response=await route.POST(request({...created,useAuthorProfile:true}));assert.equal(response.status,409);assert.equal(sqlite.prepare('select count(*) as n from article_authors').get().n,0,'stale edits cannot change attribution');
 const updated=(await(await route.GET()).json()).posts[0];response=await route.POST(request({...updated,useAuthorProfile:true}));assert.equal(response.status,200);assert.equal(sqlite.prepare('select count(*) as n from article_authors').get().n,1);
 response=await route.POST(request({...post,slug:'qa-draft'}));assert.equal(response.status,409);assert.equal(sqlite.prepare('select count(*) as n from blog_posts').get().n,1);
 const profiles=load('../app/api/admin/profile/route.ts',deps);
 const authorRequest=body=>new Request('https://site.test/api/admin/profile',{method:'PUT',headers:{'Content-Type':'application/json',Origin:'https://site.test'},body:JSON.stringify(body)});
 const author={slug:'second-author',name:'Second author',bio:'A different author profile for verifying persistent selection.',experience:'',expertise:'',photo:'',links:[],published:true};
 const saved=await profiles.PUT(authorRequest(author));assert.equal(saved.status,200);const second=(await saved.json()).profile;
 const listed=(await(await profiles.GET()).json()).profiles;assert.equal(listed.length,2);assert.ok(listed.some(p=>p.userId===second.userId));
 const selection=await route.POST(request({...post,slug:'second-article',authorId:second.userId}));assert.equal(selection.status,201);const selected=(await selection.json()).post;assert.equal(selected.author,'Second author');assert.equal(selected.authorId,second.userId);
 const reloaded=(await(await route.GET()).json()).posts.find(p=>p.id===selected.id);assert.equal(reloaded.authorId,second.userId);
 assert.equal((await route.POST(request({...selected,authorId:'missing-author'}))).status,400);
 assert.equal((await profiles.PUT(authorRequest({...second,published:false}))).status,200);
 assert.equal((await route.POST(request({...selected}))).status,400,'unpublished authors cannot be attributed');
 const denied=load('../app/api/admin/profile/route.ts',{...deps,'@/lib/blog-auth':{isBlogAdmin:async()=>false,validOrigin:security.sameOrigin}});
 assert.equal((await denied.GET()).status,403);assert.equal((await denied.PUT(authorRequest(author))).status,403);
 sqlite.close();
});
