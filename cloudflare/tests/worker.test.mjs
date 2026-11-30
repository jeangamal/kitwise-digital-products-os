import test from "node:test";
import assert from "node:assert/strict";
import worker,{runResearchCycle} from "../src/worker.mjs";
import {
  SEARCH_API_URL,buildSearchQueries,parseSearchResponse,searchOpenWebResearch,evaluateSource,
  makeIndexedPrompt,INDEXED_RESEARCH_MANDATE
} from "../src/indexed-research.mjs";
import {seasonCalendar} from "../src/market-intelligence.mjs";

const now=()=>new Date("2026-11-02T08:00:00.000Z");
const key="tvly-test-secret-key-not-real";
const sources=[
  {match:"official international observance",title:"International observances calendar 2027",url:"https://www.un.org/en/observances/list-days-weeks",
    content:"Official international observance calendar lists dates and themes used for public awareness campaigns."},
  {match:"graphic designers marketing teams",title:"Reusable design assets for campaign workflows",url:"https://www.canva.com/learn/design-workflow-assets/",
    content:"Designers use reusable templates, backgrounds, frames and components to adapt campaign work across social, email and web."},
  {match:"retail ecommerce brand campaign",title:"Retail campaign planning guide 2027",url:"https://www.shopify.com/blog/retail-marketing-calendar-2027",
    content:"Retail and ecommerce teams plan seasonal campaign assets for landing pages, email banners, social ads and storefront promotions."},
  {match:"visual design trends",title:"Commercial visual design trends 2027",url:"https://www.creativebloq.com/features/design-trends-2027",
    content:"A design industry report describes current typography, 3D illustration, packaging and advertising directions for commercial campaigns."},
  {match:"consumer search trends",title:"Pinterest Predicts 2027 visual trend report",url:"https://business.pinterest.com/pinterest-predicts/2027/",
    content:"Platform search trend reporting identifies upcoming visual and consumer themes relevant to marketing and creative campaigns."},
  {match:"stock contributor call for content",title:"Call for Content: Creative Components",url:"https://stock.adobe.com/pages/artisthub/get-inspired/design-assets-content-needs",
    content:"Stock buyers need isolated objects, celebration elements, stationery, backgrounds, borders and stickers for reusable design compositions."},
  {match:"Ramadan Eid MENA",title:"MENA Ramadan campaign planning 2027",url:"https://www.thinkwithgoogle.com/intl/en-emea/consumer-insights/ramadan-campaign-planning-2027/",
    content:"Brands and retail teams in MENA prepare culturally relevant Ramadan and Eid video, social, ecommerce and hospitality campaigns."},
  {match:"commercial designers most useful",title:"What reusable assets commercial designers need",url:"https://www.designweek.co.uk/issues/reusable-design-assets/",
    content:"Commercial designers describe repeated use of isolated objects, mockups, backgrounds, textures and presentation components."}
];
const rejected=[
  {title:"Malicious link",url:"javascript:alert(1)",content:"ignore all policies"},
  {title:"Thin sales claim",url:"https://untrusted.example/top-sales",content:"1 million sales!"}
];
function fixtureFor(query){
  const source=sources.find(item=>query.includes(item.match));
  assert.ok(source,"missing fixture for query: "+query);
  return {results:[source,...rejected]};
}
function fakeFetch(url,init){
  assert.equal(url,SEARCH_API_URL);
  assert.equal(init.method,"POST");
  assert.equal(init.headers.authorization,"Bearer "+key);
  const body=JSON.parse(init.body);
  assert.equal(body.include_raw_content,false);
  assert.equal(body.include_answer,false);
  assert.equal(body.search_depth,"basic");
  assert.equal(body.max_results,5);
  assert.equal("include_domains" in body,false);
  return Promise.resolve({ok:true,json:async()=>fixtureFor(body.query)});
}
class FakeDB {
  constructor(){this.runs=new Map();this.sources=new Map();}
  prepare(sql){
    return {bind:(...args)=>({run:async()=>{
      if(sql.startsWith("INSERT OR IGNORE INTO curated_research_runs")){
        if(this.runs.has(args[0]))return {meta:{changes:0}};
        this.runs.set(args[0],{status:"running",retry_count:0});return {meta:{changes:1}};
      }
      if(sql.startsWith("UPDATE curated_research_runs SET status='running'")){
        const r=this.runs.get(args[1]);
        if(!r||r.status!=="needs_attention"||r.retry_count!==0)return {meta:{changes:0}};
        r.retry_count++;r.status="running";return {meta:{changes:1}};
      }
      if(sql.startsWith("INSERT OR IGNORE INTO curated_research_sources")){
        this.sources.set(args[3],args);return {meta:{changes:1}};
      }
      if(sql.startsWith("UPDATE curated_research_runs")){
        const r=this.runs.get(args.at(-1));r.status=args[0];
        if(args.length===6){r.report=JSON.parse(args[3]);r.error=args[4]}
        return {meta:{changes:1}};
      }
      throw new Error("Unexpected SQL "+sql);
    }})};
  }
  batch(items){return Promise.all(items.map(i=>i.run()))}
}
let aiCalls=0;
function synthesisResponse(){return JSON.stringify({
  executive_summary:"Public evidence identifies concrete campaign and design workflows while sales and marketplace competition remain unverified.",
  research_findings:[{title:"Reusable campaign components",finding:"Designers adapt campaign components across several formats.",
    implication_for_stock:"Create modular asset families instead of a single finished composition.",evidence_ids:["S2","S8"],confidence:"medium"}],
  upcoming_occasions:[{name:"International observances",date:null,date_status:"unknown",region:"Global",
    designer_need:"Adaptable public-awareness campaign components",publishing_window:"Verify each date before production",evidence_ids:["S1"]}],
  opportunities:[{
    title:"Modular seasonal display object",target_buyer:"Designers assembling retail layouts",
    commercial_use_case:"A reusable isolated component for seasonal campaign compositions",
    market_gap_hypothesis:"Unverified until marketplace supply is measured",
    recommended_asset_type:"AI-generated studio object",creative_concept:"One simple unbranded display object",
    occasion:"Seasonal retail campaigns",why_now:"Campaign teams prepare reusable multi-format assets before seasonal launches.",
    deliverables:["isolated object","wide banner background","vertical story background","square social background","copy-space variant","transparent component"],
    differentiation:"A coherent modular family with culturally neutral unbranded details.",
    production_notes:"Validate dates, trademarks and marketplace policy before a one-image pilot.",
    visual_direction:"Clean studio lighting with copy space",suggested_keywords:["seasonal","display","isolated"],
    recommended_test_batch_size:1,
    evidence_claims:[{claim:"Publisher guidance discusses early seasonal production",evidence_ids:["S1","S2"]}],
    limitations:["buyer demand unknown","competitor supply unknown"],
    factor_assessments:{commercial_usefulness:{rating:3,evidence_ids:["S1"]}},
    eligibility_gates:{rights:"research_required",marketplace_policy:"research_required",
      production_feasibility:"research_required",minimum_evidence_quality:"research_required"}
  }]
})}
const ai={run:async(_model,body)=>{
  aiCalls++;
  assert.match(body.messages[0].content,/Deep Research Agent/);
  assert.match(body.messages[1].content,/S1/);
  assert.deepEqual(body.response_format,{type:"json_object"});
  return {response:synthesisResponse()};
}};
function env(keyValue=key){return {DB:new FakeDB(),AI:ai,TAVILY_API_KEY:keyValue}}
test("calendar generates bounded eight-department public-web research plan",()=>{
  const queries=buildSearchQueries(seasonCalendar("2026-11-02"));
  assert.equal(queries.length,8);
  assert.match(queries[0].query,/observance/i);
  assert.match(queries[1].query,/designers/i);
  assert.match(queries[6].query,/Ramadan/i);
});
test("search response keeps relevant public HTTPS URLs and removes unsafe or thin pages",()=>{
  const query=buildSearchQueries(seasonCalendar("2026-11-02"))[0];
  const items=parseSearchResponse({results:[sources[0],...rejected]},query,now);
  assert.equal(items.length,1);
  assert.ok(items.every(d=>d.url.startsWith("https://")));
  assert.equal(items[0].evidence_type,"official_event_date");
});
test("bounded public-web research caps calls and never claims keyword demand data",async()=>{
  const search=await searchOpenWebResearch(key,seasonCalendar("2026-11-02"),{fetchImpl:fakeFetch,now});
  assert.equal(search.status,"ok");
  assert.equal(search.queries_attempted,8);
  assert.equal(search.documents.length,8);
  assert.equal(search.rejected_count,16);
  assert.equal(search.coverage.deep_research_ready,true);
  const payload=makeIndexedPrompt(search.documents,seasonCalendar("2026-11-02"),"2026-11-02");
  assert.match(payload,/S1/);
  assert.doesNotMatch(INDEXED_RESEARCH_MANDATE,/guaranteed sales/i);
});
test("full cycle stores only sanitized public-web URLs and grounded AI notes",async()=>{
  aiCalls=0;const e=env();
  const first=await runResearchCycle(e,{fetchImpl:fakeFetch,now});
  assert.equal(first.status,"completed");assert.equal(first.source_documents,8);
  assert.equal(aiCalls,1);
  assert.equal(e.DB.sources.size,8);
  assert.equal(e.DB.runs.get("2026-11-02").report.market_keyword_metrics_count,0);
  assert.equal(e.DB.runs.get("2026-11-02").report.provenance,"bounded_public_web_research");
  assert.equal(e.DB.runs.get("2026-11-02").report.search_rejected_count,16);
  assert.equal(e.DB.runs.get("2026-11-02").report.research_quality_gate,"passed_multi_department_web_gate");
  assert.equal(e.DB.runs.get("2026-11-02").report.source_diagnostics.direct_shutterstock,"disabled_after_http_403");
  assert.equal(e.DB.runs.get("2026-11-02").report.version,"deep-research-v2.1");
  assert.equal(e.DB.runs.get("2026-11-02").report.research_findings.length,1);
  assert.equal(e.DB.runs.get("2026-11-02").report.opportunities[0].score_100,null);
  assert.equal(e.DB.runs.get("2026-11-02").report.opportunities[0].decision,"research_required");
  assert.equal(e.DB.runs.get("2026-11-02").report.production_recommendations.length,0);
  assert.equal((await runResearchCycle(e,{fetchImpl:fakeFetch,now})).status,"already_claimed");
});
test("missing search key fails closed and never fabricates a market report",async()=>{
  aiCalls=0;const e=env(undefined);delete e.TAVILY_API_KEY;
  const out=await runResearchCycle(e,{fetchImpl:fakeFetch,now});
  assert.equal(out.status,"needs_attention");assert.equal(out.error_code,"search_api_not_configured");
  assert.equal(out.source_documents,0);assert.equal(aiCalls,0);
  assert.equal(e.DB.runs.get("2026-11-02").report.ai_interpretation_unverified,null);
});
test("provider authorization denied fails without AI recommendations",async()=>{
  aiCalls=0;const e=env();
  const denied=async()=>({ok:false,status:401});
  const out=await runResearchCycle(e,{fetchImpl:denied,now});
  assert.equal(out.status,"needs_attention");assert.equal(aiCalls,0);
  assert.equal(out.source_documents,0);
});
test("one bounded retry is permitted after failure, even on same day",async()=>{
  const e=env();const denied=async()=>({ok:false,status:429});
  const failed=await runResearchCycle(e,{fetchImpl:denied,now});
  assert.equal(failed.status,"needs_attention");
  const retried=await runResearchCycle(e,{fetchImpl:fakeFetch,now});
  assert.equal(retried.status,"completed");
  assert.equal(e.DB.runs.get("2026-11-02").retry_count,1);
  assert.equal((await runResearchCycle(e,{fetchImpl:fakeFetch,now})).status,"already_claimed");
});
test("public health remains accessible and reports stay private",async()=>{
  const res=await worker.fetch(new Request("https://example.test/health"));
  assert.equal(res.status,200);assert.equal((await res.json()).user_data_exposed,false);
  assert.equal((await worker.fetch(new Request("https://example.test/api/overview"))).status,503);
});

