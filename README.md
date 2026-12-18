# Combined clinical reference (prototype)

An app-style reference that merges pre-hospital and hospital guidance for the same condition into one screen, in the layout of an ambulance clinical guidelines app.

> **Design prototype only, not for clinical use.** Content is paraphrased from public guidelines and must be checked against the current published versions before any real use.

## Pages

| Page | Sources |
|---|---|
| [Anaphylaxis and allergy](guidelines/anaphylaxis.html) | [SA Ambulance Service CPG-004-P](https://clinical.saambulance.sa.gov.au/tabs/home/medical/page/anaphylaxis-and-allergy-p) (v4.2, Nov 2021) · [NSW ACI Adult ECAT A1.1](https://aci.health.nsw.gov.au/ecat/adult/anaphylaxis-allergic-reactions) (Oct 2026) |

## How each page works

- **Setting switch:** Both / Pre-hospital / Hospital. Steps from the other setting fade back.
- **Source tags:** blue = pre-hospital source, purple = hospital source, untagged = both agree.
- **Tabs:** Guideline, Principle, Red flags.
- **Bottom bar:** Medicines (merged table), Calculators (weight-based doses), Sources (links and differences).

## Viewing it

Each page is a single self-contained HTML file. Open `index.html` in a browser, or turn on GitHub Pages (Settings → Pages → Deploy from branch → `main`, folder `/ (root)`) to get a test link.

## Adding a guideline

1. Copy `guidelines/anaphylaxis.html` to a new file in `guidelines/`.
2. Replace the `guide`, `prin`, `flags`, `meds` and `tools` content in its script.
3. Add a card for it in `index.html` and a row in the table above.
