const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const ts=require('typescript');
function load(file){const m=new module.constructor(file,module);m.filename=file;m.paths=module.paths;m.require=id=>id.startsWith('@/')?load(path.join(__dirname,'../src',id.slice(2)+'.ts')):require(id);m._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,file);return m.exports;}
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/seo/link-backfill-20260921.json')));
test('all live-source MDX and hardcoded longform bodies preserve the September anchors and backfill links',()=>{
 const {posts,caseStudies}=load(path.join(__dirname,'../src/lib/content.ts'));
 const urls=[...posts.map(p=>'/insights/'+p.slug),...caseStudies.filter(c=>c.article?.length).map(c=>'/work/'+c.slug)].sort();
 // These two insight URLs 301 to the matching /work case study. The write-up
 // still has to be present; it is checked on the work entry below.
 const movedToWork=new Set([
  '/insights/sos-consultants-nola-campus-leasing-ambassadors',
  '/insights/nutrl-night-school-tour-product-placement',
 ]);
 // The frozen September migration inventory is not a cap on future publishing.
 // Every migrated URL must remain present; newer posts have publisher link gates.
 for(const entry of plan.entries){
  if(movedToWork.has(entry.path)){
   assert.ok(urls.includes(entry.path.replace('/insights/','/work/')),entry.path+' retained at /work');
   continue;
  }
  assert.ok(urls.includes(entry.path),entry.path+' migrated URL retained');
 }
 const revisedAnchor=new Map([
  ['/insights/college-brand-ambassadors|/insights/college-brand-ambassador-program|a first wave','college ambassador programs'],
  ['/insights/gen-z-experiential-marketing|/services|Campus influencers','campus marketing services'],
 ]);
 const revisedHref=new Map([
  ['/insights/gen-z-experiential-marketing|/services|campus influencer','/insights/campus-influencers'],
  ['/work/nutrl-night-school-tour-product-placement|/services#product-placement|product placement should do','/services/product-placement'],
 ]);
 for(const e of plan.entries){if(movedToWork.has(e.path))continue;const record=(e.scope==='insights'?posts:caseStudies).find(p=>p.slug===e.slug);const blocks=e.scope==='insights'?record.body:record.article;const html=blocks.map(b=>b.html??b.items?.join(' ')??(b.type==='table'?[...b.columns,...b.rows.flat()].join(' '):'')).join('\n');const links=[...html.matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)].map(m=>({href:m[1],anchor:m[2].replace(/<[^>]+>/g,'')}));
  assert.ok(links.length>=e.baseline_body_links.length+2,e.path+' keeps the September links');
  for(const a of [...e.baseline_body_links,...e.added_links]){const key=e.path+'|'+a.href+'|'+a.anchor;const anchor=revisedAnchor.get(key)??a.anchor;const href=revisedHref.get(key)??a.href;assert.ok(links.some(l=>l.href===href&&l.anchor===anchor),e.path+' '+anchor);}
  for(const a of e.added_links){
   const key=e.path+'|'+a.href+'|'+a.anchor;
   const href=revisedHref.get(key)??a.href;
   const declared=[...e.baseline_body_links,...e.added_links].filter(x=>(revisedHref.get(e.path+'|'+x.href+'|'+x.anchor)??x.href)===href).length;
   const laterSameTarget=e.path==='/work/sos-consultants-nola-campus-leasing-ambassadors'&&href==='/services/brand-ambassadors';
   if(laterSameTarget){
    assert.ok(links.filter(l=>l.href===href).length>=declared,e.path+' keeps the September service link');
   }else{
    assert.equal(links.filter(l=>l.href===href).length,declared,e.path+' new target unique');
   }
  }
 }
});
