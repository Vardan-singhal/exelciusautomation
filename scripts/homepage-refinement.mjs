import fs from 'node:fs';
import * as cheerio from 'cheerio';
import { gzipSync } from 'node:zlib';

const directory='audit/homepage-refinement';
const base=process.env.VERIFY_URL||'http://127.0.0.1:3000';
const response=await fetch(base);
if(!response.ok)throw Error(`Homepage ${response.status}`);
const html=await response.text();
fs.writeFileSync(`${directory}/after.html`,html);
const before=fs.readFileSync(`${directory}/before.html`,'utf8');
function inspect(source){
  const $=cheerio.load(source);
  const headings=$('h1,h2,h3,h4,h5,h6').toArray().map(el=>[el.name,$(el).text().replace(/\s+/g,' ').trim()]);
  const metadata=$('title,meta,link[rel="canonical"]').toArray().map(el=>JSON.stringify([el.name,$(el).attr(),$(el).text()])).sort();
  const schemas=$('script[type="application/ld+json"]').toArray().map(el=>JSON.parse($(el).text()));
  const root=$('.home-experience');
  const counts={sections:root.find('section').length,elements:root.find('*').length,images:root.find('img').length,technicalDisclosures:$('.source-services-group:not([aria-hidden="true"]) details').length,openTechnicalDisclosures:$('.source-services-group:not([aria-hidden="true"]) details[open]').length};
  root.find('script').remove();
  const contentBytes=Buffer.byteLength(root.html());
  return {headings,metadata,schemas,counts,contentBytes,contentGzipBytes:gzipSync(root.html()).length};
}
const original=inspect(before),after=inspect(html),issues=[];
for(const key of ['headings','metadata','schemas'])if(JSON.stringify(original[key])!==JSON.stringify(after[key]))issues.push(key);
const body=cheerio.load(html);
if(body('.automation-console,.solution-finder,.manufacturing-section,.technology-hub,.industry-explorer').length)issues.push('nonessential feature remains');
if(body('.hero-circuit').length)issues.push('animated circuit remains');
const reduction=(a,b)=>Number(((a-b)/a*100).toFixed(1));
const report={
  base,exactHeadingMetadataSchemaComparison:issues.length===0,
  before:original,after,
  reductions:{sections:original.counts.sections-after.counts.sections,elementsPercent:reduction(original.counts.elements,after.counts.elements),mainMarkupPercent:reduction(original.contentBytes,after.contentBytes),mainMarkupGzipPercent:reduction(original.contentGzipBytes,after.contentGzipBytes)},
  visualExperiences:['Hero','Capabilities and immediate credibility','Company, directors and execution approach','Core solutions and expandable original services','Industries, technology brands and differentiators','Engineering insights','Delivered projects','Certifications, testimonials, clients and FAQs','Final enquiry CTA'],
  lengthMeasurementLimit:'DOM and markup reductions are measured. Pixel scroll-height and viewport testing require a browser; the available browser runtime returned no browsers.',
  enquiryFunctionalChange:'Homepage form exposes full name, company, email and message; original additional controls remain in initial HTML under an optional disclosure. Form field order is intentionally simplified. Interior enquiry forms retain their original required fields.',
  issues
};
fs.writeFileSync(`${directory}/comparison.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,before:{...original,headings:original.headings.length,metadata:original.metadata.length,schemas:original.schemas.length},after:{...after,headings:after.headings.length,metadata:after.metadata.length,schemas:after.schemas.length}},null,2));
if(issues.length)process.exitCode=1;
