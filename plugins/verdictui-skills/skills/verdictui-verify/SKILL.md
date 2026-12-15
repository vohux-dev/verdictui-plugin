---
name: verdictui-verify
description: Verify, inspect, and drive SwiftUI, AppKit, live macOS apps, iOS/visionOS simulators, desktop apps, and web pages deterministically with the VerdictUI CLI — replacing screenshot-wait-click loops with settled semantic trees and atomic act-and-observe verdicts.
---

# VerdictUI — Agent Verification Skill

Use VerdictUI whenever building, auditing, debugging, or testing **SwiftUI**, **AppKit**, **running macOS applications**, **iOS/visionOS simulators**, **desktop/CLI apps**, or **web applications**.

## Quick Setup

- Activate a 15-day free trial or Polar.sh key in `VerdictUI.app`'s Setup Wizard from https://vohux.com/verdictui, or run `verdictui licence status`.
- Run project-declared UI gates: `verdictui check` (reads `.verdictui/checks.json`).
- Scaffold `.verdictui/checks.json` automatically: `verdictui init`.
- Discover uncovered SwiftUI/AppKit views: `verdictui discover Sources --uncovered --summary`.

## CLI Workflows

### 1. Project Checks & 4-Viewport Light/Dark Matrix
- `verdictui check` — run `.verdictui/checks.json` across SwiftUI, AppKit, Live, Desktop, Simulator, Web URLs, and `command_output` CLI checks.
- `verdictui check --matrix` — run the 4-viewport Light/Dark matrix across declared web/app surfaces.
- `verdictui check --matrix --matrix-preset reduced-motion` — verify `prefers-reduced-motion` compliance.

### 2. Multi-Step Flows & Offline OAuth Testing
- `verdictui flow run` — run multi-step end-to-end verification flows defined in `.verdictui/flows/`.
- `verdictui oauth mock` — start a local loopback OAuth 2.0 + PKCE + OIDC mock Identity Provider for deterministic offline UI & integration testing.

### 3. Baselines & Layout Rules
- `verdictui baseline <name> --update --accept` — update committed structural baselines after intentional UI changes.
- All layout/accessibility checks emit structured `Verdict` JSON citing node IDs and rule names (`sibling-overlap`, `content-overlap`, `clipped-content`, `offscreen`, `truncation`, `low-contrast`, `tap-target`, `zero-size`, `misalignment`, `inconsistent-spacing`, `excessive-wrap`, `duplicate-probe-id`).
