---
name: verdictui-verify
description: Verify, inspect, and drive SwiftUI, AppKit, live macOS apps, iOS/visionOS simulators, desktop apps, and web pages deterministically with VerdictUI's 36 MCP tools and CLI — replacing screenshot-wait-click loops with settled semantic trees and atomic act-and-observe verdicts.
---

# VerdictUI — Agent Verification Skill

Use VerdictUI whenever building, auditing, debugging, or testing **SwiftUI**, **AppKit**, **running macOS applications**, **iOS/visionOS simulators**, **desktop/CLI apps**, or **web applications**.

## Quick Setup

- Activate a 15-day free trial or Polar.sh key in `VerdictUI.app`'s Setup Wizard from https://vohux.com/verdictui, or run `verdictui licence status`.
- Run project-declared UI gates: `verdictui check` (reads `.verdictui/checks.json`).
- Scaffold `.verdictui/checks.json` automatically: `verdictui init`.
- Discover uncovered SwiftUI/AppKit views: `verdictui discover Sources --uncovered --summary`.

## Choosing the Right Surface (36 MCP Tools)

### 1. In-Process SwiftUI Scenarios (`VerdictUIProbe`)
Fastest loop (~40–50 ms, windowless, deterministic virtual-clock settle):
- `list_scenarios` — list registered scenarios.
- `render(scenario, pixels?)` — emit settled `SemanticNode` tree.
- `focus(scenario, node_path)` — inspect a single subtree.
- `actions(scenario)` — list actionable probes and accepted verbs (`tap`, `toggle`, `setText`, `setSlider`).
- `act(scenario, action, probe, text?, value?, include_tree?)` — atomic act + settle + `TreeDelta` + `Verdict`.
- `verify(scenario, baseline?, cross_validate?)` — run all layout/accessibility rules (`sibling-overlap`, `content-overlap`, `clipped-content`, `offscreen`, `truncation`, `low-contrast`, `tap-target`, `zero-size`, `misalignment`, `inconsistent-spacing`, `excessive-wrap`, `duplicate-probe-id`).
- `sweep(scenario, variants?)` — verify across Dynamic Type, Light/Dark scheme, and locale matrices.
- `baseline_diff(scenario)` — inspect structural drift against committed baselines (`baseline_accept` is intentionally CLI-only via `verdictui baseline <name> --update --accept`).
- `visualize(scenario | pid | app | profile, pixels?, surface?)` — render an SVG wireframe from any semantic tree.

### 2. Headless AppKit & SwiftUI Subject Runners (`VerdictUIAppKit`)
- `judge_appkit(runner, subject?, include_tree?, act?, deny_system_access?)` — render and judge AppKit/SwiftUI views headlessly; pass `deny_system_access: true` if a view reads Keychain or network on appear.

### 3. Live Running macOS Applications (`VerdictUIWitness` — Zero Code Changes)
- `live_inspect(pid | app, surface?)` — read Accessibility tree (`window:0`, `toolbar:0`, `menubar`, `extras`).
- `live_verify(pid | app, surface?, expect_text?)` — lint live geometry and assert visible text.
- `live_query(pid | app, target, surface?, navigate?, navigate_surface?, timeout?)` — read rows of a named table/outline/list after optional tab navigation.
- `live_act(pid | app, path, action, value?, expect_text?, timeout?, detail?, max_findings?)` — act without stealing focus or moving the user's cursor; **always supply `expect_text`** (`live-outcome-unasserted` fails bare acts by design).
- `live_capture(pid | app, surface?, output_path?, baseline_path?, timeout?, ocr?)` — single-window PNG capture, optional `PixelDiff`, and optional Apple Vision OCR text extraction (`ocr: true`).
- `live_vision_inspect(pid | app, surface?, include_rectangles?, timeout?)` & `live_vision_act(...)` — Apple Vision OCR + coordinate-fenced input for custom `<canvas>`, Metal, or VDI windows lacking AX trees.
- `live_script(script, language?, pid?, app?, surface?, expect_text?, allow_menu_activate?, timeout?)` — secret-scrubbed AppleScript/JXA with lock-screen and open-menu guards.

### 4. Web & Browser Automation (`VerdictUIWeb` — Isolated Warm CDP Profiles)
- `judge_web(runner, subject)` — judge an observed DOM tree from a project runner.
- `web_list()` / `web_open(url, profile?)` / `web_close(profile?)` — manage isolated headless browser profiles.
- `web_render(profile?)` / `web_verify(profile?, expect_text?)` — inspect and lint live DOM layout, computed styles, tap targets, and contrast.
- `web_act(profile?, action, node?, text?, credential?, key?, modifiers?, expect_text?)` — trusted CDP click/type/key/submit + settled diff; use `action: "credential"` for secrets so passwords never enter prompts or logs.
- `web_upload(profile?, node, files, expect_text?)` & `web_download(profile?, node?, url?, output_dir?, timeout?)` — safe file upload and SHA-256 verified downloads.
- `web_eval(profile?, expression, node?)` — Promise-aware JS evaluation with 256 KB cap and secret redaction.
- `web_capture(profile?, node?, output_path?, baseline_path?)` — viewport/element PNG + `<canvas>` blank-check + `PixelDiff`.
- `web_handoff(profile?, url?, cdp_url?, expect_text?, expect_url?, timeout?, keep_headed?)` — hand off CAPTCHA/Passkey/SSO gates to a visible window and resume warm headless automation once met.

### 5. iOS / iPadOS / visionOS Simulators (`SimulatorRuntime` — No TCC Prompts)
- `simulator_list()` — list booted CoreSimulator devices (`xcrun simctl list devices booted -j`).
- `simulator_render(device?, bundle_id?, appearance?, content_size?)` — capture simulator framebuffer and emit Vision + `ColorSampler` semantic tree.
- `simulator_verify(device?, bundle_id?, appearance?, content_size?, expect_text?)` — judge simulator layout, tap targets, WCAG AA contrast, and `expect_text`.
- `simulator_act(device?, bundle_id?, action, value?, x?, y?, end_x?, end_y?, expect_text?)` — perform `tap`/`swipe`/`scroll`/`appearance`/`content_size` and observe `TreeDiff` + `Verdict`.

### 6. Project Checks, Flows & 4-Viewport Light/Dark Matrix
- `check_project(root?, filter?, matrix?, matrix_preset?, format?)` — run `.verdictui/checks.json` across SwiftUI, AppKit, Live, Desktop, Simulator, Web URLs, and `command_output` CLI checks with optional 4-viewport Light/Dark or `reduced-motion` matrix.
- `flow_run(root?, name?, all_surfaces?, format?)` — run multi-step end-to-end verification flows defined in `.verdictui/flows/`.
