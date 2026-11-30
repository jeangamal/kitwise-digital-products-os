/**
 * Authenticated Chairman dashboard routes. No data is returned without a
 * 256-bit user-generated key held only in Worker Secrets.
 */
import {OPPORTUNITY_WEIGHTS} from "./research-intelligence.mjs";
import {publicResearchUrl} from "./indexed-research.mjs";
export const CHAIRMAN_KEY_NAME = "CHAIRMAN_DASHBOARD_KEY";
const HEX_256 = /^[a-f\d]{64}$/i;

export function securityHeaders(extra = {}) {
  return {
    "cache-control": "no-store, private",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "x-frame-options": "DENY",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
    ...extra
  };
}
export function privateJson(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: securityHeaders({ "content-type": "application/json; charset=utf-8" })
  });
}

export async function authorizeChairman(request, env) {
  const expected = env?.CHAIRMAN_DASHBOARD_KEY;
  if (typeof expected !== "string" || !HEX_256.test(expected)) return "not_configured";
  const header = request.headers.get("authorization") || "";
  if (!/^Bearer [a-f\d]{64}$/i.test(header)) return "unauthorized";
  const supplied = header.substring(7);
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
    crypto.subtle.digest("SHA-256", encoder.encode(supplied))
  ]);
  let difference = 0;
  const a = new Uint8Array(left);
  const b = new Uint8Array(right);
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
  return difference === 0 ? "authorized" : "unauthorized";
}

function validatedAiDiagnostics(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const outcomes = ["ok", "not_attempted", "ai_empty_response", "ai_output_truncated",
    "research_synthesis_invalid", "ai_auth_error", "ai_quota_or_rate_limit",
    "ai_provider_unavailable", "ai_unavailable"];
  if (!outcomes.includes(value.outcome)) return null;
  return {
    outcome: value.outcome,
    finish_reason: ["stop", "length", "content_filter", "tool_calls"].includes(value.finish_reason)
      ? value.finish_reason : null,
    final_text_present: typeof value.final_text_present === "boolean" ? value.final_text_present : null,
    reasoning_present: typeof value.reasoning_present === "boolean" ? value.reasoning_present : null,
    http_status: Number.isInteger(value.http_status) && value.http_status >= 400 && value.http_status <= 599
      ? value.http_status : null
  };
}

function publicEvidenceUrl(value){
  return publicResearchUrl(value);
}

