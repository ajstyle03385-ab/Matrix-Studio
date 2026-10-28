import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

function source(file) { return fs.readFileSync(new URL(file, import.meta.url), 'utf8'); }
function moduleUrl(code) {
 const compiled=ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 return 'data:text/javascript;base64,'+Buffer.from(compiled).toString('base64');
}
const guideUrl=moduleUrl(source('../lib/home-guide.ts'));
const policyUrl=moduleUrl(source('../lib/indexing-policy.ts'));
const seoUrl=moduleUrl(source('../lib/seo.ts').replace("'./indexing-policy'",JSON.stringify(policyUrl)).replace("'./home-guide'",JSON.stringify(guideUrl)));
const seo=await import(seoUrl);

test('article metadata resolves canonical and uploaded cover image to the same origin',()=>{
 const m=seo.pageMetadata('Article','Description','/blog/example','/api/blog/media/example');
 assert.equal(m.alternates.canonical,seo.SITE_URL+'/blog/example');
 assert.equal(m.openGraph.url,m.alternates.canonical);
 assert.equal(m.openGraph.images[0].url,seo.SITE_URL+'/api/blog/media/example');
 assert.equal(m.twitter.card,'summary_large_image');
 const home=seo.pageMetadata('Home','Home description','/');
 assert.equal(home.openGraph.images[0].url,seo.SITE_URL+'/logo-512.png');
 assert.equal(home.twitter.card,'summary');
});
test('editable schema content cannot break out of its JSON script element',()=>{
 const value={headline:'</script><script>alert("x")</script> & example'};
 const encoded=seo.serializeJsonLd(value);
 assert.ok(!encoded.includes('<'));
 assert.deepEqual(JSON.parse(encoded),value);
});
test('production crawler policy keeps article images accessible and staging closed',async()=>{
 const code=source('../app/robots.ts');
 for(const production of [true,false]){
  const dependency=moduleUrl(`export const canIndex=${production}; export const SITE_URL='https://example.com';`);
  const {default:robots}=await import(moduleUrl(code.replace("'@/lib/seo'",JSON.stringify(dependency))));
  const policy=robots();
  assert.equal(policy.sitemap,'https://example.com/sitemap.xml');
  if(production) assert.ok(policy.rules.allow.includes('/api/blog/media/'));
  else assert.equal(policy.rules.disallow,'/');
 }
});

test('translated public pages have reciprocal language alternatives and self canonicals',()=>{
 for(const path of seo.translatedPaths){const english=seo.pageMetadata('English','English description',path);const esPath='/es'+(path==='/'?'':path);const spanish=seo.pageMetadata('Spanish','Spanish description',esPath);assert.deepEqual(english.alternates.languages,spanish.alternates.languages);assert.equal(spanish.alternates.canonical,seo.SITE_URL+esPath);assert.equal(spanish.openGraph.locale,'es_ES');}
 assert.equal(seo.pageMetadata('Post','Original editorial content','/blog/example').alternates.languages,undefined);
});

const {searchIndexingAllowed}=await import(policyUrl);
test('public Vercel production is indexable while previews, dev and explicit opt-outs stay private',()=>{
 assert.equal(searchIndexingAllowed({NODE_ENV:'production',VERCEL_ENV:'production'}),true);
 assert.equal(searchIndexingAllowed({NODE_ENV:'production',VERCEL_ENV:'preview',SEO_INDEXABLE:'true'}),false);
 assert.equal(searchIndexingAllowed({NODE_ENV:'development',SEO_INDEXABLE:'true'}),false);
 assert.equal(searchIndexingAllowed({NODE_ENV:'production',VERCEL_ENV:'production',SEO_NOINDEX:'true'}),false);
 assert.equal(searchIndexingAllowed({NODE_ENV:'production',VERCEL_ENV:'production',SEO_INDEXABLE:'false'}),false);
 assert.equal(searchIndexingAllowed({NODE_ENV:'production'}),false);
});
