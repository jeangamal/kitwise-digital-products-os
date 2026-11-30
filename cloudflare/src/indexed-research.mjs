/**
 * Kitwise Deep Web Research v2.1.
 *
 * Tavily is a bounded search/index provider, never a demand or sales metric.
 * Results from the open web are untrusted data. The Worker does not fetch
 * returned pages directly, execute source content, or bypass access controls.
 */
export const SEARCH_API_URL="https://api.tavily.com/search";
export const SEARCH_LIMIT=8;
const MAX_RESULTS_PER_QUERY=5,MAX_DOCUMENTS=24,MAX_DOCUMENTS_PER_HOST=2;

const TRACKING_PARAM=/^(?:utm_|ref$|ref_|session|token|key|fbclid|gclid)/i;
const PRIVATE_HOST=/(?:^localhost$|\.localhost$|\.local$|\.internal$|\.home$)/i;
const IPV4=/^\d{1,3}(?:\.\d{1,3}){3}$/;
const TRASH_TITLE=/(?:\broyalty.free (?:images|photos|stock)\b|\b\d[\d,]* stock (?:photos|vectors|images)\b|stock (?:photos|vectors|images)\s*[–—-]\s*browse|\bimages\s*[–—-]\s*browse\b|\b\d+% off\b|\b(?:coupon|discount code|free trial)\b|\blog[ -]?in\b|\bsign[ -]?up\b)/i;
const VISUAL_OR_CAMPAIGN=/(?:design(?:er|ers|ing)?|visual|creative|campaign|marketing|advertis(?:e|ing)|brand|retail|e.?commerce|social media|graphic|illustration|3d|render|mockup|template|background|asset|content|stock|packaging|poster|banner|seasonal)/i;
const OCCASION_TERMS=/(?:calendar|holiday|occasion|festival|observance|season|ramadan|eid|lunar new year|valentine|easter|mother.?s day|women.?s day|new year|date)/i;

function safeText(value,limit=700){
  return typeof value==="string"?value.replace(/[\u0000-\u001f]+/g," ").replace(/\s+/g," ").trim().slice(0,limit):"";
}
export function publicResearchUrl(raw){
  try{
    const url=new URL(String(raw||""));
    const host=url.hostname.toLowerCase();
    if(url.protocol!=="https:"||url.username||url.password||!host.includes(".")||
      PRIVATE_HOST.test(host)||IPV4.test(host)||host.startsWith("[")||url.href.length>900)return null;
    url.hash="";
    for(const key of [...url.searchParams.keys()])if(TRACKING_PARAM.test(key))url.searchParams.delete(key);
    return url.href.length<=700?url.href:null;
  }catch(_){return null}
}
function yearFromUrl(url,title){
  const dated=url.pathname.match(/\/(20\d{2})[\/-](?:0?[1-9]|1[0-2])(?:[\/-]|$)/);
  if(dated)return Number(dated[1]);
  const headline=title.match(/\b(20\d{2})\b/);
  return headline?Number(headline[1]):null;
}
function sourceTier(host){
  if(/(?:^|\.)(?:gov|edu)$/.test(host)||/(?:^|\.)(?:un\.org|unesco\.org|who\.int)$/.test(host))return "public_authority";
  if(/(?:^|\.)(?:adobe\.com|canva\.com|pinterest\.com|google\.com|shopify\.com|mailchimp\.com|hubspot\.com|shutterstock\.com)$/.test(host))return "first_party_industry";
  if(/(?:^|\.)(?:behance\.net|dribbble\.com|creativebloq\.com|designweek\.co\.uk|marketingweek\.com|thinkwithgoogle\.com|wgsn\.com)$/.test(host))return "professional_industry";
  return "public_web";
}

