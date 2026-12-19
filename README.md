# VerdictUI — Universal UI Verification Plugin (36 MCP Tools)

<p align="center">
  <img src="assets/icon-400.png" width="128" height="128" alt="VerdictUI Icon" />
</p>

<p align="center">
  <a href="https://vohux.com/verdictui">
    <img src="https://img.shields.io/badge/Verified_by-VerdictUI-C9A84C?style=flat-square" alt="Verified by VerdictUI" />
  </a>
  <a href="https://github.com/vohux-dev/verdictui-action">
    <img src="https://img.shields.io/badge/GitHub_Action-vohux--dev%2Fverdictui--action%40v1-2088FF?style=flat-square&logo=githubactions&logoColor=white" alt="VerdictUI GitHub Action" />
  </a>
</p>

<p align="center">
  <a href="https://glama.ai/mcp/servers/vohux-dev/verdictui-plugin">
    <img width="380" height="200" src="https://glama.ai/mcp/servers/vohux-dev/verdictui-plugin/badges/score.svg" alt="VerdictUI MCP server" />
  </a>
</p>

**VerdictUI** replaces slow, lossy `screenshot -> wait -> click -> confirm` loops with **in-process SwiftUI layout instrumentation, virtual-clock settling, headless AppKit/SwiftUI runners, live macOS Accessibility + Apple Vision OCR driving, and isolated CDP headless browsers**—all returning machine-readable `PASS`/`FAIL` verdicts with cited evidence.

