/**
 * Static dashboard shell. All business data is fetched only after authentication.
 * No external scripts, telemetry, cookies, localStorage, or secret persistence.
 */
export const DASHBOARD_HTML = String.raw`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<title>Kitwise — Chairman Office</title>
<style nonce="__NONCE__">
:root{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#e8ecf4;background:#080f1d;font-synthesis:none}
*{box-sizing:border-box}body{margin:0;min-width:320px}button,input{font:inherit}
button{cursor:pointer}button:disabled{opacity:.45;cursor:not-allowed}
button:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid #7d9eff;outline-offset:3px}
a{color:#9dbeff;text-decoration:none}a:hover{text-decoration:underline}
.shell{display:grid;grid-template-columns:235px minmax(0,1fr);min-height:100vh}
.sidebar{background:#0c1626;border-right:1px solid #26364a;padding:26px 18px;display:flex;flex-direction:column;gap:35px}
.brand{display:flex;align-items:center;gap:10px;padding:0 10px}.brand-mark{width:38px;height:38px;border-radius:12px;background:#537cf2;display:grid;place-items:center;color:white;font-weight:900;font-size:23px}
.brand h1{font-size:17px;letter-spacing:.12em;margin:0}.brand small{font-size:10px;color:#91a1bc;letter-spacing:.14em}
.side-label{font-size:10px;text-transform:uppercase;letter-spacing:.17em;color:#7587a3;padding:0 11px;margin:0 0 10px}
.nav{display:flex;flex-direction:column;gap:5px}.nav button{background:transparent;color:#96a9c4;border:0;border-radius:9px;text-align:left;padding:12px;font-size:13px}
.nav button.active{background:#1b2b43;color:#eaf2ff}.nav button:hover{background:#15253c}
.sidebar-bottom{margin-top:auto;padding:14px;border:1px solid #2b3c55;border-radius:12px;color:#9aabc5;font-size:12px}
.sidebar-bottom strong{display:block;color:#dce7fa;margin-bottom:8px}
.workspace{max-width:1400px;width:100%;padding:34px 38px 70px;margin:0 auto}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:34px}
.eyebrow{font-size:11px;letter-spacing:.15em;text-transform:uppercase;color:#94aacc;font-weight:700}
h2{font-size:32px;letter-spacing:-.04em;margin:8px 0 6px;line-height:1.15;font-weight:680}
p{margin:0;color:#9fadc2;line-height:1.65}.header-right{display:flex;align-items:center;gap:10px}
.status-pill{display:inline-flex;gap:7px;align-items:center;background:#17283d;color:#a8c9ea;border-radius:50px;padding:9px 13px;font-size:12px}
.dot{width:7px;height:7px;border-radius:50%;background:#76d7aa}
.secondary-btn,.primary-btn{border:1px solid #314965;border-radius:9px;padding:10px 15px;color:#e6eefb;background:#1b304d;font-size:13px}
.primary-btn{background:#5b80f5;border-color:#5b80f5;color:white;font-weight:650}
.secondary-btn:hover{background:#253d5c}.primary-btn:hover{background:#7092fa}
.card{background:#101d2f;border:1px solid #243750;border-radius:15px;padding:24px}
.gate{max-width:550px;margin:8vh auto 0;text-align:left}
.gate h3{font-size:23px;line-height:1.3;margin:0 0 10px}
.gate form{margin-top:22px;display:flex;gap:8px;align-items:stretch}
.gate input{min-width:0;flex:1;padding:12px 13px;border:1px solid #3a5274;background:#0b1525;color:#fff;border-radius:9px}
.gate .help{font-size:12px;margin-top:14px}
.notice{background:#172638;border-left:3px solid #789bfa;padding:14px 16px;border-radius:7px;font-size:13px;color:#b8c8e3;margin:22px 0}
.error{color:#ffadb0;font-size:13px;margin-top:12px;min-height:19px}
.hidden{display:none!important}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:24px 0}
.metric{background:#101d2f;border:1px solid #243750;border-radius:13px;padding:19px 20px}
.metric small{font-size:11px;color:#98a9c4;text-transform:uppercase;letter-spacing:.08em}.metric strong{font-size:31px;display:block;margin:12px 0 6px;letter-spacing:-.04em}
.metric span{font-size:11px;color:#8091ad}
.section-title{font-size:18px;margin:30px 0 15px;display:flex;justify-content:space-between;gap:12px;align-items:center}
.two-col{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:16px}
.panel-gap{margin-top:22px}.source-status{margin-top:14px}.panel-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
.panel-top h4{margin:0;font-size:15px}.dim{font-size:12px;color:#8597b1}
.big-status{font-size:23px;color:#edf4ff;margin:8px 0}
.badge{padding:5px 9px;background:#1f3854;border-radius:50px;font-size:11px;color:#bad7f8}
.badge[data-state="completed"]{background:#153d34;color:#8ae8bf}
.badge[data-state="needs_attention"]{background:#493126;color:#f9b583}
.prose{white-space:pre-wrap;word-break:break-word;line-height:1.7;color:#ccd9ea;font-size:13px}
.no-data{font-size:13px;color:#aab9d1;padding:14px 0}
.tbl-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;text-align:left;font-size:13px}
th{color:#8298b9;font-size:11px;text-transform:uppercase;letter-spacing:.05em;font-weight:650}
td,th{padding:13px 10px;border-bottom:1px solid #263750;vertical-align:top}
td{color:#c9d6e8}td small{color:#889bb5;display:block}
.footer{margin-top:26px;color:#6e829d;font-size:11px}
.sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.list-line{display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid #253852;padding:12px 0;font-size:13px}
.list-line:last-child{border-bottom:0}
@media(max-width:1050px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.two-col{grid-template-columns:1fr}}
@media(max-width:700px){.shell{display:block}.sidebar{padding:13px 16px;gap:14px;border-bottom:1px solid #26364a}.nav{flex-direction:row;overflow-x:auto}.nav button{white-space:nowrap}.sidebar-bottom,.side-label{display:none}.workspace{padding:21px 17px 50px}.top{align-items:flex-start;flex-direction:column}h2{font-size:26px}.gate form{flex-direction:column}.grid{gap:9px}.metric{padding:14px}.metric strong{font-size:25px}.card{padding:17px}}
</style></head>
<body>
<div class="shell">
<aside class="sidebar" aria-label="Kitwise navigation">
  <div class="brand"><div class="brand-mark">K</div><div><h1>KITWISE</h1><small>COMPANY OS</small></div></div>
  <div><p class="side-label">Chairman Office</p><nav class="nav" aria-label="Dashboard sections">
    <button type="button" class="active" data-view="overview">Overview</button>
    <button type="button" data-view="research">Microstock Intelligence</button>
    <button type="button" data-view="departments">Departments</button>
  </nav></div>
  <div class="sidebar-bottom"><strong>Governance mode</strong>Research only. No automated spending, publishing or company-scale decisions.</div>
</aside>
<main class="workspace">
  <header class="top">
    <div><div class="eyebrow">KITWISE / CHAIRMAN OFFICE</div><h2>Company Command Center</h2><p>Research commercial stock-asset opportunities across public web, design, campaign, trend and marketplace evidence.</p></div>
    <div class="header-right"><span class="status-pill"><span class="dot"></span>Cloud pilot</span><button id="lock" class="secondary-btn hidden" type="button">Lock</button></div>
  </header>
  <section id="login" class="gate card" aria-labelledby="login-title">
    <div class="eyebrow">PRIVATE ACCESS</div>
    <h3 id="login-title">Unlock your Chairman Office</h3>
    <p>Enter the 64-character access key you set in GitHub. The key stays in this browser tab's memory and is not saved to local storage.</p>
    <form id="login-form"><label class="sr-only" for="access-key">Chairman access key</label><input id="access-key" type="password" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="64-character access key" required minlength="64" maxlength="64"><button class="primary-btn" type="submit">Unlock</button></form>
    <div id="login-error" class="error" role="alert"></div>
    <p class="help">The public health check remains available at /health. Research reports are private.</p>
  </section>
  <section id="app" class="hidden" aria-live="polite">
    <div id="view-overview" class="view">
      <div class="grid">
        <div class="metric"><small>Research runs (recent)</small><strong id="runs-count">—</strong><span>Latest 10 recorded runs</span></div>
        <div class="metric"><small>Relevant public sources retained</small><strong id="signal-count">—</strong><span>Cross-web evidence; not sales data</span></div>
        <div class="metric"><small>Verified net profit</small><strong>—</strong><span>Finance integration pending</span></div>
        <div class="metric"><small>Products selling</small><strong>—</strong><span>Marketplace data not connected</span></div>
        <div class="metric"><small>Structured opportunities</small><strong id="opportunity-count">—</strong><span>May still require research</span></div>
        <div class="metric"><small>Eligible production recommendations</small><strong id="production-recommendation-count">—</strong><span>Requires complete evidence and gates</span></div>
      </div>
      <div class="notice"><strong>Research limitations.</strong> Public-web reports, campaign guidance and trend signals can support production experiments, but cannot alone prove marketplace downloads, competitor supply, or profitability. Direct Shutterstock data remains inaccessible.</div>
      <div class="two-col">
        <article class="card"><div class="panel-top"><h4>Latest research cycle</h4><span id="latest-state" class="badge">Awaiting data</span></div><div id="latest-day" class="big-status">No run recorded</div><p id="latest-explain">The first scheduled run may not have occurred yet.</p><div class="panel-top panel-gap"><span class="dim" id="last-updated">Not yet available</span></div><button id="trigger" class="primary-btn" type="button">Run research now</button><div id="source-status" class="dim source-status"></div><div id="trigger-message" class="error" role="status"></div></article>
        <article class="card"><div class="panel-top"><h4>Deep Web Research Brief</h4><span class="badge">Evidence-linked hypotheses</span></div><p id="ai-status" role="status">No AI diagnostics recorded for this run.</p><details><summary>Analysis diagnostics</summary><p id="ai-details" class="dim">No diagnostic metadata available.</p></details><div id="ai-summary" class="prose">No AI research interpretation is recorded yet.</div></article>
      </div>
      <h3 class="section-title">Daily asset production pilot</h3>
      <div class="card"><p id="production-status" role="status">Checking production readiness…</p><p id="production-budget" class="dim"></p><p id="production-stages" class="dim">Generation → visual screening and metadata → resolution and rights review → transfer handoff. Marketplace submission remains separate.</p><button id="production-trigger" class="primary-btn" type="button" disabled>Run one production test</button><div id="production-message" role="status" class="error"></div><div id="production-jobs"></div></div>
    </div>
    <section aria-label="Commercial opportunity shortlist">
      <h3 class="section-title">Research Relevance & Data Quality <span class="dim">Measured source coverage, not a sales forecast</span></h3>
      <div class="card">
        <div class="list-line"><strong>Relevant public-web sources retained</strong><span id="quality-accepted">—</span></div>
        <div class="list-line"><strong>Irrelevant or outdated results rejected</strong><span id="quality-rejected">—</span></div>
        <div class="list-line"><strong>Evidence quality gate</strong><span id="quality-gate">Awaiting first run</span></div>
        <div class="list-line"><strong>Numerical demand / competitive sales data</strong><span>Not connected</span></div>
        <p class="dim source-status" id="quality-details">Results will be screened for commercial relevance before reaching the AI.</p>
      </div>
      <h3 class="section-title">Curated Public-Web Evidence <span class="dim">Research departments and source tiers, never raw search rankings</span></h3>
      <div class="card tbl-wrap"><table><thead><tr><th>Publisher</th><th>Evidence type</th><th>Contributor guidance</th><th>Source</th></tr></thead>
        <tbody id="editorial-briefs-table"><tr><td colspan="4">No relevant publisher articles retrieved yet.</td></tr></tbody>
      </table></div>
      <h3 class="section-title">Upcoming Buying Seasons <span class="dim">Plan and upload well before each event</span></h3>
      <div class="card tbl-wrap"><table><thead><tr><th>Season</th><th>Event date</th><th>Suggested upload by</th><th>Production window</th></tr></thead>
        <tbody id="season-table"><tr><td colspan="4">No seasonal plan recorded yet.</td></tr></tbody>
      </table></div>
    </section>
    <div id="view-research" class="view hidden">
      <h3 class="section-title">Grounded research findings <span class="dim">Observed claim, implication and exact evidence IDs</span></h3>
      <div class="card tbl-wrap"><table><thead><tr><th>Finding</th><th>Observed evidence</th><th>Stock implication</th><th>Citations</th></tr></thead><tbody id="findings-table"><tr><td colspan="4">No structured findings recorded.</td></tr></tbody></table></div>
      <h3 class="section-title">Upcoming occasions and designer needs</h3>
      <div class="card tbl-wrap"><table><thead><tr><th>Occasion</th><th>Date / region</th><th>Designer need</th><th>Publishing window / citations</th></tr></thead><tbody id="occasions-table"><tr><td colspan="4">No source-linked occasions recorded.</td></tr></tbody></table></div>
      <h3 class="section-title">Ranked market opportunities <span class="dim">Unsupported factors remain unscored</span></h3>
      <div class="card tbl-wrap"><table><thead><tr><th>Opportunity / why now</th><th>Target buyer / use</th><th>What to create</th><th>Evidence-linked claims</th><th>Score</th><th>Decision</th><th>Missing evidence</th></tr></thead><tbody id="opportunities-table"><tr><td colspan="7">No structured opportunities recorded.</td></tr></tbody></table></div>
      <h3 class="section-title">Research intelligence departments</h3>
      <div class="card tbl-wrap"><table><thead><tr><th>Department</th><th>State</th><th>Evidence records</th><th>Limitations</th></tr></thead><tbody id="research-departments-table"><tr><td colspan="4">No department assessment recorded.</td></tr></tbody></table></div>
      <h3 class="section-title">Source registry</h3>
      <div class="card tbl-wrap"><table><thead><tr><th>Source</th><th>Access</th><th>Status</th><th>Reliability / limits</th></tr></thead><tbody id="source-registry-table"><tr><td colspan="4">No source registry recorded.</td></tr></tbody></table></div>
      <h3 class="section-title">Research history</h3>
      <div class="card tbl-wrap"><table><thead><tr><th>UTC day</th><th>Outcome</th><th>Signals</th><th>Reason</th></tr></thead><tbody id="runs-table"><tr><td colspan="4">No research runs recorded.</td></tr></tbody></table></div>
      <h3 class="section-title">Research source ledger <span class="dim">Sanitized public-web evidence links</span></h3>
      <div class="card tbl-wrap"><table><thead><tr><th>Research topic</th><th>Indexed page</th><th>Retrieved (UTC)</th></tr></thead><tbody id="sources-table"><tr><td colspan="3">No public marketplace pages indexed.</td></tr></tbody></table></div>
    </div>
    <div id="view-departments" class="view hidden">
      <h3 class="section-title">AI company departments</h3>
      <div class="card" id="departments-list"></div>
      <div class="notice">These are the planned company roles. Only the basic research and reporting pilot is implemented; a department label does not mean an independent AI employee is active.</div>
    </div>
    <p class="footer">Kitwise Company OS • Pilot stage • No payments, marketplace publishing or unreviewed strategic decisions</p>
  </section>
</main>
</div>
<script nonce="__NONCE__">
(function(){
"use strict";
var key = "";
var data = null;
var loading = false;
var production = null;
var assetUrls = [];
var $ = function(id){return document.getElementById(id)};
function setText(id, value){$(id).textContent = String(value == null ? "—" : value)}
function badge(id, state){$(id).textContent = state.replace(/_/g," ");$(id).dataset.state = state}
function cell(row, value){var c=document.createElement("td");c.textContent=String(value==null?"—":value);row.appendChild(c);return c}
function analysisStatus(d){
  var messages={
    ok:"AI analysis returned a final answer. Buyer demand remains unverified.",
    not_attempted:"AI analysis was skipped because source evidence was insufficient or unavailable.",
    ai_output_truncated:"AI analysis reached its output limit. No incomplete answer was accepted.",
    ai_empty_response:"AI analysis returned no usable final answer.",
    research_synthesis_invalid:"AI analysis did not satisfy the structured evidence contract. No opportunity was accepted.",
    ai_auth_error:"The AI provider denied access. Check the existing AI binding and account permissions.",
    ai_quota_or_rate_limit:"The AI provider reported a quota or rate limit. Check usage before retrying.",
    ai_provider_unavailable:"The AI provider reported a service failure.",
    ai_unavailable:"AI analysis failed; the provider did not supply a recognized failure status."
  };
  return d&&messages[d.outcome]||"No AI diagnostics recorded for this run.";
}
function render(){
  if(!data)return;
  var r=data.research||{}, latest=r.latest, runs=Array.isArray(r.runs)?r.runs:[], sources=Array.isArray(r.sources)?r.sources:[];
  setText("runs-count",runs.length);setText("signal-count",latest?latest.evidence_count:"—");
  badge("latest-state",latest?latest.status:"awaiting_first_run");
  setText("latest-day",latest?latest.day:"No run recorded");
  setText("latest-explain",latest?(latest.status==="completed"?"Broad public-web research complete. Findings are cited signals, not proven microstock sales.":latest.status==="running"?"Research is processing. Refresh to check results.":"This cycle needs attention: "+(latest.error_code||"unknown reason")):"No deep web research run yet. You can initiate one with the button below.");
  setText("last-updated",latest&&latest.completed_at?"Completed: "+new Date(latest.completed_at).toLocaleString():"No completed run");
  setText("ai-summary",latest&&latest.report&&latest.report.ai_interpretation_unverified?latest.report.ai_interpretation_unverified:"No successful AI interpretation recorded yet.");
  var aiDiag=latest&&latest.report&&latest.report.ai_diagnostics;
  setText("ai-status",analysisStatus(aiDiag));
  setText("ai-details",aiDiag?"Finish reason: "+(aiDiag.finish_reason||"not recorded")+
    "; final text present: "+(aiDiag.final_text_present==null?"unknown":aiDiag.final_text_present?"yes":"no")+
    "; reasoning present: "+(aiDiag.reasoning_present==null?"unknown":aiDiag.reasoning_present?"yes":"no")+
    "; HTTP status: "+(aiDiag.http_status||"not recorded"):"No diagnostic metadata available.");
  var diag=latest&&latest.report&&latest.report.source_diagnostics;
  setText("source-status",diag?"Broad web research: "+diag.indexed_search+"; direct Shutterstock still unavailable":"Source checks not yet available.");

  $("trigger").disabled=!r.manual_run_available;
  $("trigger").textContent=r.manual_run_available?"Run research / retry failed cycle":
    r.manual_run_reason==="research_completed_today"?"Today's research completed successfully":
    r.manual_run_reason==="research_already_running"?"Research is already running":"Research retry limit reached";
  if(!r.manual_run_available&&r.manual_run_reason!=="research_already_running")
    setText("trigger-message","Next research day starts "+new Date(r.next_reset_utc).toLocaleString()+". This is the research schedule limit, not your Cloudflare AI credit balance. Production has separate limits.");
  else setText("trigger-message","");
  var report=latest&&latest.report?latest.report:null;
  var opportunities=report&&Array.isArray(report.opportunities)?report.opportunities:[];
  setText("opportunity-count",opportunities.length);
  setText("production-recommendation-count",report?report.production_recommendation_count:0);
  setText("quality-accepted",report?report.indexed_source_count:"—");
  setText("quality-rejected",report?report.search_rejected_count:"—");
  setText("quality-gate",report?String(report.research_quality_gate||"unavailable").replace(/_/g," "):"Awaiting first run");
  var rejection=report&&report.search_rejection_reasons?report.search_rejection_reasons:{};
  var rejections=Object.entries(rejection).filter(function(item){return Number(item[1])>0})
    .map(function(item){return item[0].replace(/_/g," ")+": "+item[1]});
  var coverage=report&&report.research_coverage;
  var coverageText=coverage?"Coverage: "+coverage.distinct_hosts+" hosts, "+coverage.departments+" departments, "+coverage.evidence_types+" evidence types. ":"";
  setText("quality-details",coverageText+(rejections.length?"Filter decisions — "+rejections.join("; "):
    "No rejected search results recorded. This is not evidence of customer sales."));
  var editorial=$("editorial-briefs-table");editorial.replaceChildren();
  if(!sources.length){var er=document.createElement("tr");var ec=cell(er,"No current relevant stock contributor / demand guidance collected.");ec.colSpan=4;editorial.appendChild(er)}
  sources.forEach(function(item){
    var row=document.createElement("tr");cell(row,item.source);
    cell(row,String(item.category||"Editorial").replace(/_/g," "));
    var titleCell=document.createElement("td");titleCell.textContent=item.title;row.appendChild(titleCell);
    var c=document.createElement("td");
    if(item.url && /^https:\/\/[a-z0-9.-]+\//i.test(item.url)){
      var a=document.createElement("a");a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="View original";c.appendChild(a);
    }else{c.textContent="Unavailable"}
    row.appendChild(c);editorial.appendChild(row);
  });
  var opportunityTable=$("opportunities-table");opportunityTable.replaceChildren();
  if(!opportunities.length){var or=document.createElement("tr");var oc=cell(or,"No evidence-linked opportunity briefs were accepted. Research must close the documented gaps before production.");oc.colSpan=7;opportunityTable.appendChild(or)}
  opportunities.forEach(function(item){var row=document.createElement("tr");
    cell(row,item.title+(item.why_now?" — "+item.why_now:""));cell(row,item.target_buyer+" — "+item.commercial_use_case);
    cell(row,(item.deliverables||[]).join("; ")+(item.differentiation?". Differentiate with: "+item.differentiation:""));
    cell(row,(item.evidence_claims||[]).map(function(claim){return claim.claim+" ["+(claim.evidence_ids||[]).join(", ")+"]"}).join("; ")||"None recorded");
    cell(row,item.score_100==null?"Research required":item.score_100+" / 100");
    cell(row,String(item.decision||"research_required").replace(/_/g," "));
    cell(row,(item.missing_evidence_factors||[]).join(", ").replace(/_/g," ")||"None recorded");
    opportunityTable.appendChild(row)});
  var findingsTable=$("findings-table");findingsTable.replaceChildren();
  var findings=report&&Array.isArray(report.research_findings)?report.research_findings:[];
  if(!findings.length){var fr=document.createElement("tr");var fc=cell(fr,"No structured findings recorded.");fc.colSpan=4;findingsTable.appendChild(fr)}
  findings.forEach(function(item){var row=document.createElement("tr");cell(row,item.title+" ("+item.confidence+")");
    cell(row,item.finding);cell(row,item.implication_for_stock);cell(row,(item.evidence_ids||[]).join(", "));findingsTable.appendChild(row)});
  var occasionsTable=$("occasions-table");occasionsTable.replaceChildren();
  var occasions=report&&Array.isArray(report.upcoming_occasions)?report.upcoming_occasions:[];
  if(!occasions.length){var rr0=document.createElement("tr");var rc0=cell(rr0,"No source-linked occasions recorded.");rc0.colSpan=4;occasionsTable.appendChild(rr0)}
  occasions.forEach(function(item){var row=document.createElement("tr");cell(row,item.name);cell(row,(item.date||"Date unknown")+" ("+item.date_status+") — "+(item.region||"Region not specified"));
    cell(row,item.designer_need);cell(row,(item.publishing_window||"Window not established")+" ["+(item.evidence_ids||[]).join(", ")+"]");occasionsTable.appendChild(row)});
  var departmentTable=$("research-departments-table");departmentTable.replaceChildren();
  var researchDepartments=report&&Array.isArray(report.research_departments)?report.research_departments:[];
  if(!researchDepartments.length){var dr=document.createElement("tr");var dc=cell(dr,"No department assessment recorded.");dc.colSpan=4;departmentTable.appendChild(dr)}
  researchDepartments.forEach(function(item){var row=document.createElement("tr");cell(row,String(item.id).replace(/_/g," "));
    cell(row,String(item.state).replace(/_/g," "));cell(row,(item.evidence_ids||[]).length);
    cell(row,(item.limitations||[]).join("; ").replace(/_/g," "));departmentTable.appendChild(row)});
  var registryTable=$("source-registry-table");registryTable.replaceChildren();
  var registry=report&&Array.isArray(report.source_registry)?report.source_registry:[];
  if(!registry.length){var sr=document.createElement("tr");var sc=cell(sr,"No source registry recorded.");sc.colSpan=4;registryTable.appendChild(sr)}
  registry.forEach(function(item){var row=document.createElement("tr");cell(row,item.name);cell(row,String(item.access_method).replace(/_/g," "));
    cell(row,String(item.status).replace(/_/g," "));cell(row,String(item.reliability).replace(/_/g," ")+"; "+(item.limitations||[]).join("; ").replace(/_/g," "));registryTable.appendChild(row)});
  var seasonTable=$("season-table");seasonTable.replaceChildren();
  var seasons=latest&&latest.report&&Array.isArray(latest.report.season_calendar)?latest.report.season_calendar:[];
  if(!seasons.length){var emptyE=document.createElement("tr");var e=cell(emptyE,"No upcoming seasons recorded.");e.colSpan=4;seasonTable.appendChild(emptyE)}
  seasons.forEach(function(item){var line=document.createElement("tr");
    cell(line,item.name);cell(line,item.date);cell(line,item.suggested_upload_by);
    cell(line,String(item.production_status).replace(/_/g," "));seasonTable.appendChild(line);
  });
  var history=$("runs-table");history.replaceChildren();
  if(!runs.length){var row=document.createElement("tr");cell(row,"No research runs recorded.");history.appendChild(row)}
  runs.forEach(function(item){var row=document.createElement("tr");cell(row,item.day);cell(row,item.status);cell(row,item.evidence_count);cell(row,item.error_code||"—");history.appendChild(row)});
  var list=$("sources-table");list.replaceChildren();
  if(!sources.length){var rr=document.createElement("tr");cell(rr,"No indexed sources recorded.");list.appendChild(rr)}
  sources.forEach(function(item){
    var row=document.createElement("tr");cell(row,item.topic);
    var c=document.createElement("td");if(typeof item.url==="string" && /^https:\/\/[a-z0-9.-]+\//i.test(item.url)){
      var a=document.createElement("a");a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=item.title;c.appendChild(a);
    }else{c.textContent=item.title}row.appendChild(c);cell(row,item.published_at||"—");list.appendChild(row);
  });
  var dept=$("departments-list");dept.replaceChildren();
  (data.departments||[]).forEach(function(item){var row=document.createElement("div");row.className="list-line";
    var title=document.createElement("strong");title.textContent=item.name;
    var state=document.createElement("span");state.className="badge";state.textContent=String(item.status).replace(/_/g," ");state.dataset.state=item.status;
    row.appendChild(title);row.appendChild(state);dept.appendChild(row)});
}
function renderProduction(){
  var p=production||{},reasons={
    production_not_enabled:"Scheduled generation has not been enabled.",
    workers_free_plan_not_confirmed:"Workers Free plan confirmation is needed before unattended AI use.",
    cloud_bindings_missing:"Required cloud services are not connected.",
    durable_asset_storage_not_configured:"Durable private image storage is not connected.",
    storage_free_capacity_not_confirmed:"Free storage capacity has not been confirmed.",
    vision_model_not_verified:"The visual-review model has not been verified on this account.",
    review_backlog_full:"Three previews await resolution or quality review; generation is paused.",
    production_job_already_running_or_uncertain:"A production job is running or needs recovery; no duplicate will start.",
    production_daily_budget_reserved:"Today's local production reservation is used; it renews next UTC day.",
    production_provider_paused:"The AI provider reported a limit; production is paused until the recorded retry time.",
    awaiting_daily_research:"Production is waiting for today's successful research before generating a new concept.",
    awaiting_validated_research_opportunity:"Research completed, but no opportunity has complete factor evidence and independent eligibility gates.",
    production_schema_or_read_unavailable:"The production ledger is not available yet."
  };
  setText("production-status",p.can_generate?"Ready for a bounded image-generation test. No file is automatically submitted to a marketplace.":
    (p.blockers||[]).map(function(code){return reasons[code]||"Production setup needs attention."}).join(" ")||"Production status unavailable.");
  setText("production-budget","Local production reservations: "+(p.budget?p.budget.reserved_neurons:"unknown")+
    " / "+(p.daily_reserved_neuron_limit||8000)+" neurons. This is not measured account-wide usage. Workers AI's shared free allowance is 10,000/day. Reset: "+
    (p.next_reset?new Date(p.next_reset).toLocaleString():"unknown")+"."+
    (p.budget&&p.budget.paused_until?" Provider pause until "+new Date(p.budget.paused_until).toLocaleString()+".":""));
  $("production-trigger").disabled=!p.can_generate;
  setText("production-stages","Image generation and image-based metadata: pilot code. Cloudflare Images ESRGAN upscaling: optional adapter, not yet verified on this account. Marketplace transfer: existing uploader not yet connected to generated files. Final submission: contributor portal required. AI-generated files are blocked from Shutterstock.");
  var list=$("production-jobs");list.replaceChildren();
  assetUrls.forEach(function(url){URL.revokeObjectURL(url)});assetUrls=[];
  (p.jobs||[]).forEach(function(job){
    var line=document.createElement("div");line.className="list-line";
    var label=document.createElement("span");label.textContent=(job.qa&&job.qa.origin==="direct_api_smoke_test_not_scheduled_pipeline"?"Direct API sample: ":"")+(job.metadata&&job.metadata.title||job.id)+" — "+String(job.status).replace(/_/g," ")+"; original "+(job.width||"?")+" × "+(job.height||"?")+(job.final_width?"; final "+job.final_width+" × "+job.final_height:"");
    line.appendChild(label);
    if(job.error_code){var failure=document.createElement("p");failure.textContent="Failure during "+String(job.error_stage||"unknown stage")+": "+String(job.error_code).replace(/_/g," ");line.appendChild(failure)}
    if(job.qa){var checks=document.createElement("p");checks.textContent=(job.qa.resolution_ok===true?"Resolution minimum met; quality and rights still need review.":job.qa.resolution_ok===false?"Resolution minimum not met.":"Resolution check incomplete.")+" Automated visual screen: "+(job.qa.visual_pass===true?"provisional pass":job.qa.visual_pass===false?"failed":"unknown")+". Not transferred or submitted."+(job.qa.issues&&job.qa.issues.length?" Issues: "+job.qa.issues.join("; "):"");line.appendChild(checks)}
    if(job.metadata){
      var metadata=document.createElement("p");metadata.textContent=job.metadata.description+" Keywords: "+(job.metadata.keywords||[]).join(", ");line.appendChild(metadata);
      var sidecar=document.createElement("button");sidecar.type="button";sidecar.className="secondary-btn";sidecar.textContent="Download draft metadata";
      sidecar.addEventListener("click",async function(){
        if(!key)return;sidecar.disabled=true;
        try{
          var response=await fetch("/api/production/assets/"+encodeURIComponent(job.id)+"/metadata",{headers:{"Authorization":"Bearer "+key},cache:"no-store"});
          if(!response.ok)throw Error("unavailable");
          var content=await response.json(),url=URL.createObjectURL(new Blob([JSON.stringify(content,null,2)],{type:"application/json"}));assetUrls.push(url);
          var link=document.createElement("a");link.href=url;link.download=job.id+".jpg.json";link.textContent="Save draft metadata";line.appendChild(link);link.click();
        }catch(_){sidecar.textContent="Metadata unavailable; refresh and retry."}
        finally{sidecar.disabled=false}
      });line.appendChild(sidecar);
    }
    if(job.bytes){
      var view=document.createElement("button");view.type="button";view.className="secondary-btn";view.textContent="Download private preview";
      view.addEventListener("click",async function(){
        if(!key)return;view.disabled=true;
        try{
          var response=await fetch("/api/production/assets/"+encodeURIComponent(job.id)+"/image",{headers:{"Authorization":"Bearer "+key},cache:"no-store"});
          if(!response.ok)throw Error("unavailable");
          var blob=await response.blob();if(blob.type!=="image/jpeg")throw Error("invalid_image");
          var url=URL.createObjectURL(blob);assetUrls.push(url);
          var link=document.createElement("a");link.href=url;link.download=job.id+".jpg";link.textContent="Save image preview";line.appendChild(link);link.click();
        }catch(_){view.textContent="Image unavailable; refresh and retry. KV propagation can take a minute."}
        finally{view.disabled=false}
      });line.appendChild(view);
    }
    list.appendChild(line);
  });
}
async function loadProduction(){
  try{
    var response=await fetch("/api/production",{headers:{"Authorization":"Bearer "+key},cache:"no-store"});
    if(!response.ok)throw Error("unavailable");
    production=await response.json();renderProduction();
  }catch(_){production=null;setText("production-status","Could not load production status. Research results remain available.");$("production-trigger").disabled=true}
}
async function loadOverview(){
  var response=await fetch("/api/overview",{headers:{"Authorization":"Bearer "+key},cache:"no-store"});
  var body=await response.json();
  if(!response.ok){var err=new Error(body.error||"request_failed");err.status=response.status;throw err}
  data=body;render();await loadProduction();
}
function lock(message){key="";data=null;production=null;assetUrls.forEach(function(url){URL.revokeObjectURL(url)});assetUrls=[];$("production-jobs").replaceChildren();$("app").classList.add("hidden");$("login").classList.remove("hidden");$("lock").classList.add("hidden");$("access-key").value="";setText("login-error",message||"");}
$("login-form").addEventListener("submit",async function(event){
  event.preventDefault();if(loading)return;loading=true;key=$("access-key").value.trim();setText("login-error","Connecting...");
  try{await loadOverview();$("login").classList.add("hidden");$("app").classList.remove("hidden");$("lock").classList.remove("hidden");$("access-key").value="";setText("login-error","")}
  catch(error){lock(error.status===503?"Chairman access is not yet configured on the cloud service.":error.status===401?"Incorrect access key.":"Couldn't load company data. Try again.")}
  finally{loading=false}
});
$("lock").addEventListener("click",function(){lock("Office locked. Access key cleared from this tab.")});
document.querySelectorAll("[data-view]").forEach(function(btn){btn.addEventListener("click",function(){
  document.querySelectorAll("[data-view]").forEach(function(other){other.classList.toggle("active",other===btn)});
  document.querySelectorAll(".view").forEach(function(section){section.classList.toggle("hidden",section.id!=="view-"+btn.dataset.view)});
})});
$("trigger").addEventListener("click",async function(){
  if(!key||loading||!data||!data.research.manual_run_available)return;
  loading=true;$("trigger").disabled=true;setText("trigger-message","Starting one bounded research cycle...");
  try{
    var response=await fetch("/api/research/run",{method:"POST",headers:{"Authorization":"Bearer "+key},cache:"no-store"});
    var body=await response.json();
    if(!response.ok)throw new Error(body.error||"trigger_failed");
    setText("trigger-message","Request accepted. The cycle will complete in the cloud; press Refresh below to see its result.");
    window.setTimeout(async function(){try{await loadOverview()}catch(_){}},10000);
  }catch(error){setText("trigger-message","Could not start research: "+error.message);$("trigger").disabled=false}
  finally{loading=false}
});
$("production-trigger").addEventListener("click",async function(){
  if(!key||loading||!production||!production.can_generate)return;
  loading=true;$("production-trigger").disabled=true;
  setText("production-message","Generating one test and inspecting its actual pixels. Keep this tab open until the result returns.");
  try{
    var response=await fetch("/api/production/run",{method:"POST",headers:{"Authorization":"Bearer "+key},cache:"no-store"});
    if(!response.ok)throw Error("production_blocked");
    var result=await response.json();
    setText("production-message","Production test: "+String(result.status||"unknown").replace(/_/g," ")+". Refresh for its persisted metadata and preview. This is not a marketplace submission.");
  }catch(_){setText("production-message","Production could not start. Refresh to see the current prerequisites and limits.")}
  finally{loading=false}
});
var refresh=document.createElement("button");refresh.type="button";refresh.className="secondary-btn";refresh.textContent="Refresh company data";refresh.addEventListener("click",async function(){
  if(!key)return;refresh.disabled=true;try{await loadOverview()}catch(_){setText("trigger-message","Could not refresh data.")}finally{refresh.disabled=false}
});$("app").insertBefore(refresh,$("app").firstChild);
})();
</script>
</body></html>`;
