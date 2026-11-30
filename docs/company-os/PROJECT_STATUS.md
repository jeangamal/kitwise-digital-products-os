# Kitwise project status — 2026-12-01

This is the durable cross-session handover. Historical detail is retained in Git history, `DEEP_RESEARCH_V2_AUDIT.md`, and `CLOUDFLARE_PRODUCTION_PILOT.md`.

## Live production baseline — freshly verified

- Existing Worker: `kitwise-company-os`; deployed version `7c980cd7-4c3f-4aa2-89b4-7ab268f9722c`; deployed commit `64467b8a61e91e571289ddb408fe8c9b4ef4d519`. No deployment was made by the December 1 research repair.
- Existing bindings remain AI, D1, `TAVILY_API_KEY`, `CHAIRMAN_DASHBOARD_KEY`, private KV and Images. Secret values were not retrieved or changed.
- D1 database ID is `014cd248-5c1a-4949-8ce7-2ef688979bfd`. Migrations `0001`–`0006` remain applied. No historical claim, source, asset, quota or receipt row was reset or deleted.
- Research cron remains `17 7 * * *` UTC (09:17 Cairo in winter). The independent production pulse remains `*/15 * * * *`.
- November 26–30 research runs completed with 3–4 retained documents. The ledger has 126 rows but only seven distinct URLs, confirming repetitive narrow retrieval. No December 1 claim existed at the read-only audit time shortly after midnight Cairo.
- Three unresolved previews still hold production at the documented backlog limit. No marketplace transfer, portal submission, approval or sale has been verified. The Drive/uploader bridge and four uploader configuration secrets remain unresolved historical blockers unless a later readiness check proves otherwise.

## Active review branch

- Branch: `codex/deep-research-v2-evidence-gate`.
- Pull request: #16, **Deep Research Agent v2 evidence gate**.
- Starting reviewed head: `bc6d3ff55285e9a575a963962236c21a457ae78b`; all three GitHub checks were green before the December 1 continuation.
- Current implementation: Deep Web Research v2.1 with broad public-web retrieval, source sanitization/diversity, multi-department coverage gate, detailed evidence-linked findings/occasions/creation briefs, and the existing null-score production safety gate.
- No infrastructure duplication, schema migration, paid provider, new secret or deployment is part of this change.

## Root cause and model decision

The shallow reports were caused primarily by four Adobe/Shutterstock-only searches, 12 short excerpts, a 1,250-token final answer and a narrow output schema. The model had no broad evidence from which to produce ChatGPT-style deep research.

Keep Cloudflare GLM 4.7 Flash for the first v2.1 acceptance batch. It is current on the existing Workers AI binding, supports the required structured output, and avoids a new runtime/provider. DeepSeek's available Cloudflare R1 Distill model is deprecated; open-source deep-research repositories still require search plus hosted inference and Python/server runtime, so cloning one would not make execution free inside a Workers Free request. If the v2.1 batch remains weak, benchmark one current free-plan-eligible Cloudflare model against the exact same stored evidence before proposing any switch.

## Verification state

- Unit fixtures now cover eight query-specific domains, unsafe/thin-result rejection, source diversity, detailed structured output, AI truncation/empty responses, sanitized provider failures, daily retry and concurrent claim protection.
- Local verification on December 1: 74/74 Cloudflare/Node tests passed. The Python suite ran 38 tests: 37 passed and the expected ExifTool integration test was skipped because ExifTool is installed only in cloud CI. `git diff --check` passed.
- Live acceptance has not yet run because production still serves the old code. Do not clear a daily claim. After an approved manual deployment, use the existing protected run action if the day is unclaimed, or allow the 09:17 Cairo cron. Preserve the one-initial-plus-one-failed-retry rule.

## Highest-priority next steps

1. Finish local tests, review the diff and update PR #16.
2. Obtain scoped Chairman approval for merge/manual deployment and verify the connected Tavily account has pay-as-you-go disabled if zero additional fees are required.
3. Run exactly one v2.1 acceptance batch without resetting claims. Verify at least eight documents, four hosts and four departments; inspect findings, occasions, deliverables, citations and unsupported-claim handling.
4. If synthesis is still materially weak, run a same-evidence model benchmark; do not introduce a GitHub research harness or paid inference by assumption.
5. Keep production paused until research and the existing three previews are separately resolved. Research quality does not bypass QA, rights, transfer, human marketplace verification or publication approval.
