/** Bounded Cloudflare generation pilot. No paid fallback, automatic submission or invented demand. */
import {scoreOpportunity} from "./research-intelligence.mjs";
export const IMAGE_MODEL="@cf/black-forest-labs/flux-1-schnell";
export const VISION_MODEL="@cf/google/gemma-4-26b-a4b-it";
const PLAN_MODEL="@cf/zai-org/glm-4.7-flash";
export const DAILY_RESERVATION=8000, JOB_RESERVATION=512, MAX_IMAGE_BYTES=2_000_000;
export const CAPTION_PROMPT='Inspect actual pixels, not desired prompt contents. Return JSON only with title (5-70 characters no commas), description (10-600 characters), keywords (15-35 distinct relevant English terms ordered most important first), visual_pass (boolean), issues (array), text_present (boolean), visible_text (array of strings), logo_or_watermark_present (boolean), people_present (boolean), geometry_defects_present (boolean), matches_requested_concept (boolean), uncertain_identifications (array of strings). ANY readable text, lettering, label, slogan, sticker graphic, logo, watermark, people, malformed geometry or mismatch must make visual_pass FALSE; correctly spelled text is still forbidden in this pilot. Record visible writing in visible_text even if it looks decorative. Use conservative visible descriptions; do not guess food or plant species, organic status or health claims. List uncertain identifications. Never claim transparent background, 4K, 8K, camera-captured origin, sales or buyer demand. No AI-generated/generative AI terms in title/description/keywords; disclosure is a separate required portal field. Model QA is provisional, never stock acceptance.';
const GENERATION_CONSTRAINTS=" Unbranded undecorated object. Plain uninterrupted studio background. No writing, letters, logos, slogans, sticker overlays or watermarks anywhere. No people.";
const text=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
const safeLine=(v,max)=>typeof v==="string"&&v.length<=max&&!/[\x00-\x1f]/.test(v)?v.trim():"";
// A small private KV spool avoids requiring R2/card signup for the bounded pilot.
// D1 owns strong-consistency claims; KV is only an immutable asset store.
export function assetStore(env={}) {
  if(env.ASSETS?.put&&env.ASSETS?.head)return env.ASSETS;
  if(!env.ASSET_KV?.put||!env.ASSET_KV?.getWithMetadata)return null;
  const acknowledged=new Map();
  return {
    async put(key,bytes,options={}){
      await env.ASSET_KV.put(key,bytes,{metadata:{size:bytes.length,contentType:"image/jpeg",...options.customMetadata}});
      acknowledged.set(key,{size:bytes.length});
    },
    async head(key){
      if(acknowledged.has(key))return acknowledged.get(key);
      const r=await env.ASSET_KV.getWithMetadata(key,{type:"arrayBuffer"});
      return r?.value?{size:r.value.byteLength}:null;
    },
    async get(key){
      const r=await env.ASSET_KV.getWithMetadata(key,{type:"arrayBuffer"});
      return r?.value?{body:new Response(r.value).body}:null;
    }
  };
}
export function nextReset(now=new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1)).toISOString();
}
export function productionReadiness(env={}) {
  const blockers=[];
  if(env.PRODUCTION_ENABLED!=="true")blockers.push("production_not_enabled");
  if(env.WORKERS_PLAN!=="free")blockers.push("workers_free_plan_not_confirmed");
  if(!env.DB||!env.AI)blockers.push("cloud_bindings_missing");
  if(!assetStore(env))blockers.push("durable_asset_storage_not_configured");
  if(env.ASSET_STORAGE_FREE_CONFIRMED!=="true")blockers.push("storage_free_capacity_not_confirmed");
  if(env.VISION_MODEL_VERIFIED!=="true")blockers.push("vision_model_not_verified");
  return {can_generate:blockers.length===0,blockers,
    image_model:IMAGE_MODEL,vision_model:VISION_MODEL,
    daily_reserved_neuron_limit:DAILY_RESERVATION,reservation_per_job:JOB_RESERVATION,
    quota_note:"Local conservative reservation, not account-wide measured Cloudflare usage. Workers Free provides the final hard stop.",
    stages:{generation:"implemented_pilot",metadata:"image_grounded_draft",quality:"automated_screening_not_acceptance",
      upscaling:env.IMAGES?.input&&env.IMAGES_FREE_CONFIRMED==="true"?"images_esrgan_adapter_requires_live_verification":"images_esrgan_not_connected_or_free_plan_unconfirmed",transfer:"existing_uploader_not_connected_to_asset_store",
      submission:"contributor_portal_required"},
    target:"adobe",blocked_targets:["shutterstock"],ai_generated:true};
}
export function modelText(reply) {
  if(reply?.choices?.[0]?.finish_reason==="length")throw Error("model_output_truncated");
  const s=typeof reply?.response==="string"?reply.response:reply?.choices?.[0]?.message?.content;
  if(typeof s!=="string"||!s.trim()||s.length>12000)throw Error("model_output_invalid");
  return s.trim();
}
export function parseModelJson(reply) {
  const raw=modelText(reply).replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"");
  try{return JSON.parse(raw)}catch(_){throw Error("model_json_invalid")}
}
export function validateBrief(value,sourceIds) {
  const prompt=safeLine(value?.prompt,1800),buyer=safeLine(value?.buyer,240);
  if(prompt.length<40||buyer.length<5||!Array.isArray(value?.source_ids)||!value.source_ids.length||
    value.source_ids.some(id=>!sourceIds.includes(id)))throw Error("production_brief_invalid");
  return {prompt:prompt+GENERATION_CONSTRAINTS,buyer,source_ids:[...new Set(value.source_ids)]};
}
export function productionCandidate(report) {
  const sources=Array.isArray(report?.source_documents)?report.source_documents.slice(0,24):[];
  const sourceIds=new Set(sources.map(item=>item?.id).filter(id=>/^S\d{1,2}$/.test(id)));
  const evidence=Array.isArray(report?.evidence_ledger)?report.evidence_ledger.slice(0,24):[];
  const candidates=Array.isArray(report?.production_recommendations)?report.production_recommendations:[];
  for(const candidate of candidates){
    const scored=scoreOpportunity(candidate,evidence);
    const ids=[...new Set((Array.isArray(candidate?.evidence_claims)?candidate.evidence_claims:[])
      .flatMap(claim=>Array.isArray(claim?.evidence_ids)?claim.evidence_ids:[]))].filter(id=>sourceIds.has(id));
    if(candidate?.target_marketplace==="adobe"&&scored.production_eligible&&
      scored.score_100>=70&&ids.length>0)return {...candidate,...scored,source_ids:ids};
  }
  return null;
}
export function validateCaption(value) {
  const title=safeLine(value?.title,70),description=safeLine(value?.description,1000);
  const raw=value?.keywords;
  if(title.length<5||title.includes(",")||description.length<10||!Array.isArray(raw)||
    raw.some(k=>typeof k!=="string"))throw Error("image_metadata_invalid");
  const keywords=[...new Set(raw.map(k=>k.trim().toLowerCase()))];
  if(keywords.length<7||keywords.length>49||keywords.some(k=>!safeLine(k,64)||k.includes(","))||
    /\b(?:generative ai|ai.generated|transparent|4k|8k)\b/i.test(title+" "+description+" "+keywords.join(" ")))
    throw Error("image_metadata_invalid");
  if(typeof value?.visual_pass!=="boolean"||!Array.isArray(value?.issues))throw Error("visual_qa_invalid");
  const names=["text_present","logo_or_watermark_present","people_present","geometry_defects_present","matches_requested_concept"];
  if(names.some(k=>typeof value[k]!=="boolean")||!Array.isArray(value.visible_text)||
    !Array.isArray(value.uncertain_identifications)||
    [...value.visible_text,...value.uncertain_identifications,...value.issues].some(v=>typeof v!=="string"))throw Error("visual_qa_invalid");
  const visible=value.visible_text.slice(0,12).map(v=>text(v,160)).filter(Boolean);
  const uncertain=value.uncertain_identifications.slice(0,12).map(v=>text(v,160)).filter(Boolean);
  const flags={text_present:value.text_present||visible.length>0||/\b(?:with (?:the )?(?:text|lettering|logo)|text (?:reads|says))\b/i.test(description),
    logo_or_watermark_present:value.logo_or_watermark_present,people_present:value.people_present,
    geometry_defects_present:value.geometry_defects_present,matches_requested_concept:value.matches_requested_concept};
  const issues=value.issues.slice(0,12).map(v=>text(v,160)).filter(Boolean);
  for(const key of ["text_present","logo_or_watermark_present","people_present","geometry_defects_present"])
    if(flags[key])issues.push(key);
  if(!flags.matches_requested_concept)issues.push("requested_concept_mismatch");
  if(uncertain.length)issues.push("uncertain_subject_identification");
  return {title,description,keywords,ai_generated:true,targets:["adobe"],categories:{},
    illustration:true,metadata_status:"draft_requires_category_and_rights_review",
    model_visual_pass:value.visual_pass,visual_pass:value.visual_pass&&issues.length===0,
    visual_flags:flags,visible_text:visible,uncertain_identifications:uncertain,issues:[...new Set(issues)]};
}
export function jpegDimensions(bytes) {
  if(!(bytes instanceof Uint8Array)||bytes.length<4||bytes[0]!==255||bytes[1]!==216)throw Error("invalid_generated_jpeg");
  let i=2;
  while(i+4<bytes.length){
    if(bytes[i++]!==255)throw Error("invalid_generated_jpeg");
    while(bytes[i]===255)i++;
    const marker=bytes[i++];
    if(marker===217||marker===218)break;
    if(marker===1||(marker>=208&&marker<=215))continue;
    const size=bytes[i]*256+bytes[i+1];
    if(size<2||i+size>bytes.length)throw Error("invalid_generated_jpeg");
    if([192,193,194].includes(marker)){
      if(size<8)throw Error("invalid_generated_jpeg");
      const height=bytes[i+3]*256+bytes[i+4],width=bytes[i+5]*256+bytes[i+6];
      if(!width||!height||width*height>100_000_000)throw Error("invalid_generated_jpeg");
      return {width,height};
    }
    i+=size;
  }
  throw Error("invalid_generated_jpeg");
}
export function decodeGeneratedImage(reply) {
  if(typeof reply?.image!=="string"||reply.image.length>Math.ceil(MAX_IMAGE_BYTES/3)*4)
    throw Error("generated_image_too_large_or_missing");
  let raw;try{raw=atob(reply.image)}catch(_){throw Error("invalid_generated_jpeg")}
  const bytes=typeof Uint8Array.fromBase64==="function"?Uint8Array.fromBase64(reply.image):
    Uint8Array.from(raw,c=>c.charCodeAt(0));
  if(bytes.length>MAX_IMAGE_BYTES)throw Error("generated_image_too_large_or_missing");
  return {bytes,...jpegDimensions(bytes)};
}
export function classifyProductionError(error) {
  // SDK code/status are metadata; no provider message or secret is persisted.
  const status=error?.status??error?.statusCode;
  const code=Number(error?.code)||Number(String(error?.message||"").match(/\b(3036|3040|5016|5035)\b/)?.[1]);
  if(code===3036)return {code:"daily_ai_quota_exhausted",pause:"day"};
  if(status===429||code===3040)return {code:"ai_rate_or_capacity_limit",pause:"hour"};
  if(code===5016)return {code:"model_license_required",pause:"day"};
  if(code===5035)return {code:"paid_model_not_allowed",pause:"day"};
  if(status===401||status===403)return {code:"ai_access_denied",pause:"day"};
  if(/^D1_ERROR\b/.test(error?.message||""))return {code:"production_database_error",pause:"hour"};
  if(error?.name==="TypeError")return {code:"production_adapter_contract_error",pause:"hour"};
  if(/\bAiError\b/.test(error?.message||""))return {code:"ai_provider_error",pause:"hour"};
  return {code:["production_brief_invalid","image_metadata_invalid","visual_qa_invalid",
    "invalid_generated_jpeg","generated_image_too_large_or_missing","model_output_truncated",
    "model_output_invalid","model_json_invalid","storage_capacity_reached","storage_write_unconfirmed","upscale_output_invalid"].includes(error?.message)
    ?error.message:"production_job_failed",pause:null};
}
export async function upscaleImage(env,bytes,width,height) {
  if(!env.IMAGES?.input||env.IMAGES_FREE_CONFIRMED!=="true")return null;
  const output=await env.IMAGES.input(new Response(bytes).body)
    .transform({width:width*2,height:height*2,fit:"contain",upscale:"generate"})
    .output({format:"image/jpeg",quality:95});
  const response=output.response();
  if(!response.ok)throw Error("upscale_output_invalid");
  const reader=response.body.getReader(),parts=[];let total=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;
    if(total>MAX_IMAGE_BYTES){await reader.cancel();throw Error("upscale_output_invalid")}parts.push(value)}}finally{reader.releaseLock()}
  const result=new Uint8Array(total);let offset=0;
  for(const p of parts){result.set(p,offset);offset+=p.length}
  const dims=jpegDimensions(result);
  if(dims.width!==width*2||dims.height!==height*2||dims.width*dims.height<4_000_000)throw Error("upscale_output_invalid");
  return {bytes:result,...dims};
}
function base64Bytes(bytes) {
  if(typeof bytes.toBase64==="function")return bytes.toBase64();
  const pieces=[];
  for(let i=0;i<bytes.length;i+=8192)pieces.push(String.fromCharCode(...bytes.subarray(i,i+8192)));
  return btoa(pieces.join(""));
}

