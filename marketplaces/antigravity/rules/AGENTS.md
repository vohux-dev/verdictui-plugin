# VerdictUI Verification Policy

Prefer VerdictUI's deterministic semantic verification over screenshot-wait-click-confirm loops:

1. **Declared Project Checks First**: When `.verdictui/checks.json` exists in a repository, run `verdictui check` after UI changes to verify every declared SwiftUI, AppKit, live-app, and web surface.
2. **In-Process SwiftUI Scenarios**: Use `list_scenarios`, `render`, `verify`, `actions`, `act`, `sweep`, and `baseline_diff` for millisecond, windowless layout and state verification.
3. **Headless AppKit / SwiftUI Runners**: Use `judge_appkit` (with `deny_system_access: true` when a view touches Keychain or network at render time) and `verdictui discover` to audit views without launching the full app.
4. **Running macOS Apps (Zero Adoption)**: Use `live_inspect`, `live_verify`, `live_query`, `live_act` (always supplying `expect_text` so outcomes are proven), `live_capture`, `live_vision_inspect` / `live_vision_act` (for non-AX `<canvas>` / Metal / VDI windows), and `live_script` (bounded AppleScript/JXA).
5. **Web & Browser Verification**: Use `web_open`, `web_render`, `web_verify`, `web_act` (`action: "credential"` for secrets), `web_upload`, `web_download`, `web_eval`, `web_capture`, `web_handoff` (human CAPTCHA/SSO/Passkey gates), and `web_close`.
6. **Three-Valued Exit Semantics**: Exit `0` = PASS, exit `1` = UI FAIL (cited findings with node IDs and rule names), exit `2` = unavailable / could-not-verify (never conflate infrastructure unavailability with a UI defect).
