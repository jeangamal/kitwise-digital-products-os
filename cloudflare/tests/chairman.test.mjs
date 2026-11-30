import test from "node:test";
import assert from "node:assert/strict";
import { Script } from "node:vm";
import worker from "../src/worker.mjs";
import { authorizeChairman, chairmanOverview } from "../src/chairman.mjs";
import { DASHBOARD_HTML } from "../src/dashboard.mjs";

const GOOD = "a".repeat(64);
const BAD = "b".repeat(64);
function req(path, key = null, method = "GET", origin = null) {
  const headers = {};
  if (key) headers.authorization = "Bearer " + key;
  if (origin) headers.origin = origin;
  return new Request("https://kitwise.test" + path, { method, headers });
}
function envWithRows(rows = []) {
  return {
    CHAIRMAN_DASHBOARD_KEY: GOOD,
    DB: {
      prepare(sql) {
        if (sql.includes("FROM curated_research_runs")) return {
          all: async () => ({ results: rows })
        };
        if (sql.includes("FROM curated_research_sources")) return {
          bind: () => ({ all: async () => ({ results: [
            { title:"Untrusted page",url:"javascript:alert(1)",source:"shutterstock.com",
              query_id:"shutterstock-customer-brief",retrieved_at:"2026-11-02" },
            { title:"Stock contributor seasonal briefs",url:"https://submit.shutterstock.com/help/en/articles/10594691-what-type-of-content-are-shutterstock-customers-looking-for",
              source:"submit.shutterstock.com",query_id:"shutterstock-customer-brief",retrieved_at:"2026-11-02" }
          ] }) })
        };
        if (sql.startsWith("INSERT OR IGNORE") ||
            sql.startsWith("UPDATE curated_research_runs SET status='running'")) return {
          bind: () => ({ run: async () => ({ meta: { changes: 0 } }) })
        };
        throw new Error("unexpected_query");
      }
    }, AI: {}
  };
}
const row = {
  day: "2026-11-02", status: "completed",
  started_at: "2026-11-02T07:17:00Z", completed_at: "2026-11-02T07:18:00Z",
  evidence_count: 8, error_code: null,
  report_json: JSON.stringify({
    ai_interpretation_unverified: "Possible opportunity; buyer validation required.",
    missing: ["verified_buyer_intent", "marketplace_sales"],
    provenance: "live_public_discussion_signals",
    agent: "@cf/zai-org/glm-4.7-flash",
    version: "microstock-curated-v0.6",indexed_source_count:2,
    search_rejected_count:7,research_quality_gate:"passed_editorial_gate",
    search_rejection_reasons:{outdated_trend_article:2,generic_or_promotional_listing:5},
    source_documents:[{url:"https://submit.shutterstock.com/help/en/articles/10594691-what-type-of-content-are-shutterstock-customers-looking-for",title:"Contributor shot list",category:"contributor_guidance",quality_score:90}],
    source_diagnostics:{indexed_search:"ok",direct_shutterstock:"disabled_after_http_403"},
    shortlist: [],
    season_calendar: [{name:"Valentine\u0027s Day",date:"2027-02-14",days_until:104,suggested_upload_by:"2026-12-01",production_status:"prepare_and_upload_now"}]
  })
};

