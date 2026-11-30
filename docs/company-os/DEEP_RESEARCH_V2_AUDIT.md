# Deep Research Agent v2 — recovery audit and v2.1 continuation

Dates: 2026-11-30 to 2026-12-01 UTC. This document contains allowlisted technical aggregates and public-source conclusions only. It does not contain private report bodies, source excerpts, prompts, reasoning, credentials, assets or financial records.

## December 1 root-cause correction on PR #16

The quality complaint was verified. The main defect was the research architecture, not demonstrated model incapability:

- only four searches were made and every search was restricted to Adobe/Shutterstock;
- at most 12 short excerpts reached a single 1,250-token synthesis;
- 126 retained historical source rows represented only seven distinct URLs;
- the report schema emphasized guarded hypotheses, not detailed findings, upcoming occasions, designer jobs and production-ready test briefs.

The PR now contains Deep Web Research v2.1. It searches eight public-web departments, retains at most 24 diversified/sanitized sources, requires at least eight documents/four hosts/four departments before AI synthesis, and raises the bounded final-output budget to 3,200 tokens. Reports expose detailed grounded findings, upcoming occasions and up to five briefs with 6–14 deliverables. The factor/evidence production gate remains unchanged and fail-closed.

No replacement model, paid service, database reset, new Worker or production deployment was introduced. The existing `17 7 * * *` cron already runs at 09:17 Cairo in winter. See `DEEP_RESEARCH_ARCHITECTURE_DECISION.md` for the model/harness decision.

## Verified live research state

- The existing `kitwise-company-os` Worker remains deployed at version `7c980cd7-4c3f-4aa2-89b4-7ab268f9722c` with the existing AI, D1, Tavily, Chairman, KV and Images bindings. Research cron remains `17 7 * * *`; production remains an independent `*/15 * * * *` pulse.
- D1 migrations `0001`–`0006` are applied. No migration or live row was changed during this audit.
- `curated_research_runs` contains 29 days: 15 completed and 14 historical needs-attention rows. All 15 days from November 16 through November 30 completed with 3–5 retained documents, `ai_diagnostics.outcome=ok`, `finish_reason=stop`, and the same six declared missing commercial evidence categories.
- The current source ledger contains 126 rows across 29 days but only seven distinct public URLs. The system is therefore repeatedly monitoring a small editorial corpus, not continuously measuring buyer searches, marketplace supply, visual competition or portfolio performance.
- Baseline verification before changes: 65/65 Cloudflare/Node tests passed. The Python suite passed 37 runnable tests with the expected ExifTool integration skip.

## Exact capability gap

The deployed v0.6 agent is reliable at collecting and filtering official Adobe/Shutterstock editorial snippets and generating a bounded narrative. It does not yet establish the commercial facts required by Deep Research v2:

- no actual marketplace supply measurement or competitor visual sample;
- no buyer-search volume, purchase, download or royalty evidence;
- no structured factor-to-evidence scoring record;
- no distinct `research_required` opportunity state;
- no portfolio CSV/manual performance input;
- no durable source registry with access/cost/availability limitations;
- production accepts any completed two-source narrative instead of a validated opportunity.

## First implementation milestone on review branch

Branch `codex/deep-research-v2-evidence-gate` adds a structured evidence contract without changing infrastructure or historical ledgers:

- six explicit intelligence-department coverage states;
- a source registry that identifies connected, blocked and unconnected sources without claiming current paid/free allowances;
- the proposed stock-opportunity weights totaling 100%;
- factor-level evidence compatibility, derived confidence and null scores when any factor lacks valid support;
- independent rights, marketplace-policy, production-feasibility and minimum-evidence gates;
- decisions `priority_production`, `validate_small_batch`, `watchlist`, `reject`, and `research_required`;
- structured JSON synthesis with at most two Adobe-only hypotheses and no AI-generated Shutterstock route;
- authenticated dashboard projections for opportunities, missing evidence, source registry and department coverage;
- a production gate that recomputes the persisted factor score and requires at least 70, compatible evidence and all four independent gates before the existing production planner can run.

Current editorial snippets can support only limited qualitative commercial-usefulness interpretation. They cannot complete the other seven factors, so current candidates correctly remain unscored, `research_required`, and ineligible for production.

## Real Adobe-focused investigation

Retrieved 2026-11-30 through permitted public access:

1. Adobe Stock Artist Hub, **Creative Components**: <https://stock.adobe.com/pages/artisthub/get-inspired/design-assets-content-needs>
   - Observed evidence: Adobe describes utility components such as isolated objects, scene elements, mockups, backgrounds, patterns and overlays for designers' compositions.
   - Evidence type: official publisher qualitative guidance / demand proxy.
   - Publication date: not shown in the accessible page; unknown.
   - Limitation: no search volume, listing count, download count, sales, price, acceptance rate or candidate-specific gap measurement.
2. Adobe Stock Artist Hub, **Vector Graphics and Illustrations**: <https://stock.adobe.com/pages/artisthub/get-inspired/vector-graphics-illustrations-content-needs>
   - Observed evidence: Adobe identifies reusable design elements, high-resolution/editable assets, backgrounds, textures, frames, mockups and some 3D commercial concepts.
   - Evidence type: official publisher qualitative guidance / demand proxy.
   - Publication date: not shown in the accessible page; unknown.
   - Limitation: the page does not establish that any specific proposed object has low supply or profitable downloads.
3. Adobe Blog, **How creators are leveraging Adobe's 2026 Creative Trends**: <https://blog.adobe.com/en/publish/2026/01/08/how-creators-leveraging-adobe-2026-creative-trends>
   - Publication date: 2026-01-08.
   - Observed evidence: Adobe describes four broad creative trends and explains that its methodology considers campaigns, community feedback and search history.
   - Evidence type: publisher trend methodology and aggregate demand proxy.
   - Limitation: broad trend evidence cannot be converted into candidate sales, supply gaps or acceptance probability.
4. An Adobe Stock marketplace search for `isolated 3D object copy space` was not accessible through the permitted research client. No CAPTCHA, access restriction or alternate client was bypassed. No result count or visual-competition measurement is claimed.

Conclusion: **original isolated 3D utility components for commercial layouts** is a reasonable research hypothesis, not a validated opportunity. Buyer terminology, full-catalog supply, visual differentiation, production feasibility, acceptance results and Kitwise portfolio performance remain unknown. Its score is therefore null and its state is `research_required`; no production recommendation was created.

## Prioritized next backlog

1. Add an authorized manual/CSV marketplace observation input for query, result count, sampled competitor characteristics, retrieval timestamp and limitations. Listing count must remain supply evidence, never sales evidence.
2. Add private portfolio imports for submitted/accepted/rejected/download/royalty/time data with strict unknown handling and total-hour accounting.
3. Add source-backed rolling 12-month event records with explicit verified/tentative date provenance rather than relying only on hard-coded planning dates.
4. Add weekly/monthly/on-demand cadence records without creating additional infrastructure or consuming extra paid services.
5. After review and scoped deployment approval, run one live on-demand v2 cycle, verify persisted structured output, confirm no unsupported score, and keep production paused unless a genuinely complete candidate exists.

## Release boundary

This milestone is not deployed. It creates no Worker, database, paid service, secret, marketplace transfer or publication. Any merge, deployment or live research acceptance run remains subject to the Charter and `RESEARCH_RELEASE_CHECKLIST.md`.
