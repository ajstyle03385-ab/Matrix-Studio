import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source=fs.readFileSync(new URL('../lib/security.ts',import.meta.url),'utf8');
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {sameOrigin,canonicalPath,createRateLimiter,readLimitedBody,securityHeaders}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('cross-site mutations are denied even when Origin is absent',()=>{
 assert.equal(sameOrigin(new Request('https://site.test/api/reports',{headers:{'sec-fetch-site':'cross-site'}})),false);
 assert.equal(sameOrigin(new Request('https://site.test/api/reports',{headers:{origin:'https://evil.test'}})),false);
 assert.equal(sameOrigin(new Request('https://site.test/api/reports',{headers:{origin:'https://site.test'}})),true);
});
test('bounded reader checks actual bytes, including chunked bodies and Unicode',async()=>{
 assert.equal(await readLimitedBody(new Request('https://site.test',{method:'POST',body:'hello'}),5),'hello');
 await assert.rejects(readLimitedBody(new Request('https://site.test',{method:'POST',body:'\u00e9\u00e9\u00e9'}),5),e=>e.status===413);
 const stream=new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('123'));c.enqueue(new TextEncoder().encode('456'));c.close();}});
 await assert.rejects(readLimitedBody(new Request('https://site.test',{method:'POST',body:stream,duplex:'half'}),5),e=>e.status===413);
});
test('rate limiter isolates keys, resets expired windows and bounds memory',()=>{
 const allow=createRateLimiter(2);assert.equal(allow('a',2,0),true);assert.equal(allow('a',2,1),true);assert.equal(allow('a',2,2),false);assert.equal(allow('b',2,2),true);assert.equal(allow('c',2,3),false);assert.equal(allow('a',2,60001),true);
});
test('URL normalization preserves query handling, assets and unknown routes',()=>{
 assert.equal(canonicalPath('/About-US/'),'/about-us');assert.equal(canonicalPath('/BLOG/My-Post/'),'/blog/my-post');assert.equal(canonicalPath('/api/blog/media/ABC'),'/api/blog/media/ABC');assert.equal(canonicalPath('/missing/'),'/missing/');
});
test('production CSP uses nonces without eval or inline script permission',()=>{
 const headers=securityHeaders('testnonce',false);assert.match(headers['Content-Security-Policy'],/script-src 'self' 'nonce-testnonce';/);assert.ok(!headers['Content-Security-Policy'].includes('unsafe-eval'));assert.equal(headers['X-Content-Type-Options'],'nosniff');
});
