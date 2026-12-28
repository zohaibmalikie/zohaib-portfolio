import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalPageUrl, canonicalSiteOrigin } from '../lib/url-policy.ts';
import { parseBlogPage } from '../lib/pagination.ts';
import { mergeCatalogProjects, mergeProjects } from '../lib/project-collections.ts';
import { serializeJsonLd } from '../lib/json-ld.ts';
import { auditRedirectMap, redirectFindingsCsv } from "../lib/redirect-map.ts";
import { compareSitemapUrls, sitemapChangesCsv } from "../lib/sitemap-comparison.ts";
import { buildSnippetTags, buildUtmLink } from "../lib/marketing-tools.ts";
import { jsonToCsv } from "../lib/json-to-csv.ts";
import { publishingPlanMarkdown } from "../lib/cms-publishing-plan.ts";

test('site origin rejects malformed schemes and normalizes deployment configuration', () => {
  const canonical = 'https://www.zohaibramzan.com';
  assert.equal(canonicalSiteOrigin('http://zohaibramzan.com/blog?x=1'), canonical);
  assert.equal(canonicalSiteOrigin('https://www.zohaibramzan.com/'), canonical);
  assert.equal(canonicalSiteOrigin('not a url'), canonical);
  assert.equal(canonicalSiteOrigin('javascript:alert(1)'), canonical);
  assert.equal(canonicalSiteOrigin('http://localhost:3000', true), canonical);
  assert.equal(canonicalSiteOrigin('http://[::1]:3000', true), canonical);
  assert.equal(canonicalSiteOrigin('http://localhost:3000'), 'http://localhost:3000');
});

test('canonicals keep meaningful pagination and remove fragments and trailing slashes', () => {
  const origin = 'https://www.zohaibramzan.com';
  assert.equal(canonicalPageUrl('/blog?page=2#list', origin), origin + '/blog?page=2');
  assert.equal(canonicalPageUrl('http://zohaibramzan.com/work/ledstore/#gallery', origin), origin + '/work/ledstore');
  assert.equal(canonicalPageUrl('https://publisher.example/article/#part', origin), 'https://publisher.example/article');
  assert.throws(() => canonicalPageUrl('data:text/html,test', origin));
});

test('invalid pagination cannot silently create another copy of page one', () => {
  assert.equal(parseBlogPage(), 1);
  assert.equal(parseBlogPage('2'), 2);
  for (const value of ['', '0', '-1', '1.5', '01', '1e2', 'garbage', '9007199254740992']) {
    assert.equal(parseBlogPage(value), null, value);
  }
});

test('JSON-LD escapes script delimiters while preserving the exact parsed value', () => {
  const data = { '@type': 'Question', name: 'Does x < y?', text: '</script><script>alert("test")</script>', unicode: 'Zohaib — SaaS' };
  const serialized = serializeJsonLd(data);
  assert(!serialized.includes('<'));
  assert.deepEqual(JSON.parse(serialized), data);
});

test('canonical project wins over its legacy alias regardless of CMS result order', () => {
  const canonical = { _id: 'canonical', title: 'LedStore', slug: 'ledstore', seo: { noIndex: true } };
  const legacy = { _id: 'legacy', title: 'Old title', slug: 'ledstore-fi-ecommerce-ui-ux', seo: { metaTitle: 'A descriptive case study' } };
  const fallback = { _id: 'fallback', title: 'Fallback', slug: 'ledstore', shortDescription: 'Documented context' };
  for (const primary of [[canonical, legacy], [legacy, canonical]]) {
    const merged = mergeProjects(primary, [fallback]);
    assert.equal(merged.length, 1);
    assert.equal(merged[0]._id, 'canonical');
    assert.equal(merged[0].seo.noIndex, true);
    assert.equal(merged[0].seo.metaTitle, 'A descriptive case study');
    assert.equal(merged[0].shortDescription, 'Documented context');
  }
});

test('the catalog omits both LedStore slugs from CMS and fallback results', () => {
  const ledstore = { _id: 'ledstore', title: 'LedStore', slug: 'ledstore' };
  const alias = { _id: 'alias', title: 'LedStore', slug: 'ledstore-fi-ecommerce-ui-ux' };
  const project = { _id: 'rastec', title: 'Rastec', slug: 'warehouse-equipment-b2b-ecommerce' };
  for (const primary of [[], [ledstore], [alias], [ledstore, alias]]) {
    assert.deepEqual(mergeCatalogProjects(primary, [alias, project]).map(({ slug }) => slug), [project.slug]);
  }
});

test('redirect audit distinguishes chains, cycles, duplicates, conflicts and missing mappings', () => {
  const csv = [
    'source,destination,status',
    '/old,/middle,301',
    '/middle,/new,301',
    '/other,/middle,308',
    '/loop-a,/loop-b,301',
    '/loop-b,/loop-a,301',
    '/self,/self,301',
    '/duplicate,/new,301',
    '/duplicate,/new,301',
    '/conflict,/new,301',
    '/conflict,/other-new,308',
    '/before-conflict,/conflict,301',
    '/temporary,/new,302'
  ].join('\r\n');
  const { issues, rowCount, inventoryCount } = auditRedirectMap(csv, '', '/old\n/missing\n/missing\n/conflict');
  assert.equal(rowCount, 12);
  assert.equal(inventoryCount, 3);
  assert.deepEqual(issues.filter((issue) => issue.type === 'chain').map((issue) => issue.source), ['/old', '/other']);
  assert.deepEqual(issues.filter((issue) => issue.type === 'loop').map((issue) => issue.source), ['/loop-a', '/loop-b']);
  for (const type of ['duplicate', 'conflict', 'self', 'temporary', 'missing']) {
    assert.equal(issues.filter((issue) => issue.type === type).length, 1);
  }
  assert(!issues.some((issue) => issue.source === '/before-conflict'));
});

