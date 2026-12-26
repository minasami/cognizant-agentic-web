# Cognizant Open Agentic Web Challenge — scope and shape

Prepared 20 Dec 2026. Deadline: **11 Jan 2027, 18:00 Cairo time** (08:00 Pacific / 16:00 UTC).
Nothing has been built, deployed, registered or submitted yet.

## 1. What the challenge actually is

Hosted by Cognizant with MIT Media Lab's NANDA program, Mozilla, AWS, UT Austin and AI Commons.
Devpost page: https://cognizant-agenticweb.devpost.com/ — rules: https://cognizant-agenticweb.devpost.com/rules

- **Prize:** $10,000 cash plus Mozilla Otari credits ($13,000 total fund).
- **Entrants:** 7,438 registered. Individuals, teams and organizations worldwide.
- **Eligibility for Mena:** individual, age of majority. The excluded list is residents of Brazil,
  Quebec, Russia, Crimea, Cuba, Iran, North Korea and OFAC-comprehensively-sanctioned countries.
  Egypt is not excluded. No company or revenue required (unlike most accelerators).
- **What an entry must be:** a public HTTPS website containing
  - a publicly accessible JSON file describing an agent network and its capabilities,
  - a runtime that runs that network in the visitor's browser,
  - an interface for a person or an agent to talk to the network,
  - an optional interface for the visitor to choose the LLM and key,
  - a network that can act on the website, optionally call other agentic websites, and be called by them.
- **Also required:** a text description, one or more screenshots, and a **public YouTube video under
  two minutes showing the site running in a browser, narrated by the entrant himself, not AI generated**.
- **New or existing:** the project must be new, or significantly updated during the submission period
  (started 11 Nov 2026). An agentic layer built now qualifies.
- **Open source:** the challenge frames every entry as open source.

## 2. The gate nobody should miss

Judges do not only read submissions. They run the organizers' own conformance script
(`conformance/check_site.mjs`, published in https://github.com/cognizant-ai-labs/agentic-web)
against **every** submission after the deadline. It runs 28 checks:

- 22 file checks: manifest exists and is public, CORS on the public artifacts, HTTPS, manifest lists
  name/front_man/hocon, a default or BYOK LLM router is named, a peer policy is stated, the network
  file parses as data, unique agents, front agent exists, tools resolve, partner URLs are HTTPS and end
  in a network name, a grounded capability exists (MCP, site action or coded tool), private-context
  rules name fields, no API key in public files.
- 6 page checks in headless Chrome: the page runs its network on a model, a **real model accepts the
  page's request** (the check sends one live request with the judge's own key), the agents actually
  call a grounded capability, the page asks before an irreversible action, the page asks before
  contacting a partner site, and the visitor's key goes only to the model router.

I have this script running in the workspace with Node 22 and Chrome 159. On the organizers' own
reference example it returns **PASS on every check in 18 seconds**, including the page checks in a real
browser. That means we can hold ourselves to a clean pass before submitting, and know where we stand.

## 3. The state of the field

The organizers keep a public list of agentic sites already built: `docs/agentic_websites.md` in that
repo. About fifty are listed, and they are not naive. Multi-agent networks, deterministic code paths,
SHA-256 evidence seals, cross-origin composition, red-team ranges, MCP servers, keyless workbenches.
In health specifically there is already RxGuard Commons (drug-interaction desk on openFDA), Recalled?
(CPSC recalls), Readout (trial dates).

So "a chatbot over a drug catalogue" does not place. What almost none of them have is a **real, large,
live dataset behind a real business**. The nearest analogue is one entry for a real Indonesian shop with
2,000 products. MedS Hub has 85,895 products with Egyptian prices, and a live site.

## 4. The shape I propose

**"MedS Hub — a price you can check."** An agentic layer over the real catalogue, where every price is
returned by the site's code from its published catalogue record, never by the model, and every answer
carries the catalogue version and date.

Assets that already exist and get reused:

- The signed catalogue distribution at `medshub.tech/data/catalog/`: 85,895 rows in 5 parts, an
  Ed25519-signed manifest with a SHA-256 per part, `current_price_egp` filled on 13,705 of the first
  13,710 rows, published 2026-10-12.
- The public read-only MCP server (`search_medicines`, `get_medicine`, `find_alternatives`,
  `search_companies`, `get_company`), already in the official MCP registry.
- The live site and the emergency directory.
- Fayn (`fayn.amplify.app`), the crowd-sourced price map — a **second real origin**.

What gets built:

