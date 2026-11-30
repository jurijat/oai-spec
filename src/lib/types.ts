export type LinkItem = { label: string; href: string };

export type Heading = { id: string; secno: string; title: string; level: 1 | 2 };

export type TocEntry = {
  id: string;
  secno: string;
  title: string;
  href: string;
  page: string;
  children: TocEntry[];
};

export type SpecPage = {
  slug: string;
  url: string;
  secno: string;
  title: string;
  html: string;
  headings: Heading[];
  prev: LinkItem | null;
  next: LinkItem | null;
};

export type SpecMeta = {
  thisVersion: LinkItem | null;
  latestPublished: LinkItem | null;
  editorsDraft: LinkItem | null;
  editors: string[];
  formerEditors: string[];
  otherVersions: LinkItem[];
  participate: LinkItem[];
};

export type SpecDoc = {
  family: string;
  version: string;
  file: string;
  url: string;
  name: string;
  title: string;
  published: string | null;
  isLatest: boolean;
  abstractHtml: string;
  leadHtml: string;
  abstractRestHtml: string;
  meta: SpecMeta;
  toc: TocEntry[];
  pages: SpecPage[];
  sourceUrl: string;
  issuesUrl: string;
};

export type SpecVersion = {
  version: string;
  file: string;
  url: string;
  minor: string;
  published: string | null;
  isLatest: boolean;
  pageSlugs: string[];
};

export type SchemaIteration = { date: string; url: string; pageUrl: string | null };

export type SchemaKind = { kind: string; iterations: SchemaIteration[] };

export type SchemaMinor = { minor: string; kinds: SchemaKind[] };

export type SchemaPage = {
  family: string;
  minor: string;
  kind: string;
  date: string;
  title: string;
  rawUrl: string;
  json: string;
  html: string;
};

export type SpecFamily = {
  id: string;
  name: string;
  short: string;
  description: string;
  summary: string;
  repository: string;
  latest: string;
  versions: SpecVersion[];
  aliases: { file: string; target: string }[];
  schemas: SchemaMinor[];
  introHtml: string;
};

export type RegistryColumn = {
  key: string;
  label: string;
  kind: 'slug' | 'code' | 'text' | 'markdown' | 'link' | 'issue' | 'list';
  width?: number;
};

export type RegistryEntry = {
  slug: string;
  url: string;
  title: string;
  description: string;
  descriptionHtml: string;
  deprecated: boolean;
  fields: Record<string, string | string[] | LinkItem | null>;
  html: string;
  owner: string | null;
  issue: string | null;
};

export type Registry = {
  slug: string;
  name: string;
  shortName: string;
  lead: string;
  summary: string;
  url: string;
  order: number;
  columns: RegistryColumn[];
  filterKey: string | null;
  filterLabel: string | null;
  entries: RegistryEntry[];
  proseHtml: string;
};

export type RegistriesIndex = { introHtml: string; registries: Registry[] };

export type SearchItem = {
  t: string;
  g: 'objects' | 'fields' | 'sections' | 'registries' | 'specifications';
  u: string;
  m?: string;
};