export function buildSearchQueries(calendar,nowYear=2026){
  const upcoming=calendar.filter(item=>item.days_until>=20&&item.days_until<=210).slice(0,7);
  const names=upcoming.map(item=>item.name.replace(/\s*\(.*?\)/g,"")).join(", ")||"next 6 months";
  const nextYear=nowYear+1;
  return [
    {id:"occasion-calendar",department:"seasonal_intelligence",evidence_type:"official_event_date",
      purpose:"Verify upcoming occasion dates, regions and planning windows",
      query:`${nowYear} ${nextYear} official international observance retail marketing calendar dates ${names}`},
    {id:"designer-workflows",department:"demand_intelligence",evidence_type:"designer_workflow_observation",
      purpose:"Find concrete jobs designers and marketers need reusable assets to complete",
      query:`graphic designers marketing teams current workflow needs reusable visual assets campaign templates mockups backgrounds 3D components ${nowYear}`},
    {id:"buyer-campaigns",department:"demand_intelligence",evidence_type:"buyer_campaign_observation",
      purpose:"Find campaign formats and deliverables businesses are preparing",
      query:`${nowYear} ${nextYear} retail ecommerce brand campaign creative needs social ads email banners landing pages seasonal marketing ${names}`},
    {id:"visual-trends",department:"trend_intelligence",evidence_type:"industry_trend_observation",
      purpose:"Find current visual directions with commercial application",
      query:`${nowYear} ${nextYear} visual design trends commercial campaigns 3D illustration color typography packaging advertising report`},
    {id:"search-and-social-signals",department:"trend_intelligence",evidence_type:"demand_proxy",
      purpose:"Find explicitly described search, survey or platform trend signals",
      query:`${nowYear} consumer search trends Pinterest predicts Google trends visual marketing design upcoming occasions ${names}`},
    {id:"stock-platform-direction",department:"marketplace_intelligence",evidence_type:"platform_guidance",
      purpose:"Find current first-party calls for content and contributor guidance",
      query:`${nowYear} stock contributor call for content customer needs creative brief Adobe Stock Shutterstock design assets seasonal`},
    {id:"mena-seasonal-campaigns",department:"cultural_intelligence",evidence_type:"buyer_campaign_observation",
      purpose:"Find culturally specific MENA campaign needs and timing",
      query:`${nextYear} Ramadan Eid MENA brand retail hospitality campaign design trends creative assets culturally accurate`},
    {id:"evergreen-commercial-assets",department:"demand_intelligence",evidence_type:"designer_workflow_observation",
      purpose:"Find evergreen reusable asset needs outside one marketplace",
      query:`commercial designers most useful reusable assets isolated objects 3D elements mockups backgrounds textures frames presentations ecommerce`}
  ];
}

function fallbackQuery(){return {id:"manual",department:"unknown",evidence_type:"qualitative_observation",purpose:"Manual source assessment"}}
export function evaluateSource(item,query=fallbackQuery(),nowYear=2026){
  if(typeof query==="number"){nowYear=query;query=fallbackQuery()}
  const url=publicResearchUrl(item?.url);
  if(!url)return {accepted:false,reason:"unsafe_or_invalid_url"};
  const title=safeText(item?.title,220),excerpt=safeText(item?.content,900);
  if(!title||excerpt.length<35)return {accepted:false,reason:"empty_or_thin_result"};
  if(TRASH_TITLE.test(title))return {accepted:false,reason:"generic_or_promotional_listing"};
  const text=title+" "+excerpt;
  const isSeasonal=query.department==="seasonal_intelligence";
  if(isSeasonal?!OCCASION_TERMS.test(text):!VISUAL_OR_CAMPAIGN.test(text))
    return {accepted:false,reason:"not_relevant_to_research_question"};
  const parsed=new URL(url),publicationYear=yearFromUrl(parsed,title);
  if(["trend_intelligence","demand_intelligence","marketplace_intelligence"].includes(query.department)&&
    publicationYear!==null&&publicationYear<nowYear-1)
    return {accepted:false,reason:"outdated_market_observation"};
  const tier=sourceTier(parsed.hostname.toLowerCase());
  let quality=45;
  if(tier==="public_authority")quality+=25;
  else if(tier==="first_party_industry")quality+=20;
  else if(tier==="professional_industry")quality+=14;
  if(publicationYear===nowYear||publicationYear===nowYear+1)quality+=12;
  if(/(?:survey|search data|report|study|forecast|predicts|calendar|call for content|customer needs|campaign brief)/i.test(text))quality+=10;
  if(/(?:3d|mockup|template|background|isolated|campaign|email|social|retail|e.?commerce|designer)/i.test(text))quality+=6;
  return {accepted:true,url,title,excerpt,quality_score:Math.min(quality,100),
    category:query.department,evidence_type:query.evidence_type,source_tier:tier,
    research_purpose:query.purpose,publication_year:publicationYear,
    publication_date_confirmed:false};
}

export function assessSearchResponse(payload,query,clock,nowYear=2026){
  if(!payload||!Array.isArray(payload.results))throw new Error("search_invalid_response");
  const documents=[],rejected=[];
  for(const item of payload.results.slice(0,MAX_RESULTS_PER_QUERY)){
    const assessment=evaluateSource(item,query,nowYear);
    if(!assessment.accepted){rejected.push(assessment.reason);continue;}
    documents.push({id:query.id+":"+documents.length,query_id:query.id,
      department:query.department,research_purpose:query.purpose,
      title:assessment.title,url:assessment.url,excerpt:assessment.excerpt,
      source:new URL(assessment.url).hostname,retrieved_at:clock().toISOString(),
      evidence_type:assessment.evidence_type,category:assessment.category,
      source_tier:assessment.source_tier,quality_score:assessment.quality_score,
      publication_year:assessment.publication_year,publication_date_confirmed:false});
  }
  return {documents,rejected};
}
export function parseSearchResponse(payload,query,clock,nowYear=2026){
  return assessSearchResponse(payload,query?.id?query:fallbackQuery(),clock,nowYear).documents;
}

