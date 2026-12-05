# VerdictUI MCP Installation Guide for AI Agents (`llms-install.md`)

VerdictUI is a native macOS 13+ Universal Binary (`verdictui`) providing deterministic UI verification across SwiftUI, AppKit, live macOS Accessibility/Vision, and Chrome web sessions via 30 stdio MCP tools.

## Step 1: Ensure `verdictui` Is Installed on macOS
Download the Apple-notarized Universal archive (`arm64` + `x86_64`): https://downloads.vohux.com/verdictui/verdictui-1.4.0-macos-universal.zip
Start a 15-day trial or activate an existing subscription key (`https://vohux.com/verdictui`):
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
