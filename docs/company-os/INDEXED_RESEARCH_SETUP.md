# Kitwise public-web research connector

> Historical setup note updated for Deep Web Research v2.1. The production Worker still runs the narrower v0.6 implementation until PR #16 is reviewed, merged and manually deployed.

## Root cause (November 2, 2026)

The first Shutterstock microstock collector returned **HTTP 403** for both the public Trends webpage and Contributor Briefs webpage when called by the Cloudflare Worker. This is not a parsing issue: the origin explicitly denied the requests. We should **not** work around those access restrictions with proxies, disguised browser clients, cookies, or alternate datacenter IP addresses.

## Replacement architecture

- Keep **Cloudflare Workers + D1 + Workers AI + private Chairman Dashboard**.
- Use the existing **authorized web-search API**, Tavily, to retrieve snippets and original links from the public web. The Worker never fetches search-result pages directly or bypasses access controls.
- v2.1 runs at most **eight basic searches per successful scheduled cycle**. A single permitted retry after `needs_attention` may repeat them. Tavily advertises a free 1,000-credit monthly Researcher plan with a hard limit when pay-as-you-go is disabled, but the actual connected account billing state was not exposed to this audit and must be verified by the owner before release.
- No authenticated Shutterstock contributor pages, restricted content, private sales information, or inaccessible pages are fetched.
- Use search-engine snippets only as qualitative **public evidence**. Do not interpret Tavily relevance as buyer demand, actual stock sales, or exact competing listings.
- The AI model remains `@cf/zai-org/glm-4.7-flash` on the existing Cloudflare Workers AI binding for the first v2.1 acceptance batch. It receives a diversified evidence ledger and produces detailed evidence-linked creation briefs with thinking disabled and JSON output enforced.
- If no indexed public marketplace evidence is found, the model is **not** asked to invent product opportunities. The dashboard explains which connection is missing.
- Existing claims, source rows and earlier pilot data remain preserved. Do not reset a claim to force a research test.

## One-time setup (Chairman)

1. Sign up at <https://app.tavily.com/> using **Researcher / Free** (no credit card).
2. Copy your Tavily API key from the Tavily dashboard. Keep the API key **secret**. Do not send it in ChatGPT messages, screenshots, or GitHub source files.
3. Go to your [Kitwise GitHub Actions secrets](https://github.com/jeangamal/kitwise-digital-products-os/settings/secrets/actions) and click **New repository secret**.
   - **Name:** `KITWISE_TAVILY_API_KEY`
   - **Value:** paste your private Tavily API key
4. Keep existing `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `KITWISE_CHAIRMAN_KEY` unchanged.
5. Manually start the existing [Deploy Kitwise Company OS to Cloudflare workflow](https://github.com/jeangamal/kitwise-digital-products-os/actions/workflows/company-os-cloud-deploy.yml) on `main`.
6. The deployment will install the Tavily key as an encrypted Cloudflare Worker secret named `TAVILY_API_KEY`. It never appears in the public web app or your repository.
7. Open the [Chairman Dashboard](https://kitwise-company-os.jean-gamal.workers.dev/dashboard). Unlock it with the existing independent 64-character Chairman key; this key is **not** the Tavily API key.
8. Click **Run research / retry failed cycle**. In v0.5 this is a fresh, separately tracked research engine. Review source links, timestamps and the generated evidence-qualified production brief.

## Research report acceptance criteria

The first truly successful v0.5 run must show:
- A nonzero count of publicly indexed official marketplace source documents;
- Verified source links belonging to Shutterstock/Adobe domains;
- A clear statement that results are indexed editorial evidence **not stock sales figures**;
- AI output containing at most three differentiated 3D-stock-asset **test hypotheses**, each grounded in supplied source IDs and accurate seasonal timing;
- No general SaaS/finance-app opportunities, fabricated download metrics or false "market gap" assurances;
- Status and error diagnostics visible to the Chairman.

A successful worker deployment or a healthy /health endpoint alone does not establish that market intelligence succeeded.

## Further commercial data needed

The company will still need licensed/approved commercial market data, curated competitor snapshots, downstream contributor performance (where permitted) and measured A/B launch results to calculate real return on production cost and identify verified supply-demand gaps. Shutterstock's free API searches the **free media collection only**, which is not representative of full commercial supply. Adobe Stock API approval restrictions exclude Contributor API use cases.

## Reference links

- Tavily plans: https://www.tavily.com/pricing
- Tavily API: https://help.tavily.com/articles/4840311948-tavily-search-api
- Shutterstock API: https://api-reference.shutterstock.com/
- Adobe Stock APIs: https://developer.adobe.com/stock/docs/getting-started/