1. **A compact agent index** (~2–3 MB) generated from the signed snapshot: id, brand and Arabic name,
   ingredient, company, form, strength, price, barcode. This is what the agent searches in the browser.
   It is also a real fix for the 218 GB/month transfer bill: the agent path downloads 2 MB, not 34 MB.
2. **A static agentic site at `medshub.tech/agents/`** — its own page, the reference runtime copied in
   unchanged, `agent-manifest.json`, the network JSON, `links.json`, and read-only site actions over the
   index: search a medicine, get one product, find cheaper alternatives, list companies.
   Same origin as the catalogue, so nothing new needs to be opened up for it to work.
3. **Two agents plus a specialist**: a front agent that answers and routes, a catalogue specialist, and
   a price/provenance agent that refuses to state a price it cannot tie to a catalogue record.
4. **Cross-site composition with Fayn**: MedS Hub's agent asks Fayn's agent for reported prices after a
   consent card that names the origin and the exact request, and Fayn's can call back. Two real sites on
   two origins, running on the visitor's own key.
5. **A reusable contribution** (scores under "Potential Impact"): the agent-index builder and the
   signed-catalogue site-action pattern, published as an open module, plus a pull request adding the
   site to the challenge's own list so other builders can call it.
6. **The submission pack**: URL, description, screenshots, a two-minute script and shot list for Mena.

Why this shape can place: it is the only entry (that I can see) where an agent gets a real medicine
price for a real market from a signed, versioned, publicly verifiable dataset, with a working MCP server
already in the registry, and where the same work makes the business cheaper to run. The demo is a
question a person actually asks: "what does this cost, and is there a cheaper equivalent?"

## 5. What it needs from Mena

1. **A yes to publish a public page on medshub.tech** — a new folder only, no change to any existing
   page, through the existing deploy pipeline, reversible by deleting the folder. This is his live
   business domain, so it is his call, not mine.
2. **Devpost registration and, later, submission** on his account
   (minasamitawfiksaad@gmail.com, the one Codegeist used). Registration also releases the Otari credits,
   which give us a real key to run the live model check the judges run.
3. **The video.** Two minutes, his own voice, in English, over a screen recording. I write the script
   and the shot list and prepare the click-by-click; only he can narrate it. This is the one item that
   cannot be delegated and it is a hard requirement.

Cost: zero. No new accounts, no paid services, static hosting inside what already exists.

## 6. Plan

- **Phase 0 (now, no permission needed):** index builder, network, site actions, page, tests, and a
  local PASS on all 28 conformance checks. This touches nothing public.
- **Phase 1 (on his yes):** deploy to `medshub.tech/agents/`, add CORS and cache headers for the public
  artifacts, verify live with the same script against the real URL, screenshots.
- **Phase 2:** Fayn peer network, second-origin composition, consent card verified in a real browser.
- **Phase 3:** description, screenshots, video script; he records; submission on Devpost; optional PR to
  the challenge's site list.

Target: everything built and verified by **5 Jan**, video and submission by **8 Jan**, four days of
margin before the 11 Jan deadline.

## 7. Risks, stated plainly

- **7,438 entrants.** Winning is not likely. The work still pays for itself: an agent interface on the
  business, an agent-readable index that cuts transfer cost, a second public surface for the supplier
  pilot, and a completed submission for the funding record.
- **Production deploy.** Contained to a new folder. I test on a branch first and check the live site
  afterwards; if anything is wrong, deleting the folder reverts it.
- **The catalogue snapshot is from 12 Oct** and the live database has been flaky. The agent must say
  which catalogue version and date every price comes from, and must not present a stale price as today's.
  That honesty rule is written into the network, not left to the model.
- **A real model key is needed for the last page check.** Otari credits from registration solve it; until
  then I verify with the scripted model, which covers every other check.

## 8. Sources

- Rules: https://cognizant-agenticweb.devpost.com/rules
- Challenge page: https://cognizant-agenticweb.devpost.com/
- Spec (MVP Profile 0.3): https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md
- Conformance checks and their codes: `conformance/criteria.mjs` and `conformance/README.md` in that repo
- Contributed sites: https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md
- Announcement: https://www.cognizant.com/us/en/ai-lab/blog/open-agentic-web-challenge
- Catalogue distribution: https://medshub.tech/data/catalog/manifest.json (signed, 85,895 rows)
- MCP server: `apps/mcp-catalog/`, endpoint documented in `docs/MCP_CATALOG_SERVER.md` of the MedS Hub repo