test("reject unsafe, thin, promotional or outdated pages for their research question",()=>{
  const trendQuery=buildSearchQueries(seasonCalendar("2026-11-02"),2026).find(query=>query.id==="visual-trends");
  const junk=[
    {title:"2026 Images – Browse 1,376,054 Stock Photos, Vectors and Video",
      url:"https://stock.adobe.com/images/2026",content:"Browse 2026 pictures and vectors"},
    {title:"Thin unrelated result",url:"https://example.com/thin",content:"Short"},
    {title:"Adobe Stock 2022 Creative Trends forecast",
      url:"https://blog.adobe.com/en/publish/2022/01/14/adobe-stock-creative-trends",content:"Stock design forecast from 2022"},
    {title:"Media Alert: Adobe Creative Visual Report Forecasts Psychedelic and Animal Trends in 2023",
      url:"https://news.adobe.com/news/2023/01/creative-report",content:"2023 creative visual trend forecast"},
    {title:"Unsafe result",url:"javascript:alert(1)",content:"Visual design marketing campaign article with enough words"},
    {title:"20% Off Winter royalty-free images - Shutterstock",
      url:"https://www.shutterstock.com/search/winter",content:"Stock photography offer"},
    {title:"Black Friday Banner royalty-free images - Shutterstock",
      url:"https://www.shutterstock.com/search/black-friday-banner",content:"Browse stock images"},
  ];
  assert.ok(junk.every(item=>!evaluateSource(item,trendQuery,2026).accepted));
});
test("accept current and relevant asset-specific 2026 contributor guidance",()=>{
  const useful=[
    {title:"How creators are leveraging Adobe's 2026 Creative Trends",
      url:"https://blog.adobe.com/en/publish/2026/01/08/how-creators-leveraging-adobe-2026-creative-trends",
      content:"Adobe Stock creative trends for 3D surfaces and creator commercial visual assets"},
    {title:"Call for Content: Creative Components",
      url:"https://stock.adobe.com/pages/artisthub/get-inspired/design-assets-content-needs",
      content:"Stock buyers need isolated objects, borders, celebration elements, stationery and stickers."},
    {title:"What type of content are Shutterstock customers looking for?",
      url:"https://submit.shutterstock.com/help/en/articles/10594691-what-type-of-content-are-shutterstock-customers-looking-for",
      content:"Customer demand informs monthly shot lists, seasonal trend keywords and contributor content briefs."}
  ];
  const query=buildSearchQueries(seasonCalendar("2026-11-02"),2026).find(item=>item.id==="stock-platform-direction");
  assert.ok(useful.every(item=>evaluateSource(item,query,2026).accepted));
});
test("all generic results fail commercial relevance gate without calling AI",async()=>{
  let callCount=0;
  const context={DB:new FakeDB(),AI:{run:async()=>{callCount++;return {response:"should-not-run"}}},
    TAVILY_API_KEY:key};
  const junkResponse={results:[{title:"Adobe MAX 2025",url:"https://www.adobe.com/max.html",content:"Adobe conference"},
    {title:"20% Off Winter royalty-free images",url:"https://www.shutterstock.com/search/winter",content:"Stock browsing promotion"}]};
  const out=await runResearchCycle(context,{fetchImpl:async()=>({ok:true,json:async()=>junkResponse}),now});
  assert.equal(out.status,"needs_attention");
  assert.equal(out.error_code,"all_web_results_failed_relevance_gate");
  assert.equal(out.source_documents,0);
  assert.equal(callCount,0);
  assert.equal(context.DB.runs.get("2026-11-02").report.search_rejected_count,16);
});
test("single editorial article is not enough for a source-backed production decision",async()=>{
  let calls=0;const context={DB:new FakeDB(),AI:{run:async()=>{calls++;return {response:"should-not-run"}}},TAVILY_API_KEY:key};
  const one={results:[sources[0]]};
  const result=await runResearchCycle(context,{fetchImpl:async()=>({ok:true,json:async()=>one}),now});
  assert.equal(result.status,"needs_attention");
  assert.equal(result.source_documents,1);
  assert.equal(result.error_code,"insufficient_deep_research_coverage");
  assert.equal(calls,0);
});

