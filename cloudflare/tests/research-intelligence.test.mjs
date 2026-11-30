import test from "node:test";
import assert from "node:assert/strict";
import {
  OPPORTUNITY_WEIGHTS,SOURCE_REGISTRY,evidenceLedger,researchDepartments,
  scoreOpportunity,validateResearchSynthesis
} from "../src/research-intelligence.mjs";

const documents=[
  {title:"Adobe contributor guidance",url:"https://stock.adobe.com/pages/artisthub/get-inspired/example",
    source:"stock.adobe.com",retrieved_at:"2026-11-30T07:17:00Z"},
  {title:"Shutterstock customer guidance",url:"https://submit.shutterstock.com/help/en/articles/example",
    source:"submit.shutterstock.com",retrieved_at:"2026-11-30T07:17:01Z"}
];
const gates={rights:"pass",marketplace_policy:"pass",production_feasibility:"pass",minimum_evidence_quality:"pass"};

test("stock opportunity weights sum to 100 and keep demand primary",()=>{
  assert.equal(Object.values(OPPORTUNITY_WEIGHTS).reduce((sum,value)=>sum+value,0),100);
  assert.equal(OPPORTUNITY_WEIGHTS.buyer_demand,25);
  assert.equal(OPPORTUNITY_WEIGHTS.supply_competition_gap,20);
});

test("editorial snippets cannot produce a competition or demand score",()=>{
  const evidence=evidenceLedger(documents);
  const candidate={factor_assessments:Object.fromEntries(Object.keys(OPPORTUNITY_WEIGHTS).map(key=>
    [key,{rating:5,evidence_ids:["S1","S2"]}])),eligibility_gates:gates};
  const result=scoreOpportunity(candidate,evidence);
  assert.equal(result.score_100,null);
  assert.equal(result.decision,"research_required");
  assert.equal(result.production_eligible,false);
  assert.ok(result.missing_evidence_factors.includes("buyer_demand"));
  assert.ok(result.missing_evidence_factors.includes("supply_competition_gap"));
  assert.equal(result.factor_assessments.commercial_usefulness.rating,5);
  assert.equal(result.factor_assessments.commercial_usefulness.confidence,"low");
});

test("complete compatible evidence can rank a candidate but never bypass gates",()=>{
  const types={buyer_demand:"demand_proxy",supply_competition_gap:"marketplace_supply_measurement",
    commercial_usefulness:"direct_observation",growth_trend_momentum:"demand_proxy",
    visual_differentiation:"visual_competition_observation",ai_production_feasibility:"production_measurement",
    marketplace_acceptance_potential:"platform_policy",long_term_selling_potential:"portfolio_performance"};
  const evidence=Object.entries(types).map(([factor,evidence_type],index)=>({id:"E"+index,evidence_type,factor}));
  const factor_assessments=Object.fromEntries(Object.keys(types).map((factor,index)=>
    [factor,{rating:4,evidence_ids:["E"+index]}]));
  const ranked=scoreOpportunity({factor_assessments,eligibility_gates:gates},evidence);
  assert.equal(ranked.score_100,80);
  assert.equal(ranked.decision,"priority_production");
  assert.equal(ranked.production_eligible,true);
  const held=scoreOpportunity({factor_assessments,eligibility_gates:{...gates,rights:"research_required"}},evidence);
  assert.equal(held.score_100,80);
  assert.equal(held.decision,"research_required");
  assert.equal(held.production_eligible,false);
});

test("structured synthesis persists research-required opportunities without fabricating a score",()=>{
  const value={executive_summary:"Two publisher articles support a qualitative experiment only.",opportunities:[{
    title:"Original studio component",target_buyer:"Commercial layout designers",
    commercial_use_case:"Reusable object for advertising compositions",
    market_gap_hypothesis:"Unknown until Adobe supply is measured",recommended_asset_type:"AI-generated still image",
    creative_concept:"One unbranded geometric display object",visual_direction:"Neutral lighting and generous copy space",
    seasonal_publishing_deadline:"2027-02-01",suggested_keywords:["display","copy space"],
    evidence_claims:[{claim:"Publisher guidance recommends reusable creative components",evidence_ids:["S1"]}],
    limitations:["No sales evidence"],factor_assessments:{commercial_usefulness:{rating:4,evidence_ids:["S1"]}},
    eligibility_gates:{rights:"research_required",marketplace_policy:"research_required",
      production_feasibility:"research_required",minimum_evidence_quality:"research_required"}
  }]};
  const result=validateResearchSynthesis(value,documents,[],"2026-11-30");
  assert.equal(result.opportunities.length,1);
  assert.equal(result.opportunities[0].id,"OPP-20261130-01");
  assert.equal(result.opportunities[0].target_marketplace,"adobe");
  assert.equal(result.opportunities[0].score_100,null);
  assert.equal(result.production_recommendations.length,0);
  assert.equal(result.evidence_ledger[0].publication_date,null);
  assert.ok(result.evidence_ledger[0].limitations.includes("not_sales_or_supply_measurement"));
});

test("department coverage and source registry expose unknown integrations explicitly",()=>{
  const departments=researchDepartments(documents,[]);
  assert.equal(departments.find(d=>d.id==="competition_intelligence").state,"research_required");
  assert.equal(departments.find(d=>d.id==="portfolio_intelligence").state,"research_required");
  assert.equal(SOURCE_REGISTRY.find(s=>s.id==="shutterstock_direct_public_pages").status,"disabled_after_http_403");
  assert.equal(SOURCE_REGISTRY.find(s=>s.id==="portfolio_performance_import").status,"not_connected");
});
