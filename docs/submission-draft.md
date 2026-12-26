# Devpost submission draft — MedS Hub price checker

Site is live and passes conformance. Not submitted yet: it needs the two-minute video.
Deadline 11 Jan 2027, 18:00 Cairo.

## Project title

MedS Hub — a price you can check

## Tagline (one line)

An open agentic website over 85,895 Egyptian medicine records, where every price carries the
catalogue version, the date it was taken and its signature, and where the agent says what the
catalogue does not know.

## What it does

MedS Hub is a live catalogue of Egyptian medicines. This project turns it into an open agentic
website: a public page where a person or another AI agent can ask what a medicine costs, what its
recorded active ingredient is, what a company makes, and which records carry the same recorded
ingredient combination for less.

Three agents run in the visitor's browser on the visitor's own model key:

- a front agent that answers and carries the price-basis rules;
- a catalogue specialist that searches, reads a record and finds records with the same recorded
  ingredient;
- a provenance specialist whose only job is to explain where a price comes from and what it does
  not claim.

Four read-only site actions ground every answer in the catalogue: `search_medicines`,
`get_medicine`, `find_alternatives`, `get_catalog_status`. Nothing on the site can order, reserve
or pay, so a model cannot change the page or spend anything.

## Why it is not just a catalogue chatbot

A medicine price is a claim that can hurt someone if it is wrong. This entry is built around
that: the model never states a price it did not receive from the site's own code, and every
answer carries the basis with it.

- The catalogue is published as a **signed distribution**: an Ed25519-signed manifest with a
  SHA-256 per part, 85,895 records in five parts.
- Every answer names the **catalogue version, the date the prices were taken, and the signature**.
- Every answer says the price is **indicative, not an official Authority price**, and that
  **pack size is not recorded**, so it is not a per-box or per-tablet comparison.
- Every record says whether it is **backed by a verified dataset**, and whether it is a medicine,
  a cosmetic or a fragrance at all.
- The provenance agent is instructed in these words: a signature proves where a record came from,
  not when its price was last true.

The catalogue's own gaps are reported, not smoothed over: an active ingredient is recorded on only
24,126 of 85,895 records, so equivalents exist for less than a third of it and the agent says so.
A placeholder value that had been recorded as an ingredient on 8,469 records is treated as "not
recorded", because otherwise every placeholder record looked like an equivalent of every other.

## How it uses the open agentic web specification

- `agent-manifest.json` with the network, the front agent, the default and BYOK router, the peer
  policy and the action module.
- A resolved, data-only network definition in JSON (`meds_hub_catalog.network.json`), built from a
  HOCON source of truth by the build, with no coded tools.
- The reference browser runtime, copied unchanged: the network runs in the visitor's browser, on
  the visitor's key, with no server-side agent runtime.
- BYOK through an OpenAI-compatible router, with Otari as the default; the visitor's key never
  reaches the site.
- Public artifacts served with CORS so any other agentic site can load this network by URL.
- No partner sites and no writes in this version, so the entry adds no cross-origin contact and no
  irreversible action to the surface.

## The agent index

The page and the agents read a compact index built from the signed distribution: the fields an
agent actually needs, 85,895 rows, 11.5 MB raw and about 1.6 MB compressed. The app's own search
downloads 34 MB of snapshot parts today, so the agent path is also the cheapest way to read the
catalogue, and the same index is a small fix for the site's bandwidth bill.

## What is open

The agent index builder, the network, the site actions, the page and the tests are open source
(Apache-2.0) at https://github.com/minasami/cognizant-agentic-web. The catalogue distribution it reads is already public and signed.

## Links

- Site: https://minasami.github.io/cognizant-agentic-web/
- Agent manifest: https://minasami.github.io/cognizant-agentic-web/agent-manifest.json
- Network: https://minasami.github.io/cognizant-agentic-web/meds_hub_catalog.network.json
- Catalogue distribution: https://medshub.tech/data/catalog/manifest.json
- Repository: https://github.com/minasami/cognizant-agentic-web (Apache-2.0)
- Video: (to record)

## Built with

JavaScript, the Open Agentic Web MVP Profile 0.3, the reference browser runtime, Node 22 for the
build and the tests, the MedS Hub catalogue API and its signed distribution, GitHub Pages hosting.

## What it does not do

No stock or availability, no pharmacy locator, no ordering or payment, no interaction checking
yet, and no dosing advice. It is not a substitute for a pharmacist, and the agents say so.