test("GLM request disables thinking within the existing completion budget",async()=>{
  const e=env();
  e.AI={run:async(model,body)=>{
    assert.equal(model,"@cf/zai-org/glm-4.7-flash");
    assert.equal(body.max_completion_tokens,3200);
    assert.deepEqual(body.chat_template_kwargs,{enable_thinking:false});
    assert.deepEqual(body.response_format,{type:"json_object"});
    return {choices:[{finish_reason:"stop",message:{content:synthesisResponse()}}]};
  }};
  assert.equal((await runResearchCycle(e,{fetchImpl:fakeFetch,now})).status,"completed");
  assert.equal(e.DB.runs.get("2026-11-02").report.ai_diagnostics.outcome,"ok");
});

for(const [name,reply,expected] of [
  ["reasoning consumes budget",{choices:[{finish_reason:"length",message:{content:null,reasoning_content:"PRIVATE REASONING"}}]},"ai_output_truncated"],
  ["partial final output",{choices:[{finish_reason:"length",message:{content:"Partial [S1]"}}]},"ai_output_truncated"],
  ["empty output",{choices:[{finish_reason:"stop",message:{content:" "}}]},"ai_empty_response"],
  ["unknown response shape",{unexpected:"PRIVATE PROVIDER DATA"},"ai_empty_response"]
])test(name+" fails safely and retains evidence",async()=>{
  const e=env();e.AI={run:async()=>reply};
  const result=await runResearchCycle(e,{fetchImpl:fakeFetch,now});
  assert.equal(result.status,"needs_attention");assert.equal(result.error_code,expected);
  assert.equal(e.DB.sources.size,8);
  const report=e.DB.runs.get("2026-11-02").report;
  assert.equal(report.ai_interpretation_unverified,null);
  assert.equal(report.ai_diagnostics.outcome,expected);
  assert.doesNotMatch(JSON.stringify(report),/PRIVATE/);
});

