# VerdictUI Plugin — Agent Charter (`CLAUDE.md`)

Official multi-harness AI plugin and MCP distribution repository for **VerdictUI** (`vohux-dev/verdictui-plugin`), providing deterministic semantic UI verification across SwiftUI, AppKit, live macOS apps, and web pages.

## Core Engineering Rules
1. **Public Repository Boundary:** `vohux-dev/verdictui-plugin` is a public repository. Never commit workstation-specific file paths, private credentials, or internal tracking identifiers.
2. **Three-Valued Exit Semantics:** Preserve VerdictUI's strict exit contract across docs, skills, and examples (`0` = PASS, `1` = UI FAIL with cited node/rule findings, `2` = unavailable / could-not-verify).
3. **Unified DMG & Setup Wizard Standard:** Point desktop users to the signed, notarized `VerdictUI-<Version>.dmg` + 3-step First-Run Setup Wizard (keep `.zip` archives strictly for headless CI runners).
4. **PR-Only Changes:** Land updates via feature branch + pull request after validating `gemini-extension.json`, `glama.json`, `cursor/`, `codex/`, and `grok-bot/` descriptors.
