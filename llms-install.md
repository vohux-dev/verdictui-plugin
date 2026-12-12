# VerdictUI MCP Installation Guide for AI Agents (`llms-install.md`)

VerdictUI is a native macOS 13+ Universal Binary (`verdictui`) providing deterministic UI verification across SwiftUI, AppKit, live macOS Accessibility/Vision, iOS/visionOS Simulators, and Chrome web sessions via 35 stdio MCP tools.

## Step 1: Ensure `verdictui` Is Installed on macOS
Download the Apple-notarized Universal archive (`arm64` + `x86_64`): https://downloads.vohux.com/verdictui/verdictui-1.9.0-macos-universal.zip
Start a 15-day free trial or subscribe at `https://vohux.com/verdictui` (Developer: `$12/mo` or `$99/yr` for 3 Macs + 24h CI leases; Team: `$39/mo` or `$349/yr` for 5 seats / 15 Macs), then activate:
```sh
verdictui licence activate <YOUR_LICENCE_KEY>
verdictui plugin install --all
```

## Step 2: Register MCP Server (`verdictui mcp`)
```json
{
  "mcpServers": {
    "verdictui": {
      "command": "verdictui",
      "args": ["mcp"]
    }
  }
}
```
