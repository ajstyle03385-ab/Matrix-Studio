import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
function load(relative, dependencies = {}) {
  const source = fs.readFileSync(new URL(relative, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX,
  } }).outputText;
  const loadedModule = { exports: {} };
  new Function('require', 'module', 'exports', compiled)(
    name => dependencies[name] ?? require(name), loadedModule, loadedModule.exports,
  );
  return loadedModule.exports;
}
const policy = load('../lib/blog-policy.ts');
const RichText = load('../app/blog/rich-text.tsx', { '@/lib/blog-policy': policy }).default;
const { defaultHomeGuide: guide } = load('../lib/home-guide.ts');
const { baseMatrix } = load('../lib/matrix.ts');

test('homepage renders two real tables and nine FAQs within the content brief', () => {
  const html = renderToStaticMarkup(React.createElement(RichText, { content: guide.content }));
  assert.equal((html.match(/<table>/g) || []).length, 2);
  assert.equal((html.match(/<h3>/g) || []).length, 9);
  assert.ok(guide.content.split(/\s+/).length >= 1500);
  assert.equal((guide.content.match(/Your Matrix Destiny/g) || []).length, 6);
  assert.ok(`${guide.title} - Your Matrix Destiny`.length < 60);
  assert.ok(guide.excerpt.startsWith('Watch'));
  assert.ok(guide.excerpt.length < 155);
  assert.equal(baseMatrix('1992-06-15').center, 12);
});

test('article tables escape HTML and reject unsafe link protocols', () => {
  const content = '| Topic | Link |\n| --- | --- |\n| <img src=x onerror=alert(1)> | [Bad](javascript:alert) |';
  const html = renderToStaticMarkup(React.createElement(RichText, { content }));
  assert.ok(html.includes('<table>'));
  assert.ok(html.includes('&lt;img'));
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(html.includes('scope="col"'));
});

test('malformed tables fall back to text without dropping cells', () => {
  const html = renderToStaticMarkup(React.createElement(RichText, {
    content: '| One | Two |\n| --- | --- |\n| A | B | Extra |',
  }));
  assert.ok(!html.includes('<table>'));
  assert.ok(html.includes('Extra'));
});
