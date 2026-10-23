import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../lib/matrix.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {reduce22,validateDate,validateInput,baseMatrix,calculate}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
test('22 reduction preserves valid values and applies digit sums',()=>{assert.equal(reduce22(22),22);assert.equal(reduce22(29),11);assert.equal(reduce22(1995),6);assert.throws(()=>reduce22(0));});
test('rejects impossible dates and future dates',()=>{assert.throws(()=>validateDate('2023-02-29'));assert.throws(()=>validateDate('2025-04-31'));assert.throws(()=>validateDate('2099-01-01'));assert.equal(validateDate('2024-02-29'),'2024-02-29');});
test('hand-calculated draft case: 15 June 1995',()=>{const m=baseMatrix('1995-06-15');assert.deepEqual(m.outer,[15,21,6,12,6,15,9,6]);assert.equal(m.center,9);});
test('different dates can produce different matrices; names do not affect values',()=>{const a=calculate(validateInput({mode:'personal',name:'A',dob:'1995-06-15'}));const b=calculate(validateInput({mode:'personal',name:'B',dob:'1997-09-21'}));assert.notDeepEqual(a.matrix,b.matrix);assert.deepEqual(a.matrix,calculate({...a.input,name:'Other'}).matrix);});
test('compatibility is symmetric and every matrix value remains in range',()=>{const input={mode:'compatibility',name:'A',dob:'1995-06-15',partnerName:'B',partnerDob:'1997-09-21'};const a=calculate(validateInput(input));const b=calculate(validateInput({...input,dob:input.partnerDob,partnerDob:input.dob}));assert.deepEqual(a.matrix,b.matrix);for(const n of [...a.matrix.outer,...a.matrix.inner,a.matrix.center])assert.ok(n>=1&&n<=22);});
test('all months and days across leap and non-leap years remain valid and deterministic',()=>{for(const y of [1900,1995,2000,2024])for(let m=1;m<=12;m++)for(let d=1;d<=31;d++){const date=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;try{validateDate(date);}catch{continue;}const result=baseMatrix(date);for(const n of [...result.outer,...result.inner,result.center])assert.ok(Number.isInteger(n)&&n>=1&&n<=22);assert.deepEqual(result,baseMatrix(date));}});
test('rejects incomplete pair and adult child input',()=>{assert.throws(()=>validateInput({mode:'compatibility',name:'A',dob:'1995-06-15'}));assert.throws(()=>validateInput({mode:'child',name:'A',dob:'1995-06-15'}));assert.throws(()=>validateInput({mode:'personal',name:' ',dob:'1995-06-15'}));});

test('mode-specific libraries have complete, unique and chart-grounded reflections',()=>{
 for(const [mode,total] of [['personal',27],['compatibility',9],['child',13]]){
  const result=calculate({mode,name:'Example',dob:mode==='child'?'2020-06-15':'1995-06-15',partnerName:'Partner',partnerDob:'1997-09-21'});
  assert.equal(result.sections.length,total);
  assert.equal(new Set(result.sections.map(s=>s.id)).size,total);
  assert.equal(result.contentVersion,'studio-reflections-v2');
  const chartNumbers=[result.matrix.center,...result.matrix.outer];
  for(const section of result.sections){assert.ok(chartNumbers.includes(section.number));assert.ok(section.text.length>60);assert.ok(section.practice.length>20);assert.ok(section.question.endsWith('?'));}
 }
});
test('expanded readings remain deterministic and preserve the existing calculation method',()=>{
 const input={mode:'personal',name:'Example',dob:'1995-06-15'};
 const result=calculate(input);
 assert.deepEqual(result,calculate(input));
 assert.deepEqual(result.matrix,baseMatrix(input.dob));
 assert.equal(result.method,'studio-draft-v1');
 assert.notDeepEqual(result.sections.map(s=>s.number),calculate({...input,dob:'1997-09-21'}).sections.map(s=>s.number));
});
