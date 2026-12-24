# Opt-In Monitored Origins via Dynamic `chrome.scripting` Registration

Status: accepted

Rather than statically injecting a `MAIN` world monkey-patch on `<all_urls>`, the extension starts with only `localhost` and `127.0.0.1` as Monitored Origins and dynamically registers `MAIN` and `ISOLATED` scripts with `allFrames: false` via `chrome.scripting.registerContentScripts`. Non-monitored websites receive zero injected code and zero runtime overhead.

## Consequences

- Users must click "Enable on this site" (triggering `chrome.permissions.request`) to monitor staging or production origins.
- Sensitive sites such as banking or email are never touched unless explicitly opted in.