test("dashboard loads a publicly viewable login shell without private data", async () => {
  const response = await worker.fetch(req("/dashboard"));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-security-policy"), /script-src 'nonce-/);
  assert.match(response.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  assert.equal(response.headers.get("cache-control"), "no-store, private");
  const html = await response.text();
  assert.match(html, /Unlock your Chairman Office/);
  assert.doesNotMatch(html, /Possible opportunity; buyer validation required/);
  assert.doesNotMatch(html, /https:\/\/hn\.algolia\.com/);
});

test("embedded client script is valid JavaScript and does not persist keys", () => {
  const match = DASHBOARD_HTML.match(/<script nonce="__NONCE__">([\s\S]*?)<\/script>/);
  assert.ok(match);
  assert.doesNotThrow(() => new Script(match[1]));
  assert.doesNotMatch(match[1], /localStorage|sessionStorage|document\.cookie/);
});

test("unauthorized and unconfigured API routes fail closed", async () => {
  const env = envWithRows([row]);
  const without = await worker.fetch(req("/api/overview"), env);
  assert.equal(without.status, 401);
  assert.doesNotMatch(await without.text(), /Possible opportunity/);
  const wrong = await worker.fetch(req("/api/overview", BAD), env);
  assert.equal(wrong.status, 401);
  const notConfigured = await worker.fetch(req("/api/overview", GOOD), { DB: env.DB });
  assert.equal(notConfigured.status, 503);
  assert.equal(await authorizeChairman(req("/api/overview", GOOD), env), "authorized");
  assert.equal(await authorizeChairman(req("/api/overview", BAD), env), "unauthorized");
});

test("valid chairman credential reads only private reports and sanitizes source links", async () => {
  const res = await worker.fetch(req("/api/overview", GOOD), envWithRows([row]));
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.research.latest.evidence_count, 8);
  assert.equal(data.research.latest.report.indexed_source_count,2);
  assert.equal(data.research.latest.report.ai_interpretation_unverified, "Possible opportunity; buyer validation required.");
  assert.equal(data.research.sources[0].url, null);
  assert.match(data.research.sources[1].url, /^https:\/\/submit.shutterstock.com\/help\//);
  assert.equal(data.business.verified_profit, null);
  assert.equal(data.departments.find(d => d.name === "Product Operations").implemented, false);
  assert.equal(data.departments.find(d => d.name === "Microstock Market Intelligence").implemented, true);
});

test("authenticated research department exposes null scores and allowlisted evidence gaps",async()=>{
  const deep={...row,report_json:JSON.stringify({...JSON.parse(row.report_json),
    version:"deep-research-v2.0",
    evidence_ledger:[{id:"S1",source:"Adobe Stock",source_url:"https://stock.adobe.com/pages/artisthub/get-inspired/design-assets-content-needs",
      title:"Creative components guidance",evidence_type:"qualitative_observation",confidence:"medium",secret_excerpt:"PRIVATE"}],
    research_departments:[{id:"competition_intelligence",state:"research_required",evidence_ids:[],
      limitations:["no_current_marketplace_supply_measurement"],private_note:"PRIVATE"}],
    source_registry:[{id:"adobe_stock_marketplace_supply",name:"Adobe supply observations",
      access_method:"authorized_manual_snapshot_or_approved_api",status:"not_connected",
      reliability:"unknown_until_observed",cost_status:"no_paid_access_approved",availability:"research_required",
      limitations:["listing_counts_are_not_sales"],private_note:"PRIVATE"}],
    opportunities:[{id:"OPP-20261130-01",title:"Utility component hypothesis",target_marketplace:"adobe",
      target_buyer:"Commercial layout designers",commercial_use_case:"Reusable composition component",
      why_now:"Campaign teams need reusable multi-format components.",
      deliverables:["isolated object","wide banner","vertical story","square social","copy-space variant","transparent component"],
      differentiation:"Coherent modular family instead of one finished composition.",
      evidence_claims:[{claim:"Adobe requests reusable creative components",evidence_ids:["S1"],private_note:"PRIVATE"}],
      score_100:null,decision:"research_required",production_eligible:false,
      missing_evidence_factors:["buyer_demand","supply_competition_gap"],private_note:"PRIVATE"}]
  })};
  const body=await (await worker.fetch(req("/api/overview",GOOD),envWithRows([deep]))).json();
  assert.equal(body.research.latest.report.opportunities[0].score_100,null);
  assert.equal(body.research.latest.report.opportunities[0].decision,"research_required");
  assert.equal(body.research.latest.report.production_recommendation_count,0);
  assert.equal(body.research.latest.report.research_departments[0].state,"research_required");
  assert.deepEqual(body.research.latest.report.opportunities[0].evidence_claims,[{
    claim:"Adobe requests reusable creative components",evidence_ids:["S1"],claim_type:"ai_interpretation"
  }]);
  assert.doesNotMatch(JSON.stringify(body),/PRIVATE|secret_excerpt|private_note/);
  const elements=await dashboardFor([deep]);
  assert.match(elements.get("opportunities-table").children[0].children[2].textContent,/isolated object/);
  assert.match(elements.get("opportunities-table").children[0].children[3].textContent,/Adobe requests reusable creative components \[S1\]/);
  assert.match(elements.get("opportunities-table").children[0].children[4].textContent,/Research required/);
});

test("dashboard shows waiting state when no runs exist", async () => {
  const data = await chairmanOverview(envWithRows());
  assert.equal(data.research.latest, null);
  assert.deepEqual(data.research.sources, []);
  assert.equal(data.research.run_count, 0);
});

test("protected run action requires key, POST method and same-origin", async () => {
  const env = envWithRows([row]);
  assert.equal((await worker.fetch(req("/api/research/run", null, "POST"), env)).status, 401);
  assert.equal((await worker.fetch(req("/api/research/run", GOOD), env)).status, 404);
  assert.equal((await worker.fetch(req("/api/research/run", GOOD, "POST", "https://evil.example"), env)).status, 403);
  const promises = [];
  const ctx = { waitUntil(p) { promises.push(p); } };
  const res = await worker.fetch(req("/api/research/run", GOOD, "POST", "https://kitwise.test"), env, ctx);
  assert.equal(res.status, 202);
  await Promise.all(promises);
});

test("health remains public but does not include researcher records", async () => {
  const res = await worker.fetch(req("/health"), envWithRows([row]));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).user_data_exposed, false);
});

