# OptiLLM prompts

## Day 2 — Plain-English workload extraction

The backend prompt is stored in `server/src/server.ts` in the `systemPrompt` constant.

### Purpose
Convert a user's natural-language description of LLM usage into structured workload entries. This is the only Day 2 feature that calls an LLM. Cost calculations and recommendations must be deterministic application code.

### Safety and reliability choices
- JSON-object response mode is requested.
- The server validates every returned field and enum before sending it to the browser.
- Request input is limited to 5,000 characters.
- The AI request has a 20-second timeout.
- The API key stays in `server/.env`, never in frontend code.
- Invalid output, timeout, missing key, or provider errors return a clear message; manual entry remains available.
- Extracted values are marked in `inferredFields` for user review.
