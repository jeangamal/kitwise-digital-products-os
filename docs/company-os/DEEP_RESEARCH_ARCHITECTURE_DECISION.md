# Deep research architecture and model decision — 2026-12-01

## Decision

Repair retrieval, coverage and report structure first. Keep the existing Cloudflare GLM 4.7 Flash model for one controlled Deep Web Research v2.1 acceptance batch. Do not onboard a GitHub deep-research harness or replace the model yet.

This is an evidence-based sequencing decision, not a claim that GLM is the best possible research model. The existing system never gave it ChatGPT-like research conditions: only four Adobe/Shutterstock searches, a repetitive seven-URL corpus, at most 12 excerpts and a 1,250-token final response.

## What changed

- Eight deterministic research departments search the public web using the existing Tavily binding.
- Search remains `basic`, with five considered results per query, at most two retained documents per host and 24 total documents.
- Public HTTPS URLs are sanitized; private/local hosts, IP literals, credentials, tracking parameters, thin pages and promotional/catalog noise are rejected before the LLM.
- Synthesis requires at least eight documents, four hosts and four departments. Otherwise the run stops `needs_attention` without asking AI to fill gaps.
- The report asks for source-linked findings, upcoming occasions, exact designer needs and up to five creation briefs with 6–14 deliverables, why-now, differentiation, production notes, keywords and a 1–3 image test batch.
- The final JSON budget is 3,200 tokens. GLM thinking remains disabled so private reasoning cannot consume the answer budget or become a stored report.
- Commercial scoring remains null unless factor-compatible evidence exists. Detailed advice is not converted into fabricated demand, supply or revenue.

## Why not clone a GitHub harness now

The leading open projects are orchestration frameworks, not free autonomous research services:

- [GPT Researcher](https://github.com/assafelovic/gpt-researcher) provides planning, parallel research, context filtering and citations, but requires a Python runtime plus search and model providers.
- [LangChain Open Deep Research](https://github.com/langchain-ai/open_deep_research) demonstrates multi-stage research and structured model/tool use, but the repository was archived in August 2026 and still depends on external model/search/runtime services.
- [Hugging Face smolagents open deep research](https://github.com/huggingface/smolagents/tree/main/examples/open_deep_research) is also Python orchestration around a search tool and model endpoint.

Cloudflare Workers Free requests have a small CPU allowance; embedding these Python/server stacks into the existing Worker is not a drop-in design. “Open source” removes license cost, not inference, search, hosting or operational cost. Running a large model locally would also stop when the owner's laptop is off, contradicting the operating model.

The implementation adopts the useful architectural ideas—multi-question planning, diverse evidence, context filtering, citations and a structured final report—inside the existing Worker instead of adding infrastructure.

## Model options reviewed

### Keep GLM 4.7 Flash for the acceptance batch

Cloudflare documents a 131k-token context window, JSON/function capabilities and Workers AI availability for [GLM 4.7 Flash](https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/). It is already bound and successfully returned final JSON after thinking was disabled. This makes it the lowest-risk way to test whether retrieval was the real bottleneck.

### Do not select DeepSeek R1 Distill Qwen 32B

Cloudflare marks [DeepSeek R1 Distill Qwen 32B](https://developers.cloudflare.com/workers-ai/models/deepseek-r1-distill-qwen-32b/) deprecated as of November 20, 2026. Adding a deprecated model would create immediate replacement work and does not solve missing web evidence.

### Conditional benchmark, not an assumed migration

If a real v2.1 report is still weak, run one offline/same-evidence comparison using a current free-plan-eligible Workers AI model. The candidate must support structured JSON, fit the same allowlisted diagnostic contract, and stay inside the account-wide [10,000-neuron daily free allocation](https://developers.cloudflare.com/workers-ai/platform/pricing/). Compare citation accuracy, occasion/date discipline, designer-use specificity, deliverable quality and unsupported-claim rate. Change production only after the evidence shows a material improvement.

## Cost boundary

No paid service was enabled. Tavily currently advertises a free Researcher allowance, but the connected account's pay-as-you-go state was not available to this audit. v2.1 makes eight basic search calls in a normal cycle; one permitted failed-run retry may repeat them. Before deployment, the Chairman should verify pay-as-you-go is disabled if a hard zero-additional-fee boundary is required. The Worker must continue to stop on quota rather than add a paid fallback.

## Acceptance criteria for one live batch

The batch is acceptable only when all are true:

1. The existing daily claim is used without deletion or reset.
2. At least eight sanitized source documents span four hosts and four research departments.
3. Findings and occasions cite retained source IDs; dates are verified, tentative or unknown rather than invented.
4. Each accepted brief names a real designer/marketing use, why it matters now and 6–14 concrete deliverables.
5. The report distinguishes observed source claims from AI interpretation.
6. Missing sales, supply, visual competition, feasibility, policy or portfolio evidence stays unknown; no numeric commercial score is fabricated.
7. No report automatically authorizes generation, transfer, marketplace submission or publication.
