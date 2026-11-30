import { lstat, readFile, readdir, readlink } from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';
import type { CheerioAPI } from 'cheerio';
import type { Element } from 'domhandler';
import type {
  Heading,
  LinkItem,
  SearchItem,
  SpecDoc,
  SpecMeta,
  SpecPage,
  SpecVersion,
  TocEntry,
} from '../../src/lib/types.ts';
import { iconRef } from '../../src/lib/icons.ts';
import {
  transformCallouts,
  transformCodeBlocks,
  transformInline,
  transformTables,
} from './html.ts';

const PAGE_SPLIT_THRESHOLD = 70_000;
const VERSION_FILE = /^v(\d+)\.(\d+)(?:\.(\d+))?\.html$/;
const SITE_ORIGIN = /^https?:\/\/spec\.openapis\.org/;

export type FamilyConfig = {
  id: string;
  name: string;
  short: string;
  description: string;
  summary: string;
  repository: string;
};

type SectionNode = {
  el: Element;
  id: string;
  secno: string;
  title: string;
  depth: number;
  size: number;
  children: SectionNode[];
  page: string;
  isPage: boolean;
};

type ParsedDoc = {
  doc: SpecDoc;
  anchors: Map<string, string>;
  search: SearchItem[];
};

export type ParsedFamily = {
  config: FamilyConfig;
  versions: SpecVersion[];
  aliases: { file: string; target: string }[];
  latest: string;
  docs: ParsedDoc[];
};

function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pb[i] ?? 0) - (pa[i] ?? 0);
    if (diff) return diff;
  }
  return 0;
}

export function versionUrl(family: string, file: string): string {
  return `/${family}/${file}.html`;
}

function pageUrl(family: string, file: string, slug: string): string {
  return slug ? `/${family}/${file}/${slug}` : versionUrl(family, file);
}

function headingParts($: CheerioAPI, wrapper: Element): { secno: string; title: string } {
  const heading = $(wrapper).find('h1,h2,h3,h4,h5,h6').first();
  const secno = heading.find('bdi.secno').text().trim().replace(/\.$/, '');
  const clone = heading.clone();
  clone.find('bdi.secno').remove();
  return { secno, title: clone.text().replace(/\s+/g, ' ').trim() };
}

function buildNode($: CheerioAPI, el: Element, depth: number): SectionNode | null {
  const wrapper = $(el).children('.header-wrapper').get(0);
  if (!wrapper) return null;
  const { secno, title } = headingParts($, wrapper);
  const children = $(el)
    .children('section')
    .toArray()
    .map((child) => buildNode($, child, depth + 1))
    .filter((child): child is SectionNode => child !== null);
  return {
    el,
    id: $(el).attr('id') ?? '',
    secno,
    title,
    depth,
    size: $.html(el).length,
    children,
    page: '',
    isPage: false,
  };
}

function assignInline(node: SectionNode, page: string): void {
  node.page = page;
  node.children.forEach((child) => assignInline(child, page));
}

function assignPages(node: SectionNode, pages: SectionNode[]): void {
  node.isPage = true;
  node.page = node.id;
  pages.push(node);
  if (node.size > PAGE_SPLIT_THRESHOLD && node.children.length > 0) {
    node.children.forEach((child) => assignPages(child, pages));
  } else {
    node.children.forEach((child) => assignInline(child, node.id));
  }
}

function headingClass(relative: number, landing: boolean): { tag: string; visual: string } {
  const offset = landing ? 1 : 0;
  const semantic = Math.min(relative + 1 + offset, 6);
  const visual = Math.min(relative + 2, 5);
  return { tag: `h${semantic}`, visual: `doc-h${visual}` };
}

function rewriteHeadings($: CheerioAPI, root: Element, landing: boolean): void {
  $(root)
    .find('.header-wrapper')
    .addBack('.header-wrapper')
    .each((_, wrapper) => {
      const section = $(wrapper).parent('section');
      const relative =
        section.parentsUntil(root).filter('section').length + (section.is(root) ? 0 : 1);
      const heading = $(wrapper).find('h1,h2,h3,h4,h5,h6').first();
      const { secno, title } = headingParts($, wrapper as Element);
      const sectionId = section.attr('id') ?? heading.attr('id') ?? '';
      const { tag, visual } = headingClass(section.is(root) ? 0 : relative, landing);
      const number = secno ? `<span class="doc-h-num">${secno}</span>` : '';
      const inner = heading.clone();
      inner.find('bdi.secno').remove();
      const label = `<span class="doc-h-title">${inner.html()?.trim() ?? title}</span>`;
      const anchor = `<a class="doc-h-anchor" href="#${sectionId}" aria-label="Link to ${secno ? `section ${secno}` : title}">${iconRef('anchor')}</a>`;
      $(wrapper).replaceWith(
        `<${tag} id="${heading.attr('id') ?? ''}" class="doc-h ${visual}">${number}${label}${anchor}</${tag}>`,
      );
    });
}

