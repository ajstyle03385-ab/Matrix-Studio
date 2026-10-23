import assert from 'node:assert/strict';
const base=process.argv[2]||'http://localhost:5180';
let checks=0;
const paths=['/','/about-us','/contact-us','/dmca','/terms-and-conditions','/blog','/author','/es','/es/about-us','/es/contact-us','/es/dmca','/es/terms-and-conditions'];
for(const path of paths){
 const response=await fetch(base+path);const html=await response.text();
 assert.equal(response.status,200,path);assert.ok(response.headers.get('content-security-policy')?.includes('nonce-'),path+' CSP');assert.match(response.headers.get('cache-control'),/no-store/);assert.equal(response.headers.get('x-content-type-options'),'nosniff');
 assert.match(html,new RegExp('<html[^>]+lang="'+(path.startsWith('/es')?'es':'en')+'"'));
 const canonicals=[...html.matchAll(/<link[^>]+rel="canonical"[^>]*>/g)];assert.equal(canonicals.length,1,path+' canonical count');assert.equal(new URL(canonicals[0][0].match(/href="([^"]+)"/)[1]).href,new URL(path,'https://yoursmatrixdestiny.com').href);
 assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length,1,path+' H1');
 for(const match of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g))JSON.parse(match[1]);
 if(!['/blog','/author'].includes(path)){assert.ok(html.includes('hrefLang="es"')||html.includes('hreflang="es"'),path+' Spanish alternate');assert.ok(html.includes('hrefLang="en"')||html.includes('hreflang="en"'),path+' English alternate');}
 checks++;console.log('PASS',path);
}
const robots=await(await fetch(base+'/robots.txt')).text();assert.match(robots,/Disallow: \//);assert.ok(robots.includes('https://yoursmatrixdestiny.com/sitemap.xml'));checks++;
const sitemap=await(await fetch(base+'/sitemap.xml')).text();assert.ok(!sitemap.includes('<loc>'),'noindex preview sitemap must be empty');checks++;
for(const path of ['/api/reports','/api/admin/blog','/api/admin/profile']){const response=await fetch(base+path);assert.ok([401,403].includes(response.status));assert.match(response.headers.get('cache-control'),/no-store/);checks++;}
const redirect=await fetch(base+'/About-US/',{redirect:'manual'});assert.equal(redirect.status,308);const normalized=await fetch(base+'/About-US/');assert.equal(normalized.status,200);assert.equal(new URL(normalized.url).pathname,'/about-us');checks++;
for(const mode of ['personal','compatibility','child']){const response=await fetch(base+'/api/calculate',{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify({mode,name:'QA',dob:mode==='child'?'2020-06-15':'1995-06-15',partnerName:'QA second',partnerDob:'1997-09-21'})});assert.equal(response.status,200);const data=await response.json();assert.equal(data.method,'studio-draft-v1');if(mode==='personal')assert.equal(data.matrix.center,9);checks++;}
const forbidden=await fetch(base+'/api/calculate',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://untrusted.invalid'},body:'{}'});assert.equal(forbidden.status,403);checks++;
const invalid=await fetch(base+'/api/calculate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'personal',name:'QA',dob:'2023-02-29'})});assert.equal(invalid.status,400);checks++;
const large=await fetch(base+'/api/calculate',{method:'POST',body:'x'.repeat(3001)});assert.equal(large.status,413);checks++;
const unknown=await fetch(base+'/es/not-a-page');assert.equal(unknown.status,404);checks++;
console.log('PASS',checks,'live HTTP checks');
