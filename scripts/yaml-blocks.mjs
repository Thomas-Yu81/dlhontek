// 对产品 YAML 做「只替换指定顶层块」的编辑，避免用正则改结构化数据。
// 目标：块之外的内容（注释、字段顺序、另一种语言的正文）原样保留。

const blockRange = (lines, key) => {
  const start = lines.findIndex((l) => new RegExp(`^${key}:`).test(l));
  if (start === -1) return null;
  let end = start + 1;
  while (end < lines.length && !/^\S/.test(lines[end])) end++;
  return [start, end];
};

/** 替换（或追加）一个顶层块，block 为不含结尾换行的多行文本 */
export const setBlock = (src, key, block) => {
  const lines = src.split('\n');
  const range = blockRange(lines, key);
  const next = block.split('\n');
  if (!range) return [...lines, ...next].join('\n');
  const [start, end] = range;
  return [...lines.slice(0, start), ...next, ...lines.slice(end)].join('\n');
};

/** 只替换 body 下指定语言的子块，另一种语言保留 */
export const setBodyLang = (src, lang, html) => {
  const lines = src.split('\n');
  const range = blockRange(lines, 'body');
  const mine = [`  ${lang}: |-`, ...html.split('\n').map((l) => (l ? `    ${l}` : ''))];

  if (!range) return setBlock(src, 'body', ['body:', ...mine].join('\n'));

  const [start, end] = range;
  const inner = lines.slice(start + 1, end);
  const kept = [];
  let i = 0;
  while (i < inner.length) {
    const m = inner[i].match(/^ {2}(\w+):/);
    if (!m) {
      i++;
      continue;
    }
    let j = i + 1;
    while (j < inner.length && !/^ {2}\w+:/.test(inner[j])) j++;
    if (m[1] !== lang) kept.push(...inner.slice(i, j));
    i = j;
  }

  const body = lang === 'zh' ? [...mine, ...kept] : [...kept, ...mine];
  return [...lines.slice(0, start), 'body:', ...body, ...lines.slice(end)].join('\n');
};