function validatedReport(raw) {
  if (typeof raw !== "string" || raw.length > 85000) return null;
  try {
    const parsed = JSON.parse(raw);
    const shortlist = Array.isArray(parsed.shortlist) ? parsed.shortlist.slice(0,12).map(row=>({
      keyword:String(row.keyword||"").slice(0,110),
      matching_results:Number(row.matching_results)||0,
      growth_percent:Number(row.growth_percent)||0,
      demand_label:String(row.demand_label||"unknown").slice(0,15),
      triage_index:Number(row.triage_index)||null,
      decision:String(row.decision||"needs_validation").slice(0,60),
      season:row.season && typeof row.season==="object"?{
        name:String(row.season.name||"").slice(0,80),
        date:String(row.season.date||"").slice(0,16),
        suggested_upload_by:String(row.season.suggested_upload_by||"").slice(0,16),
        production_status:String(row.season.production_status||"").slice(0,60)
      }:null
    })): [];
    const seasons = Array.isArray(parsed.season_calendar) ? parsed.season_calendar.slice(0,20).map(row=>({
      name:String(row.name||"").slice(0,80),
      date:String(row.date||"").slice(0,16),
      days_until:Number(row.days_until),
      suggested_upload_by:String(row.suggested_upload_by||"").slice(0,16),
      production_status:String(row.production_status||"").slice(0,60)
    })): [];
    const evidenceLedger=(Array.isArray(parsed.evidence_ledger)?parsed.evidence_ledger:[]).slice(0,24).map(item=>({
      id:String(item?.id||"").slice(0,12),source:String(item?.source||"").slice(0,80),
      source_url:publicEvidenceUrl(item?.source_url),retrieved_at:String(item?.retrieved_at||"").slice(0,40),
      publication_date:typeof item?.publication_date==="string"?item.publication_date.slice(0,16):null,
      title:String(item?.title||"").slice(0,220),evidence_type:String(item?.evidence_type||"unknown").slice(0,80),
      confidence:["low","medium","high"].includes(item?.confidence)?item.confidence:"unknown",
      limitations:Array.isArray(item?.limitations)?item.limitations.map(String).slice(0,8).map(v=>v.slice(0,160)):[]
    })).filter(item=>/^S\d{1,2}$/.test(item.id));
    const evidenceIds=new Set(evidenceLedger.map(item=>item.id));
    const researchDepartments=Array.isArray(parsed.research_departments)?parsed.research_departments.slice(0,8).map(item=>({
      id:String(item?.id||"").slice(0,60),state:String(item?.state||"unknown").slice(0,60),
      evidence_ids:Array.isArray(item?.evidence_ids)?item.evidence_ids.map(String).filter(id=>evidenceIds.has(id)).slice(0,12):[],
      limitations:Array.isArray(item?.limitations)?item.limitations.map(String).slice(0,8).map(v=>v.slice(0,160)):[]
    })):[];
    const sourceRegistry=Array.isArray(parsed.source_registry)?parsed.source_registry.slice(0,12).map(item=>({
      id:String(item?.id||"").slice(0,80),name:String(item?.name||"").slice(0,140),
      access_method:String(item?.access_method||"unknown").slice(0,80),status:String(item?.status||"unknown").slice(0,80),
      reliability:String(item?.reliability||"unknown").slice(0,100),cost_status:String(item?.cost_status||"unknown").slice(0,100),
      availability:String(item?.availability||"unknown").slice(0,100),
      limitations:Array.isArray(item?.limitations)?item.limitations.map(String).slice(0,8).map(v=>v.slice(0,160)):[]
    })):[];
    const opportunities=Array.isArray(parsed.opportunities)?parsed.opportunities.slice(0,8).map(item=>({
      id:String(item?.id||"").slice(0,40),title:String(item?.title||"").slice(0,140),
      target_marketplace:item?.target_marketplace==="adobe"?"adobe":"unknown",
      target_buyer:String(item?.target_buyer||"").slice(0,180),
      commercial_use_case:String(item?.commercial_use_case||"").slice(0,300),
      market_gap_hypothesis:String(item?.market_gap_hypothesis||"").slice(0,360),
      recommended_asset_type:String(item?.recommended_asset_type||"").slice(0,120),
      creative_concept:String(item?.creative_concept||"").slice(0,500),
      occasion:String(item?.occasion||"").slice(0,100),why_now:String(item?.why_now||"").slice(0,420),
      deliverables:Array.isArray(item?.deliverables)?item.deliverables.map(String).slice(0,14).map(v=>v.slice(0,120)):[],
      differentiation:String(item?.differentiation||"").slice(0,420),
      production_notes:String(item?.production_notes||"").slice(0,420),
      visual_direction:String(item?.visual_direction||"").slice(0,420),
      seasonal_publishing_deadline:typeof item?.seasonal_publishing_deadline==="string"?item.seasonal_publishing_deadline.slice(0,16):null,
      suggested_keywords:Array.isArray(item?.suggested_keywords)?item.suggested_keywords.map(String).slice(0,16).map(v=>v.slice(0,60)):[],
      score_100:typeof item?.score_100==="number"?item.score_100:null,
      decision:String(item?.decision||"research_required").slice(0,40),
      production_eligible:item?.production_eligible===true,
      evidence_claims:Array.isArray(item?.evidence_claims)?item.evidence_claims.slice(0,8).map(claim=>({
        claim:String(claim?.claim||"").slice(0,320),
        evidence_ids:Array.isArray(claim?.evidence_ids)?claim.evidence_ids.map(String).filter(id=>evidenceIds.has(id)).slice(0,6):[],
        claim_type:"ai_interpretation"
      })).filter(claim=>claim.claim&&claim.evidence_ids.length):[],
      missing_evidence_factors:Array.isArray(item?.missing_evidence_factors)?item.missing_evidence_factors.map(String).slice(0,8):[],
      limitations:Array.isArray(item?.limitations)?item.limitations.map(String).slice(0,10).map(v=>v.slice(0,180)):[]
    })).filter(item=>item.id&&item.title):[];
    const researchFindings=(Array.isArray(parsed.research_findings)?parsed.research_findings:[]).slice(0,12).map(item=>({
      title:String(item?.title||"").slice(0,140),finding:String(item?.finding||"").slice(0,520),
      implication_for_stock:String(item?.implication_for_stock||"").slice(0,420),
      evidence_ids:Array.isArray(item?.evidence_ids)?item.evidence_ids.map(String).filter(id=>evidenceIds.has(id)).slice(0,8):[],
      confidence:["low","medium","high"].includes(item?.confidence)?item.confidence:"low"
    })).filter(item=>item.title&&item.finding&&item.evidence_ids.length);
    const upcomingOccasions=(Array.isArray(parsed.upcoming_occasions)?parsed.upcoming_occasions:[]).slice(0,12).map(item=>({
      name:String(item?.name||"").slice(0,100),date:typeof item?.date==="string"?item.date.slice(0,16):null,
      date_status:["verified","tentative","unknown"].includes(item?.date_status)?item.date_status:"unknown",
      region:String(item?.region||"").slice(0,100),designer_need:String(item?.designer_need||"").slice(0,420),
      publishing_window:String(item?.publishing_window||"").slice(0,180),
      evidence_ids:Array.isArray(item?.evidence_ids)?item.evidence_ids.map(String).filter(id=>evidenceIds.has(id)).slice(0,8):[]
    })).filter(item=>item.name&&item.designer_need&&item.evidence_ids.length);
    return {
      generated_at:parsed.generated_at||null,version:parsed.version||"unknown",
      provenance:parsed.provenance||null,
      evidence_quality:parsed.evidence_quality||null,
      model:parsed.agent||null,
      search_terms_screened:Number(parsed.search_terms_screened)||0,
      source_diagnostics:parsed.source_diagnostics && typeof parsed.source_diagnostics==="object"
        ? { indexed_search:String(parsed.source_diagnostics.indexed_search||"unknown").slice(0,80),
            direct_shutterstock:String(parsed.source_diagnostics.direct_shutterstock||"disabled").slice(0,80)} : null,
      research_coverage:parsed.research_coverage&&typeof parsed.research_coverage==="object"?{
        documents:Number(parsed.research_coverage.documents)||0,
        distinct_hosts:Number(parsed.research_coverage.distinct_hosts)||0,
        departments:Number(parsed.research_coverage.departments)||0,
        evidence_types:Number(parsed.research_coverage.evidence_types)||0,
        deep_research_ready:parsed.research_coverage.deep_research_ready===true
      }:null,
      indexed_source_count:Number(parsed.indexed_source_count)||0,
      search_rejected_count:Number(parsed.search_rejected_count)||0,
      research_quality_gate:String(parsed.research_quality_gate||"unknown").slice(0,90),
      search_rejection_reasons:parsed.search_rejection_reasons && typeof parsed.search_rejection_reasons==="object"
        ? Object.fromEntries(Object.entries(parsed.search_rejection_reasons)
            .filter(([key,value])=>/^[a-z_]{4,64}$/.test(key)&&Number.isSafeInteger(value)&&value>=0)
            .slice(0,12)):{},
      source_documents:Array.isArray(parsed.source_documents)?parsed.source_documents.slice(0,24).map(d=>({
        url:publicEvidenceUrl(d.url),title:String(d.title||"").slice(0,220),
        category:String(d.category||"unknown").slice(0,80),
        department:String(d.department||"unknown").slice(0,80),source_tier:String(d.source_tier||"unknown").slice(0,80),
        research_purpose:String(d.research_purpose||"").slice(0,180),
        quality_score:Number(d.quality_score)||0,
        publication_year:typeof d.publication_year==="number"?d.publication_year:null
      })):[],
      source_failures:Array.isArray(parsed.source_failures)?parsed.source_failures.slice(0,8).map(String):[],
      contributor_briefs:Array.isArray(parsed.contributor_briefs)
        ? parsed.contributor_briefs.slice(0,15).map(item=>({
            theme:String(item.theme||"").slice(0,100),
            tag:String(item.tag||"").slice(0,80),
            source_url:"https://www.shutterstock.com/explore/contributor-content-briefs",
            evidence_type:"official_editorial_brief_not_numeric_demand"
          })) : [],
      attempt:Number(parsed.attempt)||1,
      ai_interpretation_unverified:typeof parsed.ai_interpretation_unverified==="string"
        ? parsed.ai_interpretation_unverified.slice(0,9000):null,
      ai_diagnostics:validatedAiDiagnostics(parsed.ai_diagnostics),
      opportunity_scoring:{weights:OPPORTUNITY_WEIGHTS,
        rule:"score_unavailable_until_all_factors_have_compatible_evidence"},
      evidence_ledger:evidenceLedger,research_departments:researchDepartments,source_registry:sourceRegistry,
      research_findings:researchFindings,upcoming_occasions:upcomingOccasions,opportunities,
      production_recommendation_count:opportunities.filter(item=>item.production_eligible).length,
      shortlist,season_calendar:seasons,
      source_url:"https://www.shutterstock.com/trends",
      missing:Array.isArray(parsed.missing)?parsed.missing.slice(0,20).map(String):[],
      error_code:parsed.error_code||null
    };
  } catch (_) {return null;}
}

