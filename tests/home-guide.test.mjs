import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
async function moduleAt(file){const code=ts.transpileModule(fs.readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));}
const {defaultHomeGuide,guideHeadings}=await moduleAt('../lib/home-guide.ts');
const {validatePost}=await moduleAt('../lib/blog-policy.ts');
const {baseMatrix}=await moduleAt('../lib/matrix.ts');
test('starter homepage guide can be published with the existing CMS validation',()=>{assert.equal(validatePost({...defaultHomeGuide,status:'published'}).title,defaultHomeGuide.title);});
test('the editorial worked example agrees with the actual calculator',()=>{const matrix=baseMatrix('1992-06-15');assert.deepEqual([matrix.outer[0],matrix.outer[2],matrix.outer[4],matrix.outer[6],matrix.center],[15,6,21,6,12]);});
test('contents links target stable unique heading blocks, including duplicate headings',()=>{assert.deepEqual(guideHeadings('## One\n\ntext\n\n### Subheading\n\n## One'),[{id:'guide-section-0',title:'One'},{id:'guide-section-3',title:'One'}]);const headings=guideHeadings(defaultHomeGuide.content);assert.equal(headings.length,defaultHomeGuide.content.split(/\n/).filter(line=>/^## /.test(line)).length);assert.equal(new Set(headings.map(h=>h.id)).size,headings.length);});
