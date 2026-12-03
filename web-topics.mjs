const wikiEndpoint='https://ar.wikipedia.org/w/api.php';
const wikiAgent='EsharaGame/1.0 (https://github.com/Tarek1482000/isharet-etnein)';

async function wikiRequest(params){
 const url=new URL(wikiEndpoint);
 url.search=new URLSearchParams({action:'query',format:'json',formatversion:'2',...params});
 const cache=globalThis.caches?.default;
 const saved=await cache?.match(url.href);
 if(saved)return saved.json();
 const response=await fetch(url,{
   headers:{'User-Agent':wikiAgent,'Api-User-Agent':wikiAgent},
   signal:AbortSignal.timeout(3400),redirect:'error'
 });
 if(!response.ok)throw new Error('Wikipedia unavailable');
 const data=await response.json();
 if(data.error)throw new Error('Wikipedia query failed');
 if(cache)await cache.put(url.href,Response.json(data,{headers:{'Cache-Control':'public, max-age=3600'}})).catch(()=>{});
 return data;
}
function tidyWikiText(value){
 return String(value??'')
   .replace(/<[^>]*>/g,' ')
   .replace(/&(?:nbsp|quot|apos|lt|gt|amp|#39);/g,entity=>({'&nbsp;':' ','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>','&amp;':'&','&#39;':"'"}[entity]))
   .replace(/\[\d+\]/g,'')
   .replace(/[\u200e\u200f]/g,'')
   .replace(/\s+/g,' ').trim();
}
async function wikiSearch(query,limit=8){
 const result=await wikiRequest({list:'search',srsearch:query,srnamespace:'0',srlimit:String(limit),srprop:'snippet'});
 return (result.query?.search??[]).filter(page=>Number.isSafeInteger(page.pageid)).map(page=>({
   id:page.pageid,title:tidyWikiText(page.title).slice(0,120),snippet:tidyWikiText(page.snippet).slice(0,130)
 })).filter(page=>page.title);
}
function wikiSource(page){
 return {
   title:page.title,
   href:Number.isSafeInteger(page.lastrevid)
     ?'https://ar.wikipedia.org/w/index.php?oldid='+page.lastrevid
     :'https://ar.wikipedia.org/?curid='+page.pageid
 };
}
function wikiQuestions(pages){
 const result=[], seen=new Set();
 const titles=pages.map(page=>page.title);
 function add(prompt,options,explanation,source){
   if(seen.has(prompt))return;
   seen.add(prompt);
   result.push([prompt,options,0,explanation,source]);
 }
 for(const page of pages){
   const source=wikiSource(page);
   const text=tidyWikiText(page.extract).replace(/[٠-٩۰-۹]/g,digit=>{
     const point=digit.codePointAt(0);
     return String(point<0x6f0?point-0x660:point-0x6f0);
   });
   const snippets=text.split(/(?<=[.!؟])\s+/).filter(line=>line.length>=36&&line.length<=210);
   const years=new Set();
   for(const line of snippets){
     const match=/(?<![0-9])(?:1[0-9]{3}|20[0-9]{2})(?![0-9])/.exec(line);
     if(!match||years.has(match[0]))continue;
     const year=Number(match[0]);
     const fragment=line.replace(match[0],'____');
     const alternatives=[year-2,year+3,year+7].filter(other=>!line.includes(String(other)));
     if(alternatives.length!==3)continue;
     years.add(match[0]);
     add('كمّل السنة اللي ناقصة في المعلومة: «'+fragment+'»',[year,...alternatives].map(ar),'السنة المذكورة في المصدر هي '+ar(year)+'.',source);
     if(years.size>=2)break;
   }
   const headline=snippets.find(line=>line.includes(page.title)&&line.length<=170);
   const answers=[...new Set(titles.filter(title=>title!==page.title))].filter(title=>!headline?.includes(title));
   if(headline&&answers.length>=3){
     add('إيه الاسم الناقص في التعريف؟ «'+headline.split(page.title).join('____')+'»',
       [page.title,...answers.slice(0,3)],'التعريف بيتكلم عن '+page.title+'.',source);
   }
 }
 return result.slice(0,28);
}
function wikiSummary(row){
 return {id:'wiki-'+row.page_id,title:row.title,count:JSON.parse(row.deck).length};
}
async function buildWikiTopic(db,pageId){
 const saved=await db.prepare('SELECT page_id,title,deck,refreshed FROM web_topics WHERE page_id=?').bind(pageId).first();
 if(saved&&saved.refreshed>Date.now()-86400000*3)return wikiSummary(saved);
 const info=await wikiRequest({pageids:String(pageId),prop:'info'});
 const article=info.query?.pages?.find(page=>page.pageid===pageId&&page.ns===0&&!page.missing);
 if(!article)return null;
 const related=await wikiSearch(article.title,16);
 const ids=[...new Set([pageId,...related.map(page=>page.id)])].slice(0,17);
 const excerpts=await wikiRequest({
   pageids:ids.join('|'),prop:'info|extracts',exintro:'1',explaintext:'1',exchars:'1050',exlimit:'max'
 });
 const pages=(excerpts.query?.pages??[]).filter(page=>page.ns===0&&page.extract&&page.title)
   .map(page=>({...page,title:tidyWikiText(page.title).slice(0,120)}));
 const questions=wikiQuestions(pages);
 if(questions.length<4)return saved?wikiSummary(saved):null;
 const row={page_id:pageId,title:tidyWikiText(article.title).slice(0,120),deck:JSON.stringify(questions),refreshed:Date.now()};
 await db.prepare('INSERT INTO web_topics (page_id,title,deck,refreshed) VALUES (?,?,?,?) ON CONFLICT(page_id) DO UPDATE SET title=excluded.title,deck=excluded.deck,refreshed=excluded.refreshed')
   .bind(row.page_id,row.title,row.deck,row.refreshed).run();
 return wikiSummary(row);
}
async function loadWikiTopics(db,selection){
 const ids=Array.isArray(selection)
   ? [...new Set(selection.filter(key=>typeof key==='string'&&/^wiki-[1-9][0-9]{0,11}$/.test(key)))].slice(0,12)
   : [];
 if(!ids.length)return {};
 const placeholders=ids.map(()=>'?').join(',');
 const {results}=await db.prepare('SELECT page_id,title,deck FROM web_topics WHERE page_id IN ('+placeholders+')')
   .bind(...ids.map(id=>Number(id.slice(5)))).all();
 return Object.fromEntries(results.map(row=>['wiki-'+row.page_id,{title:row.title,deck:JSON.parse(row.deck)}]));
}