export function researchCoverage(documents=[]){
  const hosts=new Set(documents.map(item=>item.source));
  const departments=new Set(documents.map(item=>item.department).filter(Boolean));
  const evidenceTypes=new Set(documents.map(item=>item.evidence_type).filter(Boolean));
  return {documents:documents.length,distinct_hosts:hosts.size,departments:departments.size,
    evidence_types:evidenceTypes.size,deep_research_ready:documents.length>=8&&hosts.size>=4&&departments.size>=4};
}

export async function searchOpenWebResearch(apiKey,calendar,options={}){
  if(typeof apiKey!=="string"||apiKey.trim().length<20)
    return {status:"not_configured",documents:[],errors:["search_api_not_configured"],
      rejection_reasons:{},rejected_count:0,queries_attempted:0,coverage:researchCoverage([])};
  const fetchImpl=options.fetchImpl||fetch,clock=options.now||(()=>new Date());
  const year=clock().getUTCFullYear(),queries=buildSearchQueries(calendar,year).slice(0,SEARCH_LIMIT);
  const tasks=queries.map(async query=>{
    let response;
    try{
      response=await fetchImpl(SEARCH_API_URL,{method:"POST",
        headers:{authorization:"Bearer "+apiKey,"content-type":"application/json"},
        body:JSON.stringify({query:query.query,search_depth:"basic",max_results:MAX_RESULTS_PER_QUERY,
          include_answer:false,include_raw_content:false,include_images:false}),
        signal:AbortSignal.timeout(14000)});
    }catch(_){return {id:query.id,documents:[],rejected:[],error:"search_network_error"}}
    if(!response.ok){const status=response.status;return {id:query.id,documents:[],rejected:[],
      error:status===401||status===403?"search_auth_error":status===429?"search_quota_or_rate_limit":
        status>=500?"search_provider_unavailable":"search_http_error"}}
    try{return {id:query.id,...assessSearchResponse(await response.json(),query,clock,year),error:null}}
    catch(_){return {id:query.id,documents:[],rejected:[],error:"search_invalid_response"}}
  });
  const groups=await Promise.all(tasks),byUrl=new Map(),hostCounts=new Map(),reasons={};
  const candidates=groups.flatMap(group=>group.documents)
    .sort((a,b)=>b.quality_score-a.quality_score||a.url.localeCompare(b.url));
  for(const doc of candidates){
    const count=hostCounts.get(doc.source)||0;
    if(byUrl.has(doc.url)){reasons.duplicate_url=(reasons.duplicate_url||0)+1;continue}
    if(count>=MAX_DOCUMENTS_PER_HOST){reasons.host_diversity_cap=(reasons.host_diversity_cap||0)+1;continue}
    byUrl.set(doc.url,doc);hostCounts.set(doc.source,count+1);
    if(byUrl.size>=MAX_DOCUMENTS)break;
  }
  for(const group of groups)for(const reason of group.rejected)reasons[reason]=(reasons[reason]||0)+1;
  const errors=groups.filter(group=>group.error).map(group=>group.id+":"+group.error);
  const documents=[...byUrl.values()],coverage=researchCoverage(documents);
  return {status:documents.length?(errors.length?"partial":"ok"):"unavailable",documents,
    errors:errors.slice(0,SEARCH_LIMIT),rejected_count:Object.values(reasons).reduce((a,b)=>a+b,0),
    rejection_reasons:reasons,queries_attempted:queries.length,coverage};
}

// Compatibility name retained for existing callers while the implementation now searches the public web.
export const searchOfficialEditorial=searchOpenWebResearch;

export function makeIndexedPrompt(documents,calendar,utcDate){
  return JSON.stringify({researched_at_utc:utcDate,
    evidence_basis:"bounded public-web search excerpts; citations are observations, not proof of sales",
    coverage:researchCoverage(documents),
    evidence:documents.slice(0,MAX_DOCUMENTS).map((doc,index)=>({
      id:"S"+(index+1),title:doc.title,url:doc.url,source:doc.source,
      source_tier:doc.source_tier,department:doc.department,
      research_purpose:doc.research_purpose,evidence_type:doc.evidence_type,
      excerpt:doc.excerpt.slice(0,700),quality_score:doc.quality_score,
      publication_year:doc.publication_year,retrieval_time:doc.retrieved_at,
      note:"Search-index excerpt only. Verify source scope before treating a claim as fact."
    })),
    planning_calendar:calendar.slice(0,14).map(item=>({name:item.name,date:item.date,
      date_status:item.date_note?"tentative":"planning_date",date_note:item.date_note||null,
      days_until:item.days_until,upload_by:item.suggested_upload_by,status:item.production_status}))
  });
}

export const INDEXED_RESEARCH_MANDATE="Legacy name: use DEEP_RESEARCH_MANDATE from research-intelligence.mjs.";
