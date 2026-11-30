# Kitwise Deep Web Research Quality Gate v2.1

## Current v2.1 gate

The November 30 recovery audit proved that v0.6 was too narrow for commercial discovery: four searches were restricted to Adobe and Shutterstock, the final synthesis was limited to 1,250 completion tokens, and 126 retained rows represented only seven distinct URLs. The model was being asked to infer broad opportunities from a repetitive marketplace-editorial corpus.

The review implementation now performs eight **basic** Tavily searches across:

1. official occasion calendars and dates;
2. designer and marketing-team workflows;
3. retail/ecommerce campaign deliverables;
4. current commercial visual trends;
5. disclosed search, survey and social-platform trend signals;
6. first-party stock contributor guidance;
7. culturally specific MENA/Ramadan/Eid campaign needs; and
8. evergreen reusable commercial design assets.

There is no domain allowlist. Returned pages are still untrusted data: only public HTTPS URLs are retained, tracking parameters are removed, private/local hosts and IP literals are rejected, thin/promotional/catalog results are filtered, and no returned page is fetched directly by the Worker. At most five results are considered per query, two documents are retained per host, and 24 documents reach synthesis.

AI synthesis is skipped unless at least eight retained documents cover four distinct hosts and four research departments. A completed report contains source-linked findings, upcoming occasions, and up to five concrete opportunity briefs with buyer, use case, why-now, 6–14 deliverables, differentiation, production notes, keywords and a 1–3 image test recommendation. This detail is planning help, not proof of sales.

The same evidence contract remains fail-closed. Search relevance and public articles may support workflow, campaign, trend or platform-guidance observations. They cannot establish marketplace supply gaps, downloads, revenue, visual differentiation, production feasibility or acceptance probability. Those fields remain unknown; incomplete opportunities have a null score, `research_required`, and cannot enter production.

The existing daily claim/retry rules and private diagnostics remain unchanged. Eight basic searches are attempted in a successful cycle; a permitted retry after `needs_attention` can repeat them. Provider quota or account-billing status must never be inferred from repository configuration.

## Historical v0.6 gate

## Why the November 2 v0.5 report is not commercially actionable

The Tavily connector worked, but the reported articles included an Adobe MAX conference page, 2022/2023 trend articles, generic image-listing pages, a discount landing page and unrelated Creative Cloud asset-sharing documentation. Being on an Adobe or Shutterstock domain **does not** imply buyer-demand evidence.

## New deterministic source-acceptance policy

Only accept index excerpts matching **both**:
1. A specifically relevant official editorial section, e.g. Shutterstock Contributor help/briefs, Adobe Stock Artist Hub, or dated Adobe Blog creative-trend articles.
2. Specific content around stock-asset needs, design components, seasonal contributor briefs, commercial insights or genuinely timely creative-trend analysis.

Reject stale trend articles (years before the previous calendar year), general stock search/catalog pages, conference promotions, discount pages, irrelevant product help pages and all third-party sites. The filter is deterministic, applied **before the LLM**, and stores rejection reasons/counts without exposing publisher-protected full content.

New targeted searches, limited to **four basic Tavily requests per UTC day**, prioritize:
- Shutterstock's customer-demand/contributor shot list explanations
- Adobe's "Call for Content: Creative Components" (useful design elements, borders, paper, stickers, isolated elements)
- Adobe's current-year creative trends with relevance to 3D and buyer workflows
- Planning content for upcoming seasonal stock submissions

**Important:** A good indexed editorial article is **qualitative** buyer-need guidance, not verified numeric demand or a direct measure of marketplace competition. The model must return low-confidence practical stock-asset experiments, or an explicit no-go if too little source evidence exists. It cannot approve 100 assets for automatic publication based on an attractive stock search page.

## Quality policy

- If no source passes the quality gate: status `needs_attention`, reason `all_indexed_results_failed_relevance_gate` (when irrelevant search hits exist). **Do not call AI.**
- If only one distinct relevant source passes: status `needs_attention`, reason `insufficient_relevant_market_sources`. **Do not call AI.**
- If at least two relevant sources pass: optionally generate an AI brief grounded in the source IDs, with a maximum of two trial asset packs and explicit unverified-demand caveats.
- Dates extracted from titles/URLs are not asserted to be independently confirmed publication dates.
- All rejects, source counts and quality gate status are visible in the Chairman Dashboard. No unknown financial field becomes zero.
- Research run is independent from the historical v0.5 ledger. The first v0.6 run can execute on the same UTC day without overwriting earlier findings. Daily one-run and one retry limits remain.
- Existing Cloudflare, Tavily and Chairman secrets do not change.

## Acceptance test for the next live run

Expect to see **Curated Official Publisher Evidence**, a nonzero number of rejected irrelevant pages and (if relevant official guidance exists) a brief about production-ready stock assets with evidence IDs. No conference, coupon, 2022 trends, stock catalog listing, SaaS suggestion, or unsupported claims of sales. The conclusion may be "No validated commercial niche found" until actual contributor performance or licensed marketplace metrics are connected.

## Next missing department: True Commercial Validation

A future Market Validation agent must join: (i) source-backed buyer interest, (ii) competing listing *quality and exact asset types*, (iii) real earnings/download history from authorized accounts, and (iv) per-pack production time and royalty yield. These observations—not an LLM's confidence—should determine production priorities and self-scaling.

## Deep Research v2 evidence gate

The November 30 review branch implements the missing-data contract before adding new providers. Each stock opportunity has eight factor assessments tied to compatible evidence IDs. If any factor lacks relevant evidence, the score is null and the decision is `research_required`; zero is not substituted for unknown. Rights, marketplace policy, production feasibility and minimum evidence quality are independent gates.

Official publisher editorials and indexed snippets remain qualitative observations. They may support commercial-usefulness hypotheses, but they cannot by themselves support buyer-demand scores, marketplace supply gaps, visual differentiation, production feasibility, acceptance probability or long-term sales. Production consumes only an Adobe opportunity with a complete score of at least 70 and all four gates passed. See [DEEP_RESEARCH_V2_AUDIT.md](DEEP_RESEARCH_V2_AUDIT.md).
