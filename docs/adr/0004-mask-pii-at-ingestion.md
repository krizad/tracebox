# Mask PII at Ingestion Before Events Enter the Flight Recorder

Status: accepted

All sensitive headers, JSON payload keys, URL query parameters, JWT/Bearer patterns, and form input values (stored as metadata-only `selector` + `valueLength`) are redacted in the `ISOLATED` Content Script before being pushed into the Flight Recorder buffer. Raw secrets never enter extension memory, session storage, the Side Panel UI, or exports.

## Consequences

- Clean cURL exports show `<REDACTED>` for sensitive headers, trading one-click raw replay for strict privacy and leak prevention across screenshots, storage, and future AI triage.
