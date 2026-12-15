import assert from 'node:assert/strict';import {blankTax,validateTax,taxQuote,receipt} from './finance.mjs';
const now=Date.parse('2026-12-15T12:00:00Z'),p=validateTax({...blankTax(),mode:'registered',seller_name:'Test seller',seller_address:'Test address',registration:'123456789RT0001',pickup_province:'ON',verified_until:'2026-12-31',reference:'Test only',rules:[{province:'ON',approved:true,reference:'Test',taxes:[{name:'HST',bps:1300,shipping_taxable:true,registration:''}]}]});
assert.equal(taxQuote({delivery:'pickup'},1000,0,p,now).total_cents,130);
assert.equal(taxQuote({delivery:'shipping',shipping_address:'{"country":"CA","region":"ON"}'},1000,200,p,now).total_cents,156);
assert.throws(()=>taxQuote({delivery:'shipping',shipping_address:'{"country":"CA","region":"BC"}'},1000,200,p,now),/tax_jurisdiction_unverified/);
assert.throws(()=>taxQuote({delivery:'pickup'},1000,0,blankTax(),now),/tax_policy_unverified/);
assert.throws(()=>receipt({state:'quoted'}),/receipt_unavailable/);
console.log('PASS: approved tax jurisdiction, tax-exclusive cents, shipping tax, receipt gate');
