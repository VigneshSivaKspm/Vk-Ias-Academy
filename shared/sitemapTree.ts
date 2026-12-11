import { SITE_BRAND_NAME, buildCanonicalUrl, escapeXml as esc } from './seoConfig.js';
import { absoluteAssetUrl, type SitePage } from './sitePages.js';

/** Renders /sitemap.html: a URL folder tree plus a tree view of sitemap.xml. */

interface TreeNode {
  segment: string;
  path: string;
  page?: SitePage;
  children: Map<string, TreeNode>;
}

function buildTree(pages: SitePage[]): TreeNode {
  const root: TreeNode = { segment: '', path: '/', children: new Map() };
  for (const page of pages) {
    let node = root;
    for (const segment of page.path.split('/').filter(Boolean)) {
      let child = node.children.get(segment);
      if (!child) {
        const path = `${node.path === '/' ? '' : node.path}/${segment}`;
        child = { segment, path, children: new Map() };
        node.children.set(segment, child);
      }
      node = child;
    }
    node.page = page;
  }
  return root;
}

function countPages(node: TreeNode): number {
  let total = node.page ? 1 : 0;
  for (const child of node.children.values()) total += countPages(child);
  return total;
}

function renderNode(node: TreeNode): string {
  const { page } = node;
  const label = page
    ? `<a href="${esc(page.path)}">${esc(page.name)}</a>`
    : `<span class="folder">${esc(node.segment)}/</span>`;
  const meta = page
    ? `<span class="meta">${page.lastmod ? `<span>${esc(page.lastmod)}</span>` : ''}<span class="prio" title="Sitemap priority">${page.priority}</span></span>`
    : '';
  const row = `<span class="row">${label}<code>${esc(node.path)}</code>${meta}</span>`;

  if (node.children.size === 0) return `<li>${row}</li>`;

  const children = [...node.children.values()].map(renderNode).join('\n');
  return `<li><details open><summary>${row}<span class="count">${countPages(node)}</span></summary>
<ul>
${children}
</ul></details></li>`;
}

function xmlLine(tag: string, value: string): string {
  return `<div><b>&lt;${tag}&gt;</b>${value}<b>&lt;/${tag}&gt;</b></div>`;
}

function renderXmlUrl(page: SitePage, baseUrl: string): string {
  const loc = buildCanonicalUrl(page.path, baseUrl);
  const lines = [
    xmlLine('loc', `<a href="${esc(page.path)}">${esc(loc)}</a>`),
    page.lastmod ? xmlLine('lastmod', esc(page.lastmod)) : '',
    xmlLine('changefreq', page.changefreq),
    xmlLine('priority', page.priority),
    page.image
      ? `<div><b>&lt;image:image&gt;</b><div class="xml-children">${xmlLine('image:loc', esc(absoluteAssetUrl(page.image, baseUrl)))}</div><b>&lt;/image:image&gt;</b></div>`
      : '',
  ].join('');

  return `<details class="xml-url"><summary><b>&lt;url&gt;</b> <span class="hint">${esc(page.path)}</span></summary>
<div class="xml-children">${lines}</div><b>&lt;/url&gt;</b></details>`;
}