export async function chairmanOverview(env) {
  if (!env?.DB) throw new Error("database_binding_missing");
  const { results = [] } = await env.DB.prepare(
    "SELECT day,status,started_at,completed_at,document_count AS evidence_count,error_code,report_json,retry_count FROM curated_research_runs ORDER BY day DESC LIMIT 10"
  ).all();
  const runs = results.map(row => ({
    day: row.day, status: row.status, started_at: row.started_at,
    completed_at: row.completed_at, evidence_count: Number(row.evidence_count) || 0,
    error_code: row.error_code || null, retry_count: Number(row.retry_count)||0,
    report: validatedReport(row.report_json)
  }));
  const latest = runs[0] || null;
  const day = new Date().toISOString().slice(0, 10);
  const today = runs.find(r => r.day === day);
  const nextReset = new Date(day+"T00:00:00Z");
  nextReset.setUTCDate(nextReset.getUTCDate()+1);
  let sources = [];
  if (latest) {
    const r = await env.DB.prepare(
      "SELECT title,url,source,query_id,retrieved_at,evidence_type FROM curated_research_sources WHERE run_day=? ORDER BY query_id,title LIMIT 30"
    ).bind(latest.day).all();
    const byUrl=new Map((latest?.report?.source_documents||[]).map(item=>[item.url,item]));
    sources=(r.results||[]).map(item=>{
      const safeUrl=publicEvidenceUrl(item.url);
      return {
        topic:String(item.query_id).slice(0,80),
        title:String(item.title).slice(0,220),
        source:String(item.source).slice(0,70),
        url:safeUrl,
        published_at:String(item.retrieved_at||"").slice(0,32),
        evidence_type:"search_indexed_official_page_not_sales",
        category:byUrl.get(String(item.url))?.category||"editorial",
        quality_score:byUrl.get(String(item.url))?.quality_score||null
      };
    });
  }
  return {
    product: "Kitwise Company OS", version: "0.6-curated-microstock",
    observed_at: new Date().toISOString(),
    research: {
      latest, runs, sources, run_count: runs.length,
      manual_run_available: !runs.some(r => r.day === day &&
        !(r.status === 'needs_attention' && r.retry_count === 0)),
      daily_state:today?.status||"not_started",
      next_reset_utc:nextReset.toISOString(),
      manual_run_reason:today?.status==="completed"?"research_completed_today":
        today?.status==="running"?"research_already_running":
        today?.retry_count>0?"research_retry_exhausted":"research_available",
      quota_note:"This daily research claim is separate from Cloudflare's account-wide Workers AI allowance."
    },
    business: {
      verified_revenue: null,
      verified_profit: null,
      products_live: null,
      marketplaces_connected: null,
      note: "Business/sales integrations are not yet connected. A blank metric is not zero."
    },
    departments: [
      { name: "Microstock Market Intelligence", status: latest ? latest.status : "awaiting_first_run", implemented: true },
      { name: "CEO Reporting", status: latest?.report?.ai_interpretation_unverified ? "pilot_output" : "awaiting_data", implemented: true },
      { name: "Product Operations", status: "planned", implemented: false },
      { name: "Growth & Publishing", status: "planned", implemented: false },
      { name: "Finance", status: "planned", implemented: false },
      { name: "Technology & QA", status: "foundation_only", implemented: false }
    ]
  };
}