function splitAbstract($: CheerioAPI, root: Element | undefined): { lead: string; rest: string } {
  if (!root) return { lead: '', rest: '' };
  const paragraphs = $(root).children('p');
  const html = (paragraphs.length ? paragraphs.first().html() : $(root).html())?.trim() ?? '';
  const others = paragraphs.length
    ? paragraphs
        .slice(1)
        .toArray()
        .map((p) => $.html(p))
        .join('')
    : '';
  const match = /^([^<]*?[a-z)][.!?])\s+(\S[\s\S]*)$/.exec(html);
  if (!match) return { lead: html, rest: others };
  return { lead: match[1], rest: `<p>${match[2]}</p>${others}` };
}

function parseMeta($: CheerioAPI): SpecMeta {
  const groups = new Map<string, Element[]>();
  let current = '';
  $('.head details dl')
    .first()
    .children()
    .each((_, el) => {
      if (el.tagName === 'dt') {
        current = $(el).text().replace(/\s+/g, ' ').replace(/:\s*$/, '').trim();
        groups.set(current, []);
      } else if (el.tagName === 'dd' && current) {
        groups.get(current)?.push(el);
      }
    });
  const links = (key: string): LinkItem[] =>
    (groups.get(key) ?? []).flatMap((dd) =>
      $(dd)
        .find('a')
        .toArray()
        .map((a) => ({
          label: $(a).text().replace(/\s+/g, ' ').trim(),
          href: $(a).attr('href') ?? '',
        })),
    );
  const names = (key: string): string[] =>
    (groups.get(key) ?? []).map((dd) => $(dd).text().replace(/\s+/g, ' ').trim()).filter(Boolean);
  return {
    thisVersion: links('This version')[0] ?? null,
    latestPublished: links('Latest published version')[0] ?? null,
    editorsDraft: links("Latest editor's draft")[0] ?? null,
    editors: names('Editors'),
    formerEditors: names('Former editors'),
    otherVersions: links('Other versions'),
    participate: links('Participate'),
  };
}

function collectHeadings(
  $: CheerioAPI,
  root: Element,
  rootLevel: number,
  maxDepth: number,
): Heading[] {
  const headings: Heading[] = [];
  const walk = (section: Element, relative: number) => {
    const wrapper = $(section).children('.header-wrapper').get(0);
    if (wrapper) {
      const { secno, title } = headingParts($, wrapper);
      headings.push({
        id: $(section).attr('id') ?? '',
        secno,
        title,
        level: relative + rootLevel <= 1 ? 1 : 2,
      });
    }
    if (relative >= maxDepth) return;
    $(section)
      .children('section')
      .each((_, child) => walk(child, relative + 1));
  };
  walk(root, 0);
  return headings;
}

function collectIds($: CheerioAPI, html: string): string[] {
  const $frag = cheerio.load(html, null, false);
  return $frag('[id], a[name]')
    .toArray()
    .map((el) => $frag(el).attr('id') ?? $frag(el).attr('name') ?? '')
    .filter(Boolean);
}

function tocEntries(nodes: SectionNode[], family: string, file: string): TocEntry[] {
  return nodes.map((node) => {
    const base = pageUrl(family, file, node.page);
    return {
      id: node.id,
      secno: node.secno,
      title: node.title,
      page: node.page,
      href: node.isPage ? base : `${base}#${node.id}`,
      children: tocEntries(node.children, family, file),
    };
  });
}

function searchItems(
  $: CheerioAPI,
  nodes: SectionNode[],
  family: string,
  file: string,
  items: SearchItem[],
  objectName: string | null,
): void {
  for (const node of nodes) {
    const base = pageUrl(family, file, node.page);
    const href = node.isPage ? base : `${base}#${node.id}`;
    const isObject = /\bObject$/.test(node.title);
    items.push({ t: node.title, g: isObject ? 'objects' : 'sections', u: href, m: node.secno });
    const owner = isObject ? node.title : objectName;
    if (owner) {
      $(node.el)
        .children('.doc-table')
        .find('table.field-table tbody tr')
        .each((_, row) => {
          const cell = $(row).children('td').first();
          const name = cell.find('.field-name').text().trim();
          const id =
            cell.find('[id]').first().attr('id') ?? cell.find('a[name]').first().attr('name');
          if (name) {
            items.push({ t: name, g: 'fields', u: `${base}#${id ?? node.id}`, m: owner });
          }
        });
    }
    searchItems($, node.children, family, file, items, owner);
  }
}

