# Explain pipeline endpoint

Session: `ahp-session:/e926d06a-acfb-46a6-8308-d616bc58ac0b`

## Turn 1

**User**

What is this doing:

```python
@app.post("/api/run_pipeline")
```

`@/home/elianna/adaptive/backend/main.py` (line 138)

**Assistant**

I’m checking the route definition and the surrounding handler so I can explain both what the endpoint accepts and what it triggers.

The endpoint fetches an article, extracts its text, sends that text through the claim extractor, and returns both.

`@app.post("/api/run_pipeline")` registers a FastAPI endpoint that runs when the server receives a `POST` request at `/api/run_pipeline`. It accepts a URL in JSON, loads the page using Playwright, extracts text with `trafilatura`, sends it to the claim-extraction model, and returns claims and article text.

One issue: the function says it returns `EvidenceFinderResponse`, whose fields are `claim_evidence` and `article`, but it actually returns `claims` and `text`. The newer `/api/run_evidence_pipeline` appears to be the complete, properly structured pipeline.

## Turn 2

**User**

why add an api endpoint

`@/home/elianna/adaptive/backend/main.py` (line 138)

**Assistant**

An API endpoint is added so another program—usually the frontend—can request this pipeline over HTTP.

The frontend can send a `POST` request to `/api/run_pipeline` with a URL. The backend then opens the URL, extracts the article text, runs claim extraction, and returns JSON. This keeps browser/UI code separate from backend processing and lets other clients call the same functionality.

The endpoint may be an older or experimental version, since the project also has a more complete `/api/run_evidence_pipeline` endpoint.
