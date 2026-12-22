import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rebase } from './rebase.mjs';

test('站内链接加子路径前缀，外链和锚点不变', () => {
  const html =
    '<a href="/">a</a><a href="/en/products/">b</a><a href="https://x.com/">c</a><a href="#top">d</a>' +
    '<a href="tel:400">e</a><img src="//cdn.x/a.png"><a href="/dlhontek/x/">f</a>';
  assert.equal(
    rebase(html, '/dlhontek/'),
    '<a href="/dlhontek/">a</a><a href="/dlhontek/en/products/">b</a><a href="https://x.com/">c</a><a href="#top">d</a>' +
      '<a href="tel:400">e</a><img src="//cdn.x/a.png"><a href="/dlhontek/x/">f</a>',
  );
});

test('srcset、data-thumb 和 Pagefind baseUrl', () => {
  assert.equal(
    rebase('<source srcset="/a.webp 1x, /b.webp 2x"><i data-thumb="/t.jpg"></i>{ baseUrl: \'/\' }', '/r/'),
    '<source srcset="/r/a.webp 1x, /r/b.webp 2x"><i data-thumb="/r/t.jpg"></i>{ baseUrl: \'/r/\' }',
  );
});

test('单引号属性也加前缀', () => {
  assert.equal(rebase("<a href='/x/'><img src='/a.png'></a>", '/r/'), "<a href='/r/x/'><img src='/r/a.png'></a>");
});