async function parseDoc(
  config: FamilyConfig,
  file: string,
  latestFile: string,
): Promise<ParsedDoc> {
  const family = config.id;
  const source = await readFile(path.join(family, `${file}.html`), 'utf8');
  const $ = cheerio.load(source);
  const version = file.slice(1);
  const meta = parseMeta($);
  const published = $('time.dt-published').attr('datetime') ?? null;

  const abstract = $('#abstract').clone();
  abstract.children('h2, .header-wrapper').remove();
  const abstractHtml = abstract.html()?.trim() ?? '';
  const { lead: leadHtml, rest: abstractRestHtml } = splitAbstract($, abstract.get(0));

  const body = $('body');
  const top = body
    .children('section')
    .toArray()
    .filter((el) => !['abstract', 'sotd'].includes($(el).attr('id') ?? ''))
    .map((el) => buildNode($, el, 1))
    .filter((node): node is SectionNode => node !== null);

  transformTables($, body);
  transformCodeBlocks($, body, `${family}-${file.replace(/\./g, '-')}`);
  transformCallouts($, body);
  transformInline($, body);

  const pageNodes: SectionNode[] = [];
  top.forEach((node) => assignPages(node, pageNodes));
  const landingNode =
    pageNodes[0] && pageNodes[0].children.every((child) => !child.isPage) ? pageNodes[0] : null;
  if (landingNode) {
    landingNode.page = '';
    assignInline(landingNode, '');
    landingNode.isPage = true;
  }

  const pageIds = new Set(pageNodes.filter((node) => node !== landingNode).map((node) => node.id));
  const searchList: SearchItem[] = [];
  searchItems($, top, family, file, searchList, null);

  const rendered: { node: SectionNode | null; slug: string; html: string; headings: Heading[] }[] =
    [];

  const sotd = $('#sotd').get(0);
  const landingParts: string[] = [];
  const landingHeadings: Heading[] = [];
  if (sotd) {
    const clone = $(sotd).clone().get(0) as Element;
    $(clone).children('h2').first().wrap('<div class="header-wrapper"></div>');
    rewriteHeadings($, clone, true);
    landingParts.push($.html(clone));
    landingHeadings.push({ id: 'sotd', secno: '', title: 'Status of This Document', level: 1 });
  }
  if (landingNode) {
    const clone = $(landingNode.el).clone().get(0) as Element;
    rewriteHeadings($, clone, true);
    landingParts.push($.html(clone));
    landingHeadings.push(...collectHeadings($, landingNode.el, 1, 2));
  }
  rendered.push({
    node: landingNode,
    slug: '',
    html: landingParts.join(''),
    headings: landingHeadings,
  });

  for (const node of pageNodes) {
    if (node === landingNode) continue;
    const clone = $(node.el).clone().get(0) as Element;
    $(clone)
      .children('section')
      .filter((_, child) => pageIds.has($(child).attr('id') ?? ''))
      .remove();
    rewriteHeadings($, clone, false);
    const ownHeadings = collectHeadings($, node.el, 1, node.children.some((c) => c.isPage) ? 0 : 2);
    rendered.push({ node, slug: node.id, html: $.html(clone), headings: ownHeadings });
  }

  const anchors = new Map<string, string>();
  for (const page of rendered) {
    for (const id of collectIds($, page.html)) {
      if (!anchors.has(id)) anchors.set(id, page.slug);
    }
    if (page.node) anchors.set(page.node.id, page.slug);
  }
  anchors.set('sotd', '');
  anchors.set('abstract', '');

  const pages: SpecPage[] = rendered.map((page) => ({
    slug: page.slug,
    url: pageUrl(family, file, page.slug),
    secno: page.node?.secno ?? '',
    title: page.node?.title ?? config.name,
    html: page.html,
    headings: page.headings,
    prev: null,
    next: null,
  }));
  pages.forEach((page, index) => {
    const prev = pages[index - 1];
    const next = pages[index + 1];
    page.prev = prev
      ? { label: [prev.secno, prev.title].filter(Boolean).join(' '), href: prev.url }
      : null;
    page.next = next
      ? { label: [next.secno, next.title].filter(Boolean).join(' '), href: next.url }
      : null;
  });

  const doc: SpecDoc = {
    family,
    version,
    file,
    url: versionUrl(family, file),
    name: config.name,
    title: `${config.name} v${version}`,
    published,
    isLatest: file === latestFile,
    abstractHtml,
    leadHtml,
    abstractRestHtml,
    meta,
    toc: tocEntries(top, family, file),
    pages,
    sourceUrl: `https://github.com/${config.repository}/blob/main/versions/${version}.md`,
    issuesUrl: `https://github.com/${config.repository}/issues/new`,
  };
  return { doc, anchors, search: searchList };
}

