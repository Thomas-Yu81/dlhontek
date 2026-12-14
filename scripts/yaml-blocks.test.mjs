// 回归测试：导入脚本不得破坏 body 之外的字段。
// 运行：node --test scripts/
import test from 'node:test';
import assert from 'node:assert/strict';
import { setBlock, setBodyLang } from './yaml-blocks.mjs';

const SRC = `model: "HT-LDE"
category: flow
tags: ["4-20mA"]
images:
  - "/images/products/ht-lde/ht-lde-1.jpg"
body:
  zh: |-
    <p>中文正文</p>
  en: |-
    <p>English body</p>
`;

test('setBlock 只替换目标块，其后的 body 必须保留', () => {
  const out = setBlock(SRC, 'images', 'images:\n  - "/new/a.jpg"');
  assert.match(out, /- "\/new\/a\.jpg"/);
  assert.ok(!out.includes('ht-lde-1.jpg'), '旧图片应被替换');
  assert.match(out, /^body:$/m, 'body 块不能被吞掉');
  assert.match(out, /中文正文/, 'body 内容必须保留');
  assert.match(out, /category: flow/, '其他字段必须保留');
});

test('setBodyLang 只替换指定语言，另一种语言原样保留', () => {
  const out = setBodyLang(SRC, 'zh', '<p>新中文</p>');
  assert.match(out, /新中文/);
  assert.ok(!out.includes('中文正文'), '旧中文应被替换');
  assert.match(out, /English body/, '英文正文必须保留');
  assert.match(out, /^  en: \|-$/m);
});

test('setBodyLang 写入英文时中文保留且顺序为 zh 在前', () => {
  const out = setBodyLang(SRC, 'en', '<p>New English</p>');
  assert.match(out, /New English/);
  assert.ok(!out.includes('English body'));
  assert.match(out, /中文正文/);
  const zhAt = out.indexOf('  zh:');
  const enAt = out.indexOf('  en:');
  assert.ok(zhAt > 0 && enAt > zhAt, 'zh 应排在 en 之前');
});

test('无 body 块时追加，不覆盖已有内容', () => {
  const src = 'model: "X"\ncategory: flow\n';
  const out = setBodyLang(src, 'zh', '<p>正文</p>');
  assert.match(out, /model: "X"/);
  assert.match(out, /^body:$/m);
  assert.match(out, /正文/);
});

test('多行 HTML 按 4 空格缩进，空行不产生尾随空格', () => {
  const out = setBodyLang(SRC, 'zh', '<h2>A</h2>\n<p>B</p>\n\n<p>C</p>');
  assert.match(out, /^ {4}<h2>A<\/h2>$/m);
  assert.match(out, /^ {4}<p>B<\/p>$/m);
  assert.ok(!/ +$/m.test(out), '不应出现行尾空格');
});
