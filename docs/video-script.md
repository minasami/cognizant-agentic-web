# The two-minute video: script and shot list

Rules: under two minutes, shows the site running in a real browser, and **Mena explains it in
his own voice, in English**. No music, no third-party logos or trademarks. The video must be
public on YouTube, and the link goes in the submission form.

Record the screen at 1080p, browser at about 1280 wide, one continuous take if possible. Do a
dry run first without recording. Read the words roughly as written; it should sound like him,
not like a script.

Before recording: open https://minasami.github.io/cognizant-agentic-web/ , add the Otari key in ⚙ AI model settings,
and send one message so the chat is warm. Then reload, so the recording starts on a clean page.

| Time | On screen | What he says |
| --- | --- | --- |
| 0:00 | The page, top | "In Egypt the same box of medicine can cost 45 pounds at one pharmacy and 300 at another. People ask an AI assistant which price is real, and the assistant makes one up." |
| 0:12 | Scroll to the search box | "This is MedS Hub: 85,895 Egyptian medicines with the catalogue's own prices. I built an open agentic website on top of it, so a person or another AI agent can check a price and see where it came from." |
| 0:22 | Type "panadol extra", press Check | "Every price here comes from a catalogue record, not from a language model. And every answer carries its provenance: the catalogue version, the date the prices were taken, and the signature of that catalogue." |
| 0:35 | Point at the "Where this comes from" panel | "Look at what it refuses to claim. It is an indicative price, not the official Authority price. Pack size is not recorded, so this is not a per-box comparison. That distinction is the whole entry." |
| 0:50 | Scroll to the assistant, open ⚙ AI model settings | "The assistant runs in your browser, on your own key. The site never pays for the model calls and never sees the key." |
| 1:00 | Ask: "How much does Panadol Extra cost?" | (let it answer) "It gives the price, and it gives the basis with it: indicative, taken on the twelfth of October, catalogue version, signature." |
| 1:10 | Ask: "Find a cheaper one with the same active ingredient." | "Abimol Extra, nine pounds, the same recorded combination of caffeine and paracetamol." |
| 1:20 | Point at the caveat in the answer | "It matches only on the recorded active ingredient. Strength and form are not compared, and I would rather it say that than pretend two medicines are interchangeable." |
| 1:30 | New tab: /agent-manifest.json, then /meds_hub_catalog.network.json (both on minasami.github.io/cognizant-agentic-web/) | "The whole network is public data. Any other agentic website can load this network and run it in the visitor's browser, on the visitor's key. No server of mine, no lock-in." |
| 1:45 | Back to the page | "A signature proves where a record came from, not when its price was last true. That is why the date is on every single answer. It is open source on GitHub, over 85,895 records, on MedS Hub." |
| 1:55 | Stop | (end) |

## What to say if a step misbehaves

Do not restart the whole take for a slow answer. Keep talking; the judges care that it runs
and that he understands it. If the model key fails mid-take, say so plainly and continue with
the page's own search, which needs no key.

## After recording

- Upload to YouTube, public, title "MedS Hub — a price you can check (Open Agentic Web Challenge)".
- Put the link in the submission form, in the video field.
- Send me the link; I will check it plays for a signed-out viewer and that the description and
  the submission text agree.