const diagnosticRow = diagnostics => ({...row, status:"needs_attention",
  report_json:JSON.stringify({...JSON.parse(row.report_json),ai_diagnostics:diagnostics})});

test("private overview exposes only allowlisted AI diagnostics",async()=>{
  const diagnostics={outcome:"ai_output_truncated",finish_reason:"length",
    final_text_present:false,reasoning_present:true,http_status:429,
    message:"PRIVATE TOKEN",reasoning_content:"PRIVATE REASONING",prompt:"PRIVATE PROMPT"};
  const response=await worker.fetch(req("/api/overview",GOOD),envWithRows([diagnosticRow(diagnostics)]));
  const body=await response.json();
  assert.deepEqual(body.research.latest.report.ai_diagnostics,{
    outcome:"ai_output_truncated",finish_reason:"length",final_text_present:false,
    reasoning_present:true,http_status:429
  });
  assert.doesNotMatch(JSON.stringify(body),/PRIVATE/);
  const denied=await worker.fetch(req("/api/overview"),envWithRows([diagnosticRow(diagnostics)]));
  assert.equal(denied.status,401);
  assert.doesNotMatch(await denied.text(),/ai_output_truncated|reasoning_present|PRIVATE/);
});

test("legacy and malformed diagnostics remain unknown without changing historical rows",async()=>{
  const original=JSON.stringify(row);
  assert.equal((await chairmanOverview(envWithRows([row]))).research.latest.report.ai_diagnostics,null);
  assert.equal(JSON.stringify(row),original);
  for(const value of [[],"PRIVATE",{outcome:"PRIVATE"},null]) {
    const data=await chairmanOverview(envWithRows([diagnosticRow(value)]));
    assert.equal(data.research.latest.report.ai_diagnostics,null);
  }
  const data=await chairmanOverview(envWithRows([diagnosticRow({outcome:"not_attempted",
    finish_reason:"PRIVATE",final_text_present:"false",reasoning_present:1,http_status:"403"})]));
  assert.deepEqual(data.research.latest.report.ai_diagnostics,{
    outcome:"not_attempted",finish_reason:null,final_text_present:null,reasoning_present:null,http_status:null
  });
});