export async function discoverFamily(config: FamilyConfig): Promise<ParsedFamily> {
  const entries = await readdir(config.id);
  const files: string[] = [];
  const aliases: { file: string; target: string }[] = [];
  for (const entry of entries) {
    const full = path.join(config.id, entry);
    const info = await lstat(full);
    if (info.isSymbolicLink()) {
      const target = path.basename(await readlink(full)).replace(/\.html$/, '');
      aliases.push({ file: entry.replace(/\.html$/, ''), target });
    } else if (VERSION_FILE.test(entry)) {
      files.push(entry.replace(/\.html$/, ''));
    }
  }
  files.sort((a, b) => compareVersions(a.slice(1), b.slice(1)));
  const latest = aliases.find((alias) => alias.file === 'latest')?.target ?? files[0];
  const docs = await Promise.all(files.map((file) => parseDoc(config, file, latest)));
  const versions: SpecVersion[] = docs.map(({ doc }) => ({
    version: doc.version,
    file: doc.file,
    url: doc.url,
    minor: doc.version.split('.').slice(0, 2).join('.'),
    published: doc.published,
    isLatest: doc.isLatest,
    pageSlugs: doc.pages.map((page) => page.slug),
  }));
  return { config, versions, aliases, latest, docs };
}

export function rewriteLinks(families: ParsedFamily[]): void {
  const byFile = new Map<string, ParsedDoc>();
  for (const family of families) {
    for (const parsed of family.docs) byFile.set(`${family.config.id}/${parsed.doc.file}`, parsed);
    for (const alias of family.aliases) {
      const target = family.docs.find((parsed) => parsed.doc.file === alias.target);
      if (target) byFile.set(`${family.config.id}/${alias.file}`, target);
    }
  }
  const resolve = (parsed: ParsedDoc, id: string): string | null => {
    const slug = parsed.anchors.get(id);
    if (slug === undefined) return null;
    return `${pageUrl(parsed.doc.family, parsed.doc.file, slug)}#${id}`;
  };
  for (const family of families) {
    for (const parsed of family.docs) {
      for (const page of parsed.doc.pages) {
        const $ = cheerio.load(page.html, null, false);
        $('a[href]').each((_, a) => {
          const href = $(a).attr('href') ?? '';
          if (href.startsWith('#')) {
            const id = decodeURIComponent(href.slice(1));
            const target = parsed.anchors.get(id);
            if (target !== undefined && target !== page.slug) {
              $(a).attr('href', resolve(parsed, id));
            }
            return;
          }
          if (!SITE_ORIGIN.test(href)) return;
          const local = href.replace(SITE_ORIGIN, '');
          const match = /^\/([a-z]+)\/(v[\d.]+|latest)\.html(?:#(.*))?$/.exec(local);
          const other = match ? byFile.get(`${match[1]}/${match[2]}`) : undefined;
          if (match && other) {
            const id = match[3] ? decodeURIComponent(match[3]) : '';
            $(a).attr('href', (id && resolve(other, id)) || other.doc.url + (id ? `#${id}` : ''));
          } else {
            $(a).attr('href', local || '/');
          }
        });
        page.html = $.html();
      }
    }
  }
}

export function anchorIndex(parsed: ParsedDoc): { pages: string[]; ids: Record<string, number> } {
  const pages = parsed.doc.pages.map((page) => page.url);
  const slugIndex = new Map(parsed.doc.pages.map((page, index) => [page.slug, index]));
  const ids: Record<string, number> = {};
  for (const [id, slug] of parsed.anchors) ids[id] = slugIndex.get(slug) ?? 0;
  return { pages, ids };
}
