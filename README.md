# NewsLens — News & Misinformation Intelligence

![NewsLens project thumbnail](assets/thumbnails/newslens-linkedin.png)

**Beyond Headlines. Into Evidence.** | Developed by Ayush Bhushan

[Live demo](https://newslens-eta.vercel.app/) · [API health and demo catalog](https://newslens-eta.vercel.app/api/intelligence)

NewsLens is an evidence-first educational intelligence workspace. Its original dark editorial dashboard is inspired by media forensics and multi-pane verification tools without reproducing their proprietary designs. All sample stories are clearly labeled and no third-party database, secret, account subscription or paid AI API is needed.

## Functionality
- 20 navigable views, including the overview, news explorer, verification editor, source comparison, media lab, sentiment, trends, evidence explorer, personalized feed, research notes, activity, metrics, settings and methodology. Landing view is available at `/#landing`.
- Claim decomposition, sparse vector retrieval with NumPy-generated representations, primary-site citations, deliberately narrow assertion rules and abstention on unsupported text.
- Pixel-based image forensic diagnostics: recompression difference maps, image dimensions, mean absolute color error, high-difference pixel share, block-boundary ratio. Uploaded images remain in-browser.
- Actual trained English logistic-regression sentiment baseline; small synthetic data only.
- Lexical text comparison, fixture trends, personalized category ranking, local reports and downloads.
- Fixed public RSS endpoints with timeout and availability status; if unavailable, do not silently substitute fictional headlines.
- SQLite in-memory catalog populated from JSON; IndexedDB guest storage (localStorage fallback).
- Serverless Node 24 API with no external DB. Lightweight original HTML/CSS/JS frontend eliminates build dependencies.

## Screenshots
![Overview](assets/newslens-overview.jpg)
![Verification](assets/newslens-claims.jpg)
![Forensics](assets/newslens-forensics.jpg)

Screenshots captured from the live application during testing; the synthetic test image is clearly identified. The later revision tightened assertion rules and introduced RSS.

## Architecture
```mermaid
flowchart LR
 Browser[Browser workspace] --> API[Node Vercel function]
 API --> SQLite[In-memory SQLite seed catalog]
 API --> R[Assertion and vector retrieval engine]
 API --> RSS[Fixed RSS sources]
 Browser --> IDB[IndexedDB guest storage]
 Browser --> Canvas[Canvas forensic computations]
 Browser --> Model[Exported logistic regression]
 NumPy[Offline NumPy vectorization] --> R
```

### Verification workflow
Claim input → sentence split → cosine retrieval over generated vectors → conservative assertion matching → validate source provenance and display abstention/results. These stages are deterministic workflow steps, not LLM agents. Relevance is not calibrated factual confidence.

### Database
`database/seed.json` supplies nine synthetic news stories and four curated evidence records. `database/catalog.js` creates tables and indexed query fields at initialization. Browser guest state persists in IndexedDB. Server-side catalog is immutable and reconstructed on restart; no cross-user storage or account login.

### Training and evaluation
`ml/train_sentiment.py` trains CountVectorizer + logistic regression on 30 synthetic English snippets. Separate six-example synthetic holdout: accuracy 1.00, macro F1 1.00. This tiny benchmark is **not evidence of real-world quality**. No claim classifier or image manipulation model is represented as trained. See `docs/sentiment-evaluation.json`.
`ml/vectorize.py` generates normalized 17-dimensional evidence vectors using NumPy. The JS runtime computes cosine similarities. Four-record coverage is intentionally narrow.

## Run locally
Requires Node 24.x. No API keys and no external DB.
```sh
npm test
npm run check
npm start
```
Open http://localhost:3000. For training: Python with NumPy and scikit-learn, then `python ml/train_sentiment.py` and `python ml/vectorize.py`.

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/intelligence | Health and SQLite demo catalog |
| GET | /api/intelligence?mode=live | Fixed-source RSS metadata and availability |
| POST | /api/intelligence | JSON action: verify, sentiment or compare; text + other for comparison |

Input up to 12,000 characters; malformed input returns 400. Image upload is local only, JPEG/PNG/WebP up to 12 MB and 40 MP. No arbitrary URL fetch, no keys, text escaped in UI. Security audit is limited, not a production certification.

## Testing
Nine Node automated tests cover supported/contradicted/unknown/negated claims, related-word abstention, source links, comparison, recommendations, sentiment, SQLite and RSS parsing. JavaScript syntax check passes. Live browser smoke tested claim verification, heatmap and report reload persistence, and screenshots captured. Local Playwright executable was unavailable; script included for environments with installed Playwright Chromium.

## Deployment
Production Vercel Hobby project, no paid infrastructure provisioned. Source is deployable without a build step. Browser history is private to device; Vercel resource and network availability may vary. No OAuth, billing, persistent cloud DB, or large model hosting. Repository: [Codewizard1312/NewsLens](https://github.com/Codewizard1312/NewsLens).

## Remaining limitations
Real-world claims require general-purpose independently validated retrieval and inference, multilingual OCR/NLI, live feed breadth, fact-check API integration, publication-time verification and temporal claim reasoning. No validated video forensics, synthetic image classifier, EXIF parser, political framing analysis, live clusters, LLM RAG synthesis, autonomous multi-agent runtime, real authentication, PDF share links or full production security audit. Do not use this demo as a definitive truth or authenticity authority.