const STYLES = `
:root{--navy:#0B1930;--gold:#C6A15B;--gold-dark:#8A6A2F;--ivory:#F7F5EF;--bg:#F8FAFC;--ink:#0F172A;--muted:#475569;--line:#CBD5E1}
*{box-sizing:border-box}
body{margin:0;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--bg);color:var(--ink);line-height:1.5}
a{color:var(--navy);text-underline-offset:3px}
a:hover{color:var(--gold-dark)}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
header{background:var(--navy);color:#fff;border-bottom:3px solid var(--gold);padding:26px 0}
header .wrap{display:flex;align-items:center;gap:16px}
header img{width:52px;height:52px;border-radius:10px;background:#fff;padding:4px}
h1{margin:0;font-size:22px}
header p{margin:2px 0 0;font-size:13px;color:#CBD5E1}
.toolbar{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0}
.toolbar input{flex:1 1 240px;padding:10px 14px;border:1px solid var(--line);border-radius:8px;font:inherit}
.toolbar button,.toolbar a.button{padding:10px 14px;border:1px solid var(--navy);border-radius:8px;background:#fff;color:var(--navy);font:600 13px/1.4 inherit;cursor:pointer;text-decoration:none}
.toolbar button:hover,.toolbar a.button:hover{background:var(--ivory)}
section{background:#fff;border:1px solid #E2E8F0;border-radius:14px;margin-bottom:22px;overflow:hidden}
h2{margin:0;padding:14px 20px;background:var(--ivory);border-bottom:1px solid #E2E8F0;font-size:15px;color:var(--navy)}
.body{padding:14px 20px 20px;overflow-x:auto}
ul{list-style:none;margin:0;padding:0}
ul ul{margin-left:9px;border-left:2px solid var(--line)}
ul ul>li{position:relative;padding-left:20px}
ul ul>li::before{content:"";position:absolute;left:0;top:19px;width:14px;border-top:2px solid var(--line)}
ul ul>li:last-child::after{content:"";position:absolute;left:-2px;top:21px;bottom:0;border-left:2px solid #fff}
li{padding-top:2px}
summary{cursor:pointer}
.tree summary{display:flex;align-items:center;gap:8px;list-style:none}
.tree summary::-webkit-details-marker{display:none}
.tree summary::before{content:"\\25B8";color:var(--gold-dark);width:12px;flex:none}
.tree details[open]>summary::before{content:"\\25BE"}
.row{display:flex;flex:1;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:6px 8px;border-radius:6px;min-width:0}
.row:hover{background:var(--bg)}
.row a,.folder{font-weight:600;font-size:14px}
code{font-size:12px;color:var(--muted);word-break:break-all}
.meta{margin-left:auto;display:flex;gap:8px;font-size:11.5px;color:var(--muted)}
.prio,.count{background:var(--navy);color:var(--gold);border-radius:999px;padding:0 8px;font-size:11px;font-weight:700}
.xml{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12.5px;word-break:break-all}
.xml b{color:#7C2D8E;font-weight:600}
.xml-children{margin-left:6px;padding-left:16px;border-left:1px dashed var(--line)}
.hint{color:var(--muted)}
footer{text-align:center;font-size:12px;color:var(--muted);padding:6px 20px 36px}
[hidden]{display:none!important}
`;

const SCRIPT = `
var filter = document.getElementById('filter');
var empty = document.getElementById('empty');
function apply(list, query) {
  var any = false;
  Array.prototype.forEach.call(list.children, function (li) {
    var row = li.querySelector('.row');
    var self = row.textContent.toLowerCase().indexOf(query) !== -1;
    var sub = li.querySelector('ul');
    var below = sub ? apply(sub, self ? '' : query) : false;
    li.hidden = !(self || below);
    if (query && below) li.querySelector('details').open = true;
    any = any || self || below;
  });
  return any;
}
filter.addEventListener('input', function () {
  empty.hidden = apply(document.querySelector('.tree'), filter.value.trim().toLowerCase());
});
function toggle(open) {
  Array.prototype.forEach.call(document.querySelectorAll('details'), function (d) { d.open = open; });
}
document.getElementById('expand').addEventListener('click', function () { toggle(true); });
document.getElementById('collapse').addEventListener('click', function () { toggle(false); });
`;

export function renderSitemapHtml(pages: SitePage[], baseUrl: string): string {
  const domain = baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sitemap | ${esc(SITE_BRAND_NAME)}</title>
<meta name="description" content="Every page on ${esc(domain)}: UPSC and TNPSC courses, test series, current affairs, study materials and admissions.">
<link rel="canonical" href="${esc(buildCanonicalUrl('/sitemap.html', baseUrl))}">
<link rel="icon" href="/logo/favicon.ico">
<style>${STYLES}</style>
</head>
<body>
<header><div class="wrap">
<img src="/logo/android-chrome-192x192.png" alt="${esc(SITE_BRAND_NAME)} logo" width="52" height="52">
<div><h1>${esc(SITE_BRAND_NAME)} Sitemap</h1><p>${pages.length} pages on ${esc(domain)}</p></div>
</div></header>
<main class="wrap">
<div class="toolbar">
<input id="filter" type="search" placeholder="Search pages, e.g. TNPSC" aria-label="Search pages">
<button id="expand" type="button">Expand all</button>
<button id="collapse" type="button">Collapse all</button>
<a class="button" href="/sitemap.xml">sitemap.xml</a>
<a class="button" href="/robots.txt">robots.txt</a>
</div>
<section>
<h2>Site tree</h2>
<div class="body">
<ul class="tree">
${renderNode(buildTree(pages))}
</ul>
<p id="empty" hidden>No pages match your search.</p>
</div>
</section>
<section>
<h2>XML tree view</h2>
<div class="body xml">
<details open><summary><b>&lt;urlset&gt;</b> <span class="hint">${pages.length} entries</span></summary>
<div class="xml-children">
${pages.map((page) => renderXmlUrl(page, baseUrl)).join('\n')}
</div>
<b>&lt;/urlset&gt;</b></details>
</div>
</section>
</main>
<footer><a href="/">Back to ${esc(SITE_BRAND_NAME)}</a></footer>
<script>${SCRIPT}</script>
</body>
</html>
`;
}