test('redirect CSV supports quoted commas, physical line references and safe findings exports', () => {
  const csv = '\uFEFFstatus,old_url,new_url,note\r\n301,"/from,one",/to,"multi\r\nline"\r\n301,"=1+1",/to,bad\r\n';
  const report = auditRedirectMap(csv);
  assert.equal(report.sourceCount, 1);
  assert.equal(report.issues[0].location, 'CSV line 4');
  assert.match(redirectFindingsCsv(report), /"\x27=1\+1"/);
  assert.throws(() => auditRedirectMap('"/a,/b'), /quoting/);
  assert.throws(() => auditRedirectMap('source,status\n/a,301'), /source and destination/);
});

test('redirect matching preserves URL variants and needs an origin for mixed inputs', () => {
  const csv = '/a,https://old.example/b,301\n/b,/new?x=1,301\n/new/?x=1,/final,301';
  assert.throws(() => auditRedirectMap(csv), /site origin/);
  assert.throws(() => auditRedirectMap(csv, 'https://old.example/subdir'), /origin/);
  const { issues } = auditRedirectMap(csv, 'https://old.example');
  assert.equal(issues.length, 1);
  assert.equal(issues[0].type, 'chain');
  assert.match(issues[0].detail, /2 redirects lead to https:\/\/old\.example\/new\?x=1/);
  assert.equal(auditRedirectMap('/a,/b,', '', '/a').issues.length, 0);
});

test('sitemap comparisons preserve query and slash variants and can match across origins', () => {
  const urls = (values) => values.map((value) => new URL(value));
  const before = urls(['https://old.example/a', 'https://old.example/a', 'https://old.example/b/', 'https://old.example/c?q=1']);
  const after = urls(['https://new.example/a', 'https://new.example/b', 'https://new.example/c?q=2']);
  assert.equal(compareSitemapUrls(before, after).matched, 0);
  const result = compareSitemapUrls(before, after, true);
  assert.deepEqual(result, {
    added: ['https://new.example/b', 'https://new.example/c?q=2'],
    removed: ['https://old.example/b/', 'https://old.example/c?q=1'],
    matched: 1,
    oldDuplicates: 1,
    newDuplicates: 0
  });
  assert.match(sitemapChangesCsv(result), /removed,"https:\/\/old.example\/c\?q=1"/);
});

test('UTM links update owned tags and preserve other raw query entries and fragments', () => {
  const address = 'https://example.com/page?keep=a%20b&flag&color=blue&color=green&%75tm_source=old&utm_source=older&utm_content=old#details';
  const tags = { utm_source: 'News & Notes', utm_medium: 'email', utm_campaign: 'Winter 2026', utm_content: '', utm_term: '', utm_id: 'c-4' };
  const result = buildUtmLink(address, tags);
  assert.equal(result, 'https://example.com/page?keep=a%20b&flag&color=blue&color=green&utm_source=News+%26+Notes&utm_medium=email&utm_campaign=Winter+2026&utm_id=c-4#details');
  assert.equal(buildUtmLink(address, { ...tags, utm_campaign: ' ' }), null);
  assert.equal(buildUtmLink('javascript:alert(1)', tags), null);
  assert.equal(buildUtmLink('https://user:pass@example.com', tags), null);
});

test('SERP HTML safely encodes text and attribute content without making empty tags', () => {
  assert.equal(buildSnippetTags('  A & B <title>  ', 'Read the "guide" & <details>.'),
    '<title>A &amp; B &lt;title&gt;</title>\n<meta name="description" content="Read the &quot;guide&quot; &amp; &lt;details&gt;.">');
  assert.equal(buildSnippetTags(' ', 'A description'), '<meta name="description" content="A description">');
  assert.equal(buildSnippetTags(' ', ' '), '');
});

test('JSON to CSV selects nested data, preserves literal dotted keys and quotes CSV fields', () => {
  const data = { 'data/items': [{ name: 'A, "B"', 'details.stock': 'literal', details: { stock: -2 }, tags: ['a'], text: '=1+1' }, { name: 'Next' }] };
  const report = jsonToCsv(JSON.stringify(data), '/data~1items', true);
  assert.equal(report.rows, 2);
  assert.equal(report.columns, 5);
  assert.match(report.csv, /"details\\\.stock","details\.stock"/);
  assert.match(report.csv, /"A, ""B""","literal","-2","\[""a""\]","'=1\+1"/);
  assert.match(report.csv, /"Next","","","",""/);
  assert.throws(() => jsonToCsv('{"data":[]}', '/missing', true), /does not exist/);
  assert.throws(() => jsonToCsv('[1,2]', '', true), /array of objects/);
});

test('CMS checklist adapts to preview access, URL changes and content type', () => {
  const plan = publishingPlanMarkdown({ content: 'Product page', preview: false, urlChange: true });
  assert.match(plan, /product specs, prices, availability/);
  assert.match(plan, /controlled staging draft/);
  assert.match(plan, /permanent redirect/);
  const stable = publishingPlanMarkdown({ content: 'Article', preview: true, urlChange: false });
  assert.match(stable, /authorized preview/);
  assert.doesNotMatch(stable, /Prepare the URL change/);
});
