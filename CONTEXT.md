# AI Blackbox Debugger

A browser-based bug flight recorder and evidence exporter for developers and QA. It silently captures recent page activity, protects sensitive information, and packages actionable debugging reports.

## Language

**Flight Recorder**:
A per-tab rolling buffer that continuously records recent browser activity in the background.
_Avoid_: logger, tracker

**Timeline Event**:
A single recorded occurrence inside a Flight Recorder, categorized as `console`, `error`, `network`, `action`, or `navigation`.
_Avoid_: log item, entry

**Capture**:
A frozen set of Timeline Events extracted from a Flight Recorder at a point in time, paired with an Environment Snapshot, Redaction Summary, and trigger (`manual`, `shortcut`, or `auto`).
_Avoid_: bug bundle, dump, snapshot

**Monitored Origin**:
A web origin explicitly permitted by the user for the Flight Recorder to run on.
_Avoid_: allowed site, whitelist

**Redaction Rule**:
A rule that masks sensitive values in headers, payloads, query strings, or text before data enters the Flight Recorder.
_Avoid_: filter, sanitizer

**Triage Report**:
An AI-generated assessment of root cause, scope, and suggested fixes produced from a masked Capture.
_Avoid_: AI summary, diagnosis