export async function productionOverview(env,now=new Date()) {
  const readiness=productionReadiness(env);
  try{
    const pending=await env.DB.prepare("SELECT COUNT(*) count FROM production_jobs WHERE status IN ('needs_resolution','needs_review') OR (status='failed' AND object_key IS NOT NULL)").first();
    const day=now.toISOString().slice(0,10);
    const budget=await env.DB.prepare("SELECT day,reserved_neurons,attempted_jobs,paused_until,pause_reason FROM production_days WHERE day=?").bind(day).first();
    const active=await env.DB.prepare("SELECT COUNT(*) count FROM production_jobs WHERE status IN ('running','uncertain')").first();
    const successfulResearch=await env.DB.prepare("SELECT day,report_json FROM curated_research_runs WHERE day=? AND status='completed' AND document_count>=2").bind(day).first();
    const limits=[];
    if(!successfulResearch)limits.push("awaiting_daily_research");
    else {
      let candidate=null;try{candidate=productionCandidate(JSON.parse(successfulResearch.report_json))}catch(_){}
      if(!candidate)limits.push("awaiting_validated_research_opportunity");
    }
    if(pending?.count>=3)limits.push("review_backlog_full");
    if(active?.count>0)limits.push("production_job_already_running_or_uncertain");
    if(budget?.reserved_neurons+JOB_RESERVATION>DAILY_RESERVATION)limits.push("production_daily_buuß]õ¶‰Ëkºwµç]RœÛÛŠÙ\œ›Üˆ˜\ÜÙ]Ü™XYİ[˜]˜Z[X›HŸKLÊ_BˆBˆYˆ
\›œ]˜[YHOOH‹Ø\KÜ™\ÙX\˜ÚÜ[ˆˆ	‰ˆ™\]Y\İ›Y]ÙOOH”ÔÕŠHÂˆÛÛœİÜšYÚ[ˆH™\]Y\İšXY\œË™Ù]
›ÜšYÚ[ˆŠNÂˆYˆ
ÜšYÚ[ˆ	‰ˆÜšYÚ[ˆOOH\››ÜšYÚ[ŠH™]\›ˆš]˜]RœÛÛŠÈ\œ›Üˆš[˜[YÛÜšYÚ[ˆˆKÊNÂˆYˆ
Xİ\[ÙˆİØZ][[OOH™[˜İ[ÛˆŠH™]\›ˆš]˜]RœÛÛŠÈ\œ›Üˆš›Ø—Ü[[YWİ[˜]˜Z[X›HˆKLÊNÂˆİØZ][[
[”™\ÙX\˜ÚŞXÛJ[ŠJNÂˆ™]\›ˆš]˜]RœÛÛŠÈİ]\Îˆ˜XØÙ\Y‹›İNˆ”™\]Y\İ]Y]YYİXš™XİÈHÚ\™YUËY^HÛZ[NˆÛ™H[š]X[][\[™Û™H™]HY\ˆ˜Z[\™KˆÚXÚÈH\Ú›Ø\™›Üˆ™\İ[ËˆˆKŒŠNÂˆBˆ™]\›ˆš]˜]RœÛÛŠÈ\œ›Üˆ››İÙ›İ[™ˆK
NÂˆBˆ™]\›ˆœÛÛŠÈ\œ›Üˆ››İÙ›İ[™ˆK
NÂˆKˆ\Ş[˜ÈØÚY[Y
ÛÛ›Û\‹[‹İ
HÂˆËÈH]X\\‹Zİ\ˆ›ÙXİ[Ûˆ[ÙH™]™\ˆÛÛœİ[Y\È[›İ\ˆ]š[H™\ÙX\˜Ú][\‚ˆYŠÛÛ›Û\Ë˜Ü›ÛOOHŠ‹ÌMH
ˆ
ˆ
ˆ
ˆŠHÂˆİØZ][[
[”›ÙXİ[Û•XÚÊ[ŠK˜Ø]Ú


OO›[
JNÂˆY[ÙHÂˆİØZ][[
[”™\ÙX\˜ÚŞXÛJ[ŠK[Š

OOœ[”›ÙXİ[Û•XÚÊ[ŠJK˜Ø]Ú


OO›[
JNÂˆBˆBŸNÂ