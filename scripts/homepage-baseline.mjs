import fs from 'node:fs';
import crypto from 'node:crypto';
import * as cheerio from 'cheerio';

const dir = 'audit/homepage-transformation';
const mode = process.argv[2] || 'compare';
const origin = process.env.VERIFY_URL || 'http://127.0.0.1:3000';
const normalize = value => value.replace(/\s+/g, ' ').trim();
const protectedFiles = ['src/app/page.tsx', 'src/app/layout.tsx', 'src/app/[slug]/page.tsx', 'src/lib/content.ts', 'src/data/seo.json', 'src/data/seo-config.json', 'src/data/source-headings.json', 'src/data/home-content.json', 'src/data/home-credentials.json', 'src/data/site.ts', 'src/data/testimonials.json', 'src/data/contact.json', 'public/robots.txt', 'public/sitemap.xml', 'public/sitemap_old.xml', 'next.config.ts', 'src/proxy.ts'];
function snapshot(html) {
  const $ = cheerio.load(html);
  const list = (selector, fn) => $(selector).toArray().map(el => fn($(el), el));
  const textNodes = [];
  const walk = el => {
    if (['script', 'style', 'nextjs-portal'].includes(el.name)) return;
    if (el.type === 'text' && normalize(el.data)) textNodes.push(normalize(el.data));
    for (const child of el.children || []) walk(child);
  };
  walk($('body')[0]);
  return {
    headings: list('h1,h2,h3,h4,h5,h6', (el, raw) => [raw.name, normalize(el.text())]),
    metadata: list('title,meta,link[rel="canonical"]', (el, raw) => [raw.name, el.attr(), el.text()]),
    schemas: list('script[type="application/ld+json"]', el => JSON.parse(el.text())),
    links: list('a', el => ({href:el.attr('href'), text:normalize(el.text()), target:el.attr('target'), rel:el.attr('rel'), label:el.attr('aria-label')})),
    images: list('img', el => ({src:el.attr('src'), alt:el.attr('alt')})),
    ids: list('[id]', el => el.attr('id')),
    textNodes,
    configuration: Object.fromEntries(protectedFiles.map(file => [file, crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')]))
  };
}
fs.mkdirSync(dir, {recursive:true});
if (mode === 'capture') {
  const html = fs.readFileSync(`${dir}/before.html`, 'utf8');
  fs.writeFileSync(`${dir}/baseline.json`, JSON.stringify(snapshot(html), null, 2));
  console.log('Captured baseline from original rendered HTML.');
} else {
  const response = await fetch(origin);
  if (!response.ok) throw Error(`Homepage status ${response.status}`);
  const html = await response.text();
  fs.writeFileSync(`${dir}/after.html`, html);
  const before = JSON.parse(fs.readFileSync(`${dir}/baseline.json`, 'utf8'));
  const after = snapshot(html);
  const issues = [];
  for (const key of ['headings', 'schemas', 'configuration']) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) issues.push({type:key});
  }
  // Next hoists metadata in a different order in production. Compare exact tag
  // values and occurrence counts; heading order remains strictly compared above.
  const metadataSet = items => items.map(item => JSON.stringify(item)).sort();
  if (JSON.stringify(metadataSet(before.metadata)) !== JSON.stringify(metadataSet(after.metadata))) issues.push({type:'metadata'});
  for (const key of ['links', 'images', 'ids', 'textNodes']) {
    const available = after[key].map(item => JSON.stringify(item));
    for (const item of before[key]) {
      const index = available.indexOf(JSON.stringify(item));
      if (index < 0) issues.push({type:key, missing:item});
      else available.splice(index,1);
    }
  }
  // The refinement explicitly simplifies/reorders enquiry controls. All their
  // original text is still checked above; SEO content order remains strict.
  const contentOrder = source => {
    const document = cheerio.load(source);
    document('form,script,style').remove();
    const nodes = [];
    const collect = element => {
      if(element.type === 'text' && normalize(element.data)) nodes.push(normalize(element.data));
      for(const child of element.children || []) collect(child);
    };
    collect(document('body')[0]);
    return nodes;
  };
  const originalContent = contentOrder(fs.readFileSync(`${dir}/before.html`, 'utf8'));
  const refinedContent = contentOrder(html);
  let textCursor = 0;
  for (const original of originalContent) {
    const index = refinedContent.findIndex((text, position) => position >= textCursor && text === original);
    if (index < 0) { issues.push({type:'original text order',missing:original}); break; }
    textCursor = index + 1;
  }
  const report = {origin,status:response.status, checks:['Exact ordered heading tags and wording','Exact metadata','Exact JSON-LD','Protected configuration SHA-256','Every original link and attributes','Every original image source and alt','Every original anchor ID','Every original body text node with occurrence counts','Original content order outside explicitly simplified enquiry controls'],counts:{headings:before.headings.length,links:before.links.length,images:before.images.length,ids:before.ids.length,textNodes:before.textNodes.length},issues};
  fs.writeFileSync(`${dir}/seo-comparison.json`, JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
  if (issues.length) process.exitCode = 1;
}
