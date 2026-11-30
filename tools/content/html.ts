import type { Cheerio, CheerioAPI } from 'cheerio';
import type { AnyNode, Element } from 'domhandler';
import hljs from 'highlight.js/lib/common';
import { iconRef } from '../../src/lib/icons.ts';

const LANG_LABELS: Record<string, string> = {
  yaml: 'YAML',
  json: 'JSON',
  http: 'HTTP',
  xml: 'XML',
  uri: 'URI',
  abnf: 'ABNF',
  text: 'Text',
  bash: 'Shell',
  javascript: 'JavaScript',
  markdown: 'Markdown',
  jsonpath: 'JSONPath',
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function detectLanguage(text: string, className: string): string {
  const explicit = /(?:language|lang)-([a-z0-9]+)/i.exec(className)?.[1]?.toLowerCase();
  if (explicit && explicit !== 'nohighlight') return explicit === 'yml' ? 'yaml' : explicit;
  const trimmed = text.trimStart();
  if (/^[{[]/.test(trimmed)) return 'json';
  if (/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS) \S+|^HTTP\/\d/.test(trimmed)) return 'http';
  if (/^<\??[a-zA-Z]/.test(trimmed)) return 'xml';
  if (/^[\w$"'.-]+\s*:(\s|$)/m.test(trimmed) || /^- /m.test(trimmed) || /^#/.test(trimmed)) {
    return 'yaml';
  }
  return 'text';
}

export function highlight(code: string, lang: string): string {
  const known = lang === 'jsonpath' ? 'plaintext' : lang;
  if (known !== 'text' && hljs.getLanguage(known)) {
    return hljs.highlight(code, { language: known, ignoreIllegals: true }).value;
  }
  return escapeHtml(code);
}

export function codeBlockMarkup(innerHtml: string, text: string, lang: string): string {
  const lines = text.replace(/\n$/, '').split('\n');
  const gutter = lines.map((_, index) => index + 1).join('\n');
  const label = LANG_LABELS[lang] ?? lang.toUpperCase();
  return [
    `<div class="code-block" data-lang="${lang}">`,
    `<div class="code-head"><span class="code-lang">${label}</span>`,
    `<button type="button" class="code-copy" aria-label="Copy ${label} code">${iconRef('copy')}</button></div>`,
    `<div class="code-body"><pre class="code-gutter" aria-hidden="true">${gutter}</pre>`,
    `<pre class="code-pre" tabindex="0"><code>${innerHtml.replace(/\n$/, '')}</code></pre></div>`,
    `</div>`,
  ].join('');
}

function tabsMarkup(blocks: { lang: string; html: string }[], groupId: string): string {
  const ordered = [...blocks].sort((a, b) => order(a.lang) - order(b.lang));
  const tabs = ordered
    .map(
      (block, index) =>
        `<button type="button" role="tab" class="tab" id="${groupId}-tab-${index}" aria-controls="${groupId}-panel-${index}" aria-selected="${index === 0}" data-lang="${block.lang}" tabindex="${index === 0 ? 0 : -1}">${LANG_LABELS[block.lang] ?? block.lang}</button>`,
    )
    .join('');
  const panels = ordered
    .map(
      (block, index) =>
        `<div class="tab-panel" role="tabpanel" id="${groupId}-panel-${index}" aria-labelledby="${groupId}-tab-${index}" data-lang="${block.lang}"${index === 0 ? '' : ' hidden'}>${block.html}</div>`,
    )
    .join('');
  return `<div class="code-tabs"><div class="tabs" role="tablist" aria-label="Example format">${tabs}</div>${panels}</div>`;
}

function order(lang: string): number {
  return lang === 'yaml' ? 0 : lang === 'json' ? 1 : 2;
}

export function transformCodeBlocks(
  $: CheerioAPI,
  scope: Cheerio<AnyNode>,
  idPrefix: string,
): void {
  const pres = scope.find('pre').toArray();
  for (const pre of pres) {
    const $pre = $(pre);
    if ($pre.closest('.code-block').length) continue;
    const $code = $pre.children('code').first();
    const text = ($code.length ? $code : $pre).text();
    const className = `${$pre.attr('class') ?? ''} ${$code.attr('class') ?? ''}`;
    const lang = detectLanguage(text, className);
    const hasTokens = ($code.length ? $code : $pre).find('[class^="hljs-"]').length > 0;
    const inner = hasTokens ? (($code.length ? $code : $pre).html() ?? '') : highlight(text, lang);
    $pre.replaceWith(codeBlockMarkup(inner, text, lang));
  }
  let group = 0;
  const blocks = scope.find('.code-block').toArray();
  const consumed = new Set<Element>();
  for (const block of blocks) {
    if (consumed.has(block)) continue;
    const run: Element[] = [block];
    let next = nextElementSkippingWhitespace(block);
    while (next && $(next).hasClass('code-block') && run.length < 2) {
      run.push(next);
      next = nextElementSkippingWhitespace(next);
    }
    const langs = run.map((item) => $(item).attr('data-lang') ?? '');
    if (
      run.length === 2 &&
      new Set(langs).size === 2 &&
      langs.every((l) => l === 'json' || l === 'yaml')
    ) {
      run.forEach((item) => consumed.add(item));
      const markup = tabsMarkup(
        run.map((item) => ({ lang: $(item).attr('data-lang') ?? 'text', html: $.html(item) })),
        `${idPrefix}-ex-${group++}`,
      );
      $(run[0]).before(markup);
      run.forEach((item) => $(item).remove());
    }
  }
}

function nextElementSkippingWhitespace(node: Element): Element | null {
  let current = node.next;
  while (current) {
    if (current.type === 'tag') return current as Element;
    if (current.type === 'text' && (current as unknown as { data: string }).data.trim() !== '') {
      return null;
    }
    current = current.next;
  }
  return null;
}

export function transformCallouts($: CheerioAPI, scope: Cheerio<AnyNode>): void {
  scope.find('p').each((_, p) => {
    const $p = $(p);
    const first = $p.children().first();
    if (!first.is('strong')) return;
    const label = first.text().trim();
    const match = /^(Note|Warning|Important|Tip):?$/i.exec(label);
    if (!match) return;
    const leading = p.children[0];
    if (
      leading &&
      leading !== first[0] &&
      leading.type === 'text' &&
      $(leading).text().trim() !== ''
    ) {
      return;
    }
    first.remove();
    const body = ($p.html() ?? '').replace(/^\s*:?\s*/, '');
    const title = match[1][0].toUpperCase() + match[1].slice(1).toLowerCase();
    $p.replaceWith(
      `<div class="callout" role="note">${iconRef('info', 20, 'icon callout-icon')}<div class="callout-content"><p class="callout-title">${title}</p><div class="callout-body"><p>${body}</p></div></div></div>`,
    );
  });
}

export function transformTables($: CheerioAPI, scope: Cheerio<AnyNode>): void {
  scope.find('table').each((_, table) => {
    const $table = $(table);
    if ($table.parent().hasClass('doc-table')) return;
    $table.find('[style]').removeAttr('style');
    $table.find('[align]').removeAttr('align');
    const headers = $table
      .find('thead th, tr:first-child th')
      .toArray()
      .map((th) => $(th).text().trim().toLowerCase());
    const isFieldTable =
      /^field (name|pattern)$/.test(headers[0] ?? '') &&
      headers.includes('type') &&
      headers.length >= 3;
    if (isFieldTable) {
      $table.addClass('field-table');
      $table.find('tbody tr').each((__, row) => {
        const cells = $(row).children('td');
        if (cells.length < 3) return;
        const $name = cells.eq(0);
        const $type = cells.eq(1);
        const $desc = cells.eq(2);
        $name.addClass('field-name-cell');
        $type.addClass('field-type-cell');
        $desc.addClass('field-desc-cell');
        const required = /^\s*REQUIRED\b/.test($desc.text());
        const anchors = $name
          .children('span[id], a[name], a[id]')
          .filter((___, el) => $(el).text().trim() === '')
          .toArray()
          .map((el) => $.html(el))
          .join('');
        $name
          .children('span[id], a[name], a[id]')
          .filter((___, el) => $(el).text().trim() === '')
          .remove();
        const nameHtml = ($name.html() ?? '').trim();
        $name.html(
          `${anchors}<span class="field-name">${nameHtml}</span>${required ? '<span class="lozenge lozenge-neutral">required</span>' : ''}`,
        );
      });
    }
    $table.wrap('<div class="doc-table"></div>');
  });
}

export function transformInline($: CheerioAPI, scope: Cheerio<AnyNode>): void {
  scope.find('a.self-link').remove();
  scope.find('a[href^="http"]').each((_, a) => {
    const href = $(a).attr('href') ?? '';
    if (!/^https?:\/\/spec\.openapis\.org\//.test(href)) $(a).attr('rel', 'noopener');
  });
}