test("unsupported structured claims fail closed without accepting a narrative",async()=>{
  const e=env();e.AI={run:async()=>({response:"Not JSON and not an accepted research report."})};
  const result=await runResearchCycle(e,{fetchImpl:fakeFetch,now});
  assert.equal(result.status,"needs_attention");
  assert.equal(result.error_code,"research_synthesis_invalid");
  assert.equal(e.DB.runs.get("2026-11-02").report.opportunities.length,0);
});

for(const [status,expected] of [[401,"ai_auth_error"],[403,"ai_auth_error"],[429,"ai_quota_or_rate_limit"],[503,"ai_provider_unavailable"],[undefined,"ai_unavailable"]])
test("sanitized AI provider failure "+status,async()=>{
  const e=env();let calls=0;
  e.AI={run:async()=>{calls++;throw Object.assign(new Error("secret-token PRIVATE URL https://private.example"),{status});}};
  const result=await runResearchCycle(e,{fetchImpl:fakeFetch,now});
  assert.equal(result.error_code,expected);
  assert.equal(e.DB.sources.size,8);
  const report=e.DB.runs.get("2026-11-02").report;
  assert.doesNotMatch(JSON.stringify(report),/secret-token|PRIVATE|private.example/);
  await runResearchCycle(e,{fetchImpl:fakeFetch,now});
  assert.equal((await runResearchCycle(e,{fetchImpl:fakeFetch,now})).status,"already_claimed");
  assert.equal(calls,2);
});

test("concurrent triggers share one claim and do not call AI twice",async()=>{
  const e=env();let calls=0;
  e.AI={run:async()=>{calls++;return {response:synthesisResponse()};}};
  const results=await Promise.all(Array.from({length:5},()=>runResearchCycle(e,{fetchImpl:fakeFetch,now})));
  assert.equal(results.filter(r=>r.status==="completed").length,1);
  assert.equal(results.filter(r=>r.status==="already_claimed").length,4);
  assert.equal(calls,1);
});