- **Website & 15-Day Free Trial:** [https://vohux.com/verdictui](https://vohux.com/verdictui)
- **Public Pricing (Polar.sh Subscriptions, 15-Day Free Trial):** Developer `$12/mo` or `$99/yr` (3 Macs + 24h CI leases) · Team `$39/mo` or `$349/yr` (5 seats / 15 Macs)
- **Platform:** macOS 13+ (Apple Silicon & Intel Universal, Apple-notarized Developer ID `P6R899T379`)
- **Zero-Friction Bootstrap:** On first MCP connection on macOS, `scripts/verdictui-mcp.sh` automatically downloads, SHA-256 verifies, and Apple-codesign-verifies the official notarized `verdictui` binary from `downloads.vohux.com` if not already installed.

---

## One-Step Installation Across Every AI App & IDE

### Claude Code
```bash
/plugin install verdictui --marketplace vohux-dev/verdictui-plugin
```
*(Or add the marketplace first: `/plugin marketplace add vohux-dev/verdictui-plugin`)*

### Claude Desktop (One-Click `.mcpb` Extension)
Download **[`verdictui-1.5.0.mcpb`](https://github.com/vohux-dev/verdictui-plugin/releases/download/v1.5.0/verdictui-1.5.0.mcpb)** and open it in **Claude Desktop -> Settings -> Extensions**.

### Cursor
Install **VerdictUI** from the Cursor Marketplace, or clone into `~/.cursor/plugins/verdictui` / run:
```bash
verdictui plugin install --target cursor
```

### Google Antigravity
Install from the Antigravity Plugin Manager (`https://github.com/vohux-dev/verdictui-plugin`), or run:
```bash
verdictui plugin install --target antigravity
```

### Gemini CLI
```bash
gemini extensions install https://github.com/vohux-dev/verdictui-plugin
```

### VS Code & GitHub Copilot
Install **`com.vohux/verdictui`** from the VS Code MCP Gallery (`vscode:mcp/by-name/com.vohux/verdictui`), or run:
```bash
verdictui plugin install --target vscode
```

### OpenAI Codex, Windsurf, Zed, Kimi CLI, Cline & Universal Agent Skills (`skills.sh`)
```bash
# Install the Agent Skill across 35+ coding agents (Codex, Cursor, Cline, Windsurf, Roo, Kimi, Devin):
npx skills add vohux-dev/verdictui-plugin

# Or configure every installed agent harness in one command with the VerdictUI CLI:
verdictui plugin install --all
```

### Standard MCP (`mcp.json` / `npx`)
```json
{
  "mcpServers": {
    "verdictui": {
      "command": "npx",
      "args": ["-y", "github:vohux-dev/verdictui-plugin"]
    }
  }
}
```

---

## GitHub Actions CI (`vohux-dev/verdictui-action@v1`)

Gate every pull request on deterministic SwiftUI, AppKit, Live macOS AX, and Web UI verification with **[`vohux-dev/verdictui-action`](https://github.com/vohux-dev/verdictui-action)** — zero pixel flake, automatic Universal macOS CLI tool-caching, ephemeral 24-hour CI leases (never consuming developer Mac slots), and rich `$GITHUB_STEP_SUMMARY` reports:

```yaml
name: UI Verification

on:
  pull_request:
  push:
    branches: [main]

jobs:
  verdictui:
    runs-on: macos-15
    steps:
      - uses: actions/checkout@v4

      - name: Verify UI with VerdictUI
        uses: vohux-dev/verdictui-action@v1
        with:
          licence-key: ${{ secrets.VERDICTUI_LICENSE_KEY }}
          args: check
```

Add the **Verified by VerdictUI** badge to your repository's `README.md`:

```markdown
[![Verified by VerdictUI](https://img.shields.io/badge/Verified_by-VerdictUI-C9A84C?style=flat-square)](https://vohux.com/verdictui)
```

---

## Pricing & Licence Activation (15-Day Free Trial)

VerdictUI is licensed via **Polar.sh** (`vohux-inc`) with a **15-day free trial** on every plan:

- **Developer:** `$12/month` or `$99/year` — up to 3 Macs + ephemeral 24-hour CI runner leases (`verdictui licence activate`).
- **Team:** `$39/month` or `$349/year` — 5 seats / up to 15 Macs + ephemeral 24-hour CI runner leases.

Start a 15-day free trial or subscribe at **[https://vohux.com/verdictui](https://vohux.com/verdictui)**, then activate once per Mac:

```bash
verdictui licence activate <YOUR-LICENSE-KEY>
```

Or pass `VERDICTUI_LICENSE_KEY` in your MCP environment / CI secrets.

---

## Tools

VerdictUI serves **36 deterministic MCP tools** in six groups.

### 1. In-Process SwiftUI Scenarios (`VerdictUIProbe`)
- `list_scenarios` — List registered SwiftUI scenarios in the current project or runner.
- `render` — Render a SwiftUI scenario headlessly and return its settled semantic tree.
- `focus` — Return the semantic subtree rooted at a specific `node_path`.
- `actions` — List interactive probes and accepted action verbs (`tap`, `toggle`, `setText`, `setSlider`).
- `act` — Perform an in-process action, settle the virtual clock, and return `TreeDelta` + `Verdict`.
- `verify` — Judge a SwiftUI scenario against layout/accessibility rules (`sibling-overlap`, `content-overlap`, `clipped-content`, `offscreen`, `tap-target`, `truncation`, `low-contrast`, `zero-size`), optional baselines, and external AX cross-validation.
- `sweep` — Verify a scenario across Dynamic Type, Light/Dark color schemes, and locale matrices.
- `baseline_diff` — Report structural drift against committed scenario baselines.
- `visualize` — Render an SVG wireframe from any SwiftUI, AppKit, live-AX, or web semantic tree.

### 2. Headless AppKit & SwiftUI Runners (`VerdictUIAppKit`)
- `judge_appkit` — Render and judge AppKit/SwiftUI subjects headlessly, with optional `--witness` acting and `deny_system_access` sandboxing.

### 3. Live Running macOS Applications (`VerdictUIWitness` — Zero Code Changes)
- `live_inspect` — Read the live Accessibility tree (`window:0`, `toolbar:0`, `menubar`, `extras`) of any running macOS app by `pid` or `.app` bundle.
- `live_verify` — Lint live window geometry and assert expected visible text (`expect_text`).
- `live_query` — Navigate tabs/sidebars and extract structured rows from a live `NSTableView` / `NSOutlineView` / SwiftUI `List`.
- `live_act` — Deliver background-targeted clicks, presses, typing, keys, scrolling, and value writes without stealing focus or moving the user's cursor, asserting settled outcomes.
- `live_capture` — Capture a single application window to PNG (never full-screen) with optional `PixelDiff` baseline comparison.
- `live_vision_inspect` — Synthesize a semantic tree via Apple Vision OCR and rectangle detection for custom `<canvas>`, Metal, Electron, or Citrix/Epic VDI windows.
- `live_vision_act` — Coordinate-fenced click/type/scroll driving guided by live Apple Vision OCR text targets.
- `live_script` — Execute secret-scrubbed AppleScript or JXA with `NSMenu` tracking and macOS lock-screen safety guards.

### 4. Web & Browser Verification (`VerdictUIWeb` — Isolated Warm CDP Profiles)
- `judge_web` — Judge an observed DOM tree produced by a project web runner.
- `web_list` — List warm browser profiles owned by the current MCP session.
- `web_open` — Open an HTTP/HTTPS/file URL in an isolated headless Chromium profile.
- `web_render` — Extract the live rendered DOM and computed layout box model as a `SemanticNode` tree.
- `web_verify` — Lint web layout, tap targets, contrast, overflow, and required visible text.
- `web_act` — Send trusted CDP click/type/key/submit input (with vault-backed `action: "credential"` secret injection that never echoes secrets) and return the settled diff + verdict.
- `web_upload` — Attach local files to `<input type="file">` with path-traversal and credential-file guards.
- `web_download` — Trigger and verify browser downloads with byte-count and SHA-256 receipts.
- `web_eval` — Evaluate Promise-aware JavaScript (`Runtime.evaluate` or node-scoped `el`) with secret redaction.
- `web_capture` — Capture viewport or element PNG screenshots, inspect `<canvas>` blankness, and run `PixelDiff` comparisons.
- `web_handoff` — Hand off CAPTCHA, Turnstile, Passkey/WebAuthn, or SSO gates to a visible window (or loopback CDP port) and resume headless operation once met.
- `web_close` — Close an owned browser session and release its profile lock.

### 5. Simulator Verification
- `simulator_list` — List booted simulator devices.
- `simulator_render` — Capture a simulator screen and build a semantic tree using OCR.
- `simulator_verify` — Check layout, visible text and contrast on a simulator screen.
- `simulator_act` — Perform an action on the simulator and inspect the resulting changes.

### 6. Project Checks and Flows
- `check_project` — Run the checks declared in `.verdictui/checks.json` with optional filters and matrices.
- `flow_run` — Replay a multi-step UI journey from a file, inline JSON or a named flow.

---

## Glama MCP Server Listing

Browse VerdictUI's 36 tools, inspect schemas, check its quality score, or test the server online via [MCP Inspector](https://glama.ai/mcp/inspector) on our **[Glama MCP Server Listing](https://glama.ai/mcp/servers/vohux-dev/verdictui-plugin)**.

---

## License

Vohux Inc. licenses only the plugin manifests, skills and launcher scripts listed in [LICENSE](LICENSE) under Apache-2.0. The VerdictUI app, native CLI and native MCP server remain [proprietary](https://vohux.com/terms). All other files retain their existing terms.
