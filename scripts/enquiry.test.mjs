import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

// Exercise the real shared helper without requiring Next's path-alias runtime.
const module = { exports:{} };
const contact = JSON.parse(readFileSync('src/data/contact.json','utf8'));
const compiled = ts.transpileModule(readFileSync('src/lib/enquiry.ts','utf8'), {
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;
vm.runInNewContext(compiled, {exports:module.exports,require:specifier=>{
  assert.equal(specifier,'@/data/site');return {contact};
}});
const { enquiryEmail } = module.exports;
const draft = (fields,page='https://www.exelciusautomation.com/') => {
  const data = new FormData();
  Object.entries(fields).forEach(([name,value])=>data.set(name,value));
  return new URL(enquiryEmail(data,page));
};

test('the original detailed contact flow retains recipient, subject and every field',()=>{
  const url = draft({name:'Asha',email:'asha@example.com',phone:'+91 9876543210',product:'PCC panel',category:'Electrical Solutions',address:'Delhi',message:'Please quote for our site.'});
  assert.equal(url.protocol,'mailto:');assert.equal(url.pathname,contact.email_sales);
  assert.equal(url.searchParams.get('subject'),'Product enquiry — PCC panel');
  assert.equal(url.searchParams.get('body'),'Full Name: Asha\nEmail: asha@example.com\nPhone Number: +91 9876543210\nProduct Name: PCC panel\nCategory Name: Electrical Solutions\nAddress: Delhi\nMessage: Please quote for our site.\n\nPage: https://www.exelciusautomation.com/');
});
test('a minimal enquiry works without optional product, category or phone fields',()=>{
  const url = draft({name:'Asha',email:'asha@example.com',message:'We need a project quotation.'});
  assert.equal(url.searchParams.get('subject'),'Product enquiry — Project requirement');
  assert.match(url.searchParams.get('body'),/Message: We need a project quotation\./);
  assert.ok(!url.searchParams.get('body').includes('undefined'));
});
test('company details and Unicode survive email URL encoding',()=>{
  const url=draft({company:'  R&D Engineering  ',name:'समीरा',email:'samira@example.com',message:'PLC & SCADA\nPhase 1: design + commissioning.'},'https://www.exelciusautomation.com/?source=home&campaign=engineering');
  const body=url.searchParams.get('body');
  assert.ok(body.startsWith('Company name: R&D Engineering\nFull Name: समीरा'));
  assert.ok(body.includes('Message: PLC & SCADA\nPhase 1: design + commissioning.'));
  assert.ok(body.endsWith('Page: https://www.exelciusautomation.com/?source=home&campaign=engineering'));
  assert.equal([...url.searchParams.keys()].length,2);
});
