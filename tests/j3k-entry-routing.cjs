const fs=require('node:fs'),assert=require('node:assert/strict');
const target='https://feat-j3k-water-defense-regis.westsidewatch-github-io.pages.dev/preview/jerusalem-3000/';
const home=fs.readFileSync('public/index.html','utf8'),links=[...home.matchAll(/<a\b[^>]*>/g)].map(m=>m[0]).filter(t=>/data-gallery-feature=["']?jerusalem-3000\b/.test(t));
assert.equal(links.length,1);const href=links[0].match(/\bhref=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/);assert.equal(href?.slice(1).find(Boolean),target,'curation must use the current city branch, never the frozen whole-site copy');
const rules=fs.readFileSync('public/_redirects','utf8').split('\n').map(s=>s.trim().split(/\s+/));for(const path of ['/preview/jerusalem-3000','/preview/jerusalem-3000/','/preview/jerusalem-3000/index.html'])assert.ok(rules.some(r=>r[0]===path&&r[1]===target&&r[2]==='302'),'legacy city entry must route to the same runtime');
const source=fs.readFileSync('static/js/ws-editorial-gallery.js','utf8');assert.ok(source.includes('flight.href=card.href'),'expanded reading card must preserve the destination');assert.ok(!source.includes('jerusalem-3000/'),'gallery JavaScript must not substitute a second city destination');
console.log('PASS: one current-city destination, three legacy302 entry points, unchanged expanded-card destination');
