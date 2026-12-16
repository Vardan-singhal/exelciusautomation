import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import * as cheerio from 'cheerio';

const base = process.env.VERIFY_URL || 'http://127.0.0.1:3000';
const start = performance.now();
const response = await fetch(base);
const html = await response.text();
const responseMs = Math.round(performance.now() - start);
const $ = cheerio.load(html);
const issues=[];
const urls = new Set();
$('a[href]').each((_,el)=>{
  const href=$(el).attr('href');
  if(!href || /^(mailto:|tel:|https?:\/\/|#)/.test(href))return;
  urls.add(href);
});
const routes=[];
const pending=[...urls];
await Promise.all(Array.from({length:4},async()=>{
  while(pending.length){
    const route=pending.shift();
    try {
      const r=await fetch(new URL(route,base),{signal:AbortSignal.timeout(60000)});
      await r.arrayBuffer();
      routes.push({route,status:r.status});
      if(r.status!==200)issues.push({type:'route',route,status:r.status});
    } catch(error){issues.push({type:'route',route,error:String(error)});}
  }
}));
const assets=[];
const sources=new Set($('img[src]').toArray().map(el=>$(el).attr('src')));
for(const source of sources){
  const file=path.join('public',decodeURIComponent(new URL(source,base).pathname));
  if(!fs.existsSync(file)){issues.push({type:'image missing',source});continue;}
  const bytes=fs.statSync(file).size;
  assets.push({source,bytes});
  if(bytes>=100_000)issues.push({type:'image budget',source,bytes});
}
const backgrounds=[...fs.readFileSync('src/components/HomeRefinement.css','utf8').matchAll(/url\(['"]?([^'"\)]+)['"]?\)/g)].map(match=>match[1]);
for(const source of backgrounds)if(!fs.existsSync(path.join('public',source)))issues.push({type:'background missing',source});
const files = [...new Set($('script[src],link[rel="stylesheet"]').toArray().map(el=>$(el).attr('src')||$(el).attr('href')))];
const delivery=[];
for(const url of files){const r=await fetch(new URL(url,base));const data=Buffer.from(await r.arrayBuffer());delivery.push({url,status:r.status,bytes:data.length,gzipBytes:gzipSync(data).length});if(r.status!==200)issues.push({type:'bundle',url,status:r.status});}
const report={
  base,status:response.status,responseMs,htmlBytes:Buffer.byteLength(html),htmlGzipBytes:gzipSync(html).length,
  scriptsAndStyles:delivery,
  imageCount:sources.size,totalReferencedImageBytes:assets.reduce((n,a)=>n+a.bytes,0),largestImageBytes:Math.max(...assets.map(a=>a.bytes)),
  linkedRoutes:routes.sort((a,b)=>a.route.localeCompare(b.route)),
  checks:{oneH1:$('h1').length===1,originalContentInInitialHTML:html.includes('PCC and MCC Control Panel')&&html.includes('What Our Clients Say'),noVideoOrCanvas:$('video,canvas').length===0,unnecessaryToolsRemoved:$('.automation-console,.solution-finder,.manufacturing-section,.technology-hub').length===0,nativeEmailDelivery:html.includes('Prepare Enquiry Email'),compactEnquiry:$('.enquiry-form.is-compact [required]').length===3&&$('.enquiry-form.is-compact [name="company"]').length===1,technicalCopyInDisclosures:$('.source-services-group:not([aria-hidden="true"]) details').length===12&&$('.source-services-group:not([aria-hidden="true"]) details[open]').length===0},
  browserQA:'Unavailable: the supplied browser runtime returned no available browsers. No viewport, interaction, console, Lighthouse, LCP, CLS or INP results are claimed.',issues
};
for(const [check,passed] of Object.entries(report.checks))if(!passed)issues.push({type:'check',check});
fs.writeFileSync(`${process.env.QUALITY_REPORT_DIR || 'audit/homepage-refinement'}/quality-report.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,scriptsAndStyles:delivery.map(({url,...rest})=>rest),linkedRoutes:routes.length},null,2));
if(issues.length)process.exitCode=1;
