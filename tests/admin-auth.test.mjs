import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {pbkdf2Sync} from 'node:crypto';
const code=ts.transpileModule(fs.readFileSync('lib/admin-crypto.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const mod={exports:{}};new Function('module','exports',code)(mod,mod.exports);
const {verifyPassword,createSession,verifySession,SESSION_SECONDS}=mod.exports;
test('password verification rejects wrong passwords and malformed hashes',async()=>{
 const salt='0123456789abcdef0123456789abcdef',password='test-only-password';
 const hash=['pbkdf2',100000,salt,pbkdf2Sync(password,salt,100000,32,'sha256').toString('hex')].join('$');
 assert.equal(await verifyPassword(password,hash),true);
 assert.equal(await verifyPassword(password,'base64:'+Buffer.from(hash).toString('base64')),true);
 assert.equal(await verifyPassword('wrong',hash),false);
 assert.equal(await verifyPassword(password,'invalid'),false);
});
test('signed admin sessions reject forgery, expiration and secret rotation',async()=>{
 const secret='test-only-secret-with-sufficient-length',now=1700000000000;
 const token=await createSession(secret,now);
 assert.equal(await verifySession(token,secret,now),true);
 assert.equal(await verifySession(token,secret,now+SESSION_SECONDS*1000),false);
 assert.equal(await verifySession(token,secret+'rotated',now),false);
 assert.equal(await verifySession(token.replace(/^\d+/, '9999999999'),secret,now),false);
 assert.equal(await verifySession('malformed',secret,now),false);
});

// Exercise the route against the same SQL migration used by the Worker.
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
function load(file,deps={}){const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const m={exports:{}};new Function('require','module','exports',source)(name=>deps[name]??require(name),m,m.exports);return m.exports;}
test('login requires valid credentials, limits failures persistently, and sets protected cookies',async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0003_admin_login_attempts.sql','utf8'));
 const salt='0123456789abcdef0123456789abcdef';
 const env={BLOG_ADMIN_USERNAME:'admin',BLOG_SESSION_SECRET:'test-only-secret-with-sufficient-length',TURSO_DATABASE_URL:'file:test-only',BLOG_ADMIN_PASSWORD_HASH:['pbkdf2',100000,salt,pbkdf2Sync('test-password',salt,100000,32,'sha256').toString('hex')].join('$')};
 const saved={};for(const [key,value] of Object.entries(env)){saved[key]=process.env[key];process.env[key]=value;}
 const client={async execute({sql,args}){return {rows:db.prepare(sql).all(...args)};}};
 const security=load('lib/security.ts');
 const route=load('app/api/admin/login/route.ts',{'@/db':{getDatabaseClient:()=>client},'@/lib/blog-auth':{ADMIN_COOKIE:'matrix_admin',validOrigin:security.sameOrigin},'@/lib/admin-crypto':mod.exports,'@/lib/security':security});
 const request=(password,origin='https://site.test')=>new Request('https://site.test/api/admin/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({username:'admin',password})});
 assert.equal((await route.POST(request('test-password','https://attacker.test'))).status,403);
 assert.equal((await route.POST(request('wrong'))).status,401);
 const success=await route.POST(request('test-password'));assert.equal(success.status,200);
 const cookie=success.headers.get('set-cookie');for(const flag of ['HttpOnly','SameSite=Strict','Secure','Max-Age=28800'])assert.ok(cookie.includes(flag));
 for(let i=0;i<5;i++)assert.equal((await route.POST(request('wrong'))).status,401);
 assert.equal((await route.POST(request('test-password'))).status,429);
 const logout=await route.DELETE(request(''));assert.ok(logout.headers.get('set-cookie').includes('Max-Age=0'));
 for(const key of Object.keys(env)){if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key];}
 db.close();
});