// Execute the actual shipped client script against the authenticated API projection.
// This checks rendering rather than matching UI source strings.
async function dashboardFor(rows, productionData) {
  class Element {
    constructor(){this.textContent="";this.value="";this.dataset={};this.children=[];this.events={};
      this.classList={add(){},remove(){},toggle(){}};}
    addEventListener(name,fn){this.events[name]=fn;}
    appendChild(child){this.children.push(child);return child;}
    replaceChildren(){this.children=[];}
    insertBefore(child){this.children.unshift(child);}
    set innerHTML(_){throw Error("unsafe_html_rendering");}
  }
  const elements=new Map([...DASHBOARD_HTML.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new Element()]));
  const document={getElementById:id=>{assert.ok(elements.has(id),"Missing DOM element "+id);return elements.get(id)},
    createElement:()=>new Element(),querySelectorAll:()=>[]};
  const script=DASHBOARD_HTML.match(/<script nonce="__NONCE__">([\s\S]*?)<\/script>/)[1];
  const env=envWithRows(rows);
  new Script(script).runInNewContext({document,window:{setTimeout(){}},fetch:async(path,options)=>{
    assert.equal(options.headers.Authorization,"Bearer "+GOOD);
    if(path==="/api/production"&&productionData)return new Response(JSON.stringify(productionData));
    return worker.fetch(new Request("https://kitwise.test"+path,options),env);
  }});
  elements.get("access-key").value=GOOD;
  await elements.get("login-form").events.submit({preventDefault(){}});
  assert.equal(elements.get("login-error").textContent,"");
  assert.equal(elements.get("access-key").value,"");
  return elements;
}

test("dashboard displays actual AI failure diagnostics after authenticated loading",async()=>{
  const elements=await dashboardFor([diagnosticRow({outcome:"ai_output_truncated",
    finish_reason:"length",final_text_present:false,reasoning_present:true,http_status:null})]);
  assert.match(elements.get("ai-status").textContent,/output limit/);
  assert.match(elements.get("ai-details").textContent,/final text present: no; reasoning present: yes/);
  assert.match(elements.get("ai-details").textContent,/Finish reason: length/);
});

test("dashboard labels direct API samples separately from scheduled production",async()=>{
  const elements=await dashboardFor([row],{can_generate:false,blockers:[],jobs:[{
    id:"sample",status:"needs_resolution",width:1024,height:1024,
    metadata:{title:"Peach frame",description:"A test frame.",keywords:["frame"]},
    qa:{origin:"direct_api_smoke_test_not_scheduled_pipeline"}
  }]});
  assert.match(elements.get("production-jobs").children[0].children[0].textContent,/^Direct API sample: Peach frame/);
});

test("dashboard distinguishes successful, skipped, and historical unknown analysis",async()=>{
  for(const [diagnostics,pattern] of [
    [{outcome:"ok",finish_reason:"stop",final_text_present:true},/Buyer demand remains unverified/],
    [{outcome:"not_attempted"},/source evidence was insufficient/],
    [undefined,/No AI diagnostics recorded/]
  ]){
    const elements=await dashboardFor([diagnosticRow(diagnostics)]);
    assert.match(elements.get("ai-status").textContent,pattern);
  }
});

test("manual trigger guidance describes a queued bounded request, not a guaranteed run",async()=>{
  const promises=[];
  const response=await worker.fetch(req("/api/research/run",GOOD,"POST"),envWithRows([row]),{
    waitUntil(p){promises.push(p)}
  });
  assert.equal(response.status,202);
  const data=await response.json();
  assert.match(data.note,/subject to the shared UTC-day claim/);
  assert.match(data.note,/one retry after failure/);
  await Promise.all(promises);
});

test("completed daily research is explained separately from account-wide AI quotas",async()=>{
  const today=new Date().toISOString().slice(0,10);
  const current={...row,day:today,status:"completed"};
  const data=await chairmanOverview(envWithRows([current]));
  assert.equal(data.research.manual_run_available,false);
  assert.equal(data.research.manual_run_reason,"research_completed_today");
  assert.match(data.research.quota_note,/separate/);
  const elements=await dashboardFor([current]);
  assert.equal(elements.get("trigger").textContent,"Today's research completed successfully");
  assert.match(elements.get("trigger-message").textContent,/not your Cloudflare AI credit balance/);
});
