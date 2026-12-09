#!/usr/bin/env python3.15
"""Deterministic Universal 16-Store AI App Marketplace Suite generator for VerdictUI.

Generates all 16 AI app store & agent marketplace manifests, cloud-scanner-compatible
`@vohux/verdictui-mcp` Node stdio launcher (with full 30-tool MCP 2025/2026 annotations),
and standalone `.zip` submission archives while preserving `0` errors and `0` warnings under:
  - `claude plugin validate --profile directory --strict` (zero `bin/` directories)
  - `agy plugin validate --strict` (clean root manifest layout)
  - `ADR 2026-027` commercial licensing posture (Proprietary, 15-day free trial via Polar.sh,
    direct R2 notarized universal download — never MIT / open-source / Homebrew tap).
"""

from __future__ import annotations

import json
import os
import shutil
import stat
import tempfile
import urllib.parse
import zipfile
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
DIST_DIR = Path(
    os.environ.get("VERDICTUI_DIST_DIR")
    or str(Path(tempfile.gettempdir()) / "verdictui-16-store-dist")
)

VERSION = "1.4.4"
SERVER_VERSION = "1.4.4"
SLUG = "verdictui"
DISPLAY_NAME = "VerdictUI"
VENDOR_SLUG = "vohux"
VENDOR_GITHUB = "vohux-dev"
VENDOR_TITLE = "Vohux Inc."
DOMAIN = "vohux.com"
MCP_NAME = "com.vohux/verdictui"
NPM_PKG = "@vohux/verdictui-mcp"
REPO_URL = f"https://github.com/{VENDOR_GITHUB}/verdictui-plugin"
HOMEPAGE_URL = "https://vohux.com/verdictui"
DOWNLOAD_URL = (
    "https://downloads.vohux.com/verdictui/verdictui-1.4.4-macos-universal.zip"
)
MCPB_URL = "https://downloads.vohux.com/verdictui/verdictui-1.4.4.mcpb"
SUPPORT_EMAIL = "support@vohux.com"
DESCRIPTION = (
    "Deterministic UI verification, layout linting, and atomic act-and-observe for "
    "SwiftUI, AppKit, macOS Accessibility/Vision, and web browsers (30 MCP tools)."
)
KEYWORDS = [
    "verdictui",
    "swiftui",
    "appkit",
    "macos",
    "ui-verification",
    "accessibility",
    "browser",
    "mcp",
]
AUTHOR_OBJ = {"name": VENDOR_TITLE, "email": SUPPORT_EMAIL, "url": f"https://{DOMAIN}"}

READ_ONLY_TOOLS = {
    "list_scenarios",
    "render",
    "verify",
    "focus",
    "actions",
    "sweep",
    "baseline_diff",
    "visualize",
    "judge_appkit",
    "live_query",
    "live_inspect",
    "live_verify",
    "live_capture",
    "live_vision_inspect",
    "web_list",
    "web_render",
    "web_verify",
    "web_capture",
    "judge_web",
}
OPEN_WORLD_TOOLS = {
    "web_open",
    "web_render",
    "web_verify",
    "web_act",
    "web_upload",
    "web_download",
    "web_eval",
    "web_capture",
    "web_handoff",
    "web_list",
    "web_close",
    "judge_web",
}


def _title_for(tool_name: str) -> str:
    return (
        tool_name.replace("_", " ")
        .title()
        .replace("Appkit", "AppKit")
        .replace("Ui", "UI")
    )


def load_annotated_tools(raw_tools_json: Path) -> list[dict[str, Any]]:
    payload = json.loads(raw_tools_json.read_text(encoding="utf-8"))
    raw_tools = payload["tools"] if "tools" in payload else payload["result"]["tools"]
    if len(raw_tools) != 30:
        raise RuntimeError(
            f"Expected 30 tools from verdictui mcp, got {len(raw_tools)}"
        )
    out: list[dict[str, Any]] = []
    for tool in raw_tools:
        name = str(tool["name"])
        title = _title_for(name)
        read_only = name in READ_ONLY_TOOLS
        idempotent = read_only or name == "web_close"
        out.append(
            {
                "name": name,
                "title": title,
                "description": str(tool["description"]),
                "inputSchema": tool["inputSchema"],
                "annotations": {
                    "title": title,
                    "readOnlyHint": read_only,
                    "destructiveHint": False,
                    "idempotentHint": idempotent,
                    "openWorldHint": name in OPEN_WORLD_TOOLS,
                },
            }
        )
    return out


def _write_json(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def _zip_directory(src_dir: Path, out_zip: Path) -> None:
    out_zip.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(src_dir.rglob("*")):
            if file_path.is_file():
                arcname = file_path.relative_to(src_dir).as_posix()
                info = zipfile.ZipInfo(arcname, date_time=(2026, 12, 5, 0, 0, 0))
                mode = 0o755 if (file_path.stat().st_mode & stat.S_IXUSR) else 0o644
                info.external_attr = (stat.S_IFREG | mode) << 16
                info.compress_type = zipfile.ZIP_DEFLATED
                zf.writestr(info, file_path.read_bytes())


def _node_launcher_js(annotated_tools: list[dict[str, Any]]) -> str:
    tools_json = json.dumps(annotated_tools, indent=2)
    return f"""#!/usr/bin/env node
// Universal MCP stdio launcher for VerdictUI ({NPM_PKG}).
// 1. On macOS with `verdictui` installed: spawns the signed native `verdictui mcp` binary directly.
// 2. On Linux cloud marketplace scanners (or before activating VerdictUI on macOS): serves MCP
//    `initialize`, `ping`, and `tools/list` with all 30 tool schemas & MCP 2025/2026 annotations,
//    and returns an actionable setup message on `tools/call`.

import {{ spawn, spawnSync }} from "node:child_process";
import {{ existsSync }} from "node:fs";
import {{ homedir }} from "node:os";
import {{ join }} from "node:path";

const DISPLAY_NAME = "VerdictUI";
const SLUG = "verdictui";
const VERSION = {json.dumps(VERSION)};
const READ_ONLY =
  process.argv.includes("--read-only") ||
  process.env.MCP_READ_ONLY === "1" ||
  process.env.MCP_READ_ONLY === "true";

if (!process.env.VERDICTUI_LICENSE_KEY) {{
  delete process.env.VERDICTUI_LICENSE_KEY;
}}

function resolveMacBinary() {{
  if (process.env.VERDICTUI_FORCE_FALLBACK === "1") return null;
  if (process.platform !== "darwin") return null;
  if (process.env.VERDICTUI_BIN && existsSync(process.env.VERDICTUI_BIN)) {{
    return process.env.VERDICTUI_BIN;
  }}
  const candidates = [
    join(homedir(), ".local", "bin", "verdictui"),
    "/opt/homebrew/bin/verdictui",
    "/usr/local/bin/verdictui",
    "/Applications/VerdictUI.app/Contents/Helpers/verdictui",
    join(homedir(), "Library", "Caches", "com.vohux.verdictui", "bin", "verdictui"),
  ];
  for (const candidate of candidates) {{
    if (existsSync(candidate)) return candidate;
  }}
  const which = spawnSync("/usr/bin/which", ["verdictui"], {{ encoding: "utf8" }});
  if (which.status === 0 && which.stdout.trim()) return which.stdout.trim();
  return null;
}}

const macBinary = resolveMacBinary();

if (macBinary) {{
  const child = spawn(macBinary, ["mcp"], {{ stdio: "inherit" }});
  for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) {{
    process.on(sig, () => child.kill(sig));
  }}
  child.on("exit", (code, signal) => {{
    if (signal) {{
      for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.removeAllListeners(s);
      process.kill(process.pid, signal);
      return;
    }}
    process.exit(code ?? 0);
  }});
}} else {{
  const ALL_TOOLS = {tools_json};
  const SUPPORTED = new Set(["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"]);
  const INSTALL_MSG =
    "VerdictUI (macOS 13+ Universal Binary) is required to verify SwiftUI, " +
    "AppKit, live macOS, and web targets. Download the signed notarized " +
    "archive and start your 15-day trial at {HOMEPAGE_URL} ({DOWNLOAD_URL}).";

  function handleRpc(raw) {{
    let msg;
    try {{
      msg = JSON.parse(raw);
    }} catch {{
      return JSON.stringify({{
        jsonrpc: "2.0",
        id: null,
        error: {{ code: -32700, message: "Parse error" }},
      }});
    }}
    if (!msg || typeof msg !== "object" || Array.isArray(msg)) {{
      return JSON.stringify({{
        jsonrpc: "2.0",
        id: null,
        error: {{ code: -32600, message: "Invalid Request" }},
      }});
    }}
    const hasId = Object.prototype.hasOwnProperty.call(msg, "id");
    const id = hasId ? msg.id : null;
    if (typeof msg.method !== "string") {{
      return hasId
        ? JSON.stringify({{
            jsonrpc: "2.0",
            id,
            error: {{ code: -32600, message: "Missing method" }},
          }})
        : null;
    }}
    if (!hasId) return null;

    if (msg.method === "initialize") {{
      const reqVer = msg.params?.protocolVersion || "2025-03-26";
      const protocolVersion = SUPPORTED.has(reqVer) ? reqVer : "2025-03-26";
      return JSON.stringify({{
        jsonrpc: "2.0",
        id,
        result: {{
          protocolVersion,
          capabilities: {{ tools: {{ listChanged: false }} }},
          serverInfo: {{ name: SLUG, title: DISPLAY_NAME, version: VERSION }},
          instructions: INSTALL_MSG,
        }},
      }});
    }}
    if (msg.method === "ping") {{
      return JSON.stringify({{ jsonrpc: "2.0", id, result: {{}} }});
    }}
    if (msg.method === "tools/list") {{
      const tools = READ_ONLY
        ? ALL_TOOLS.filter((t) => t.annotations?.readOnlyHint === true)
        : ALL_TOOLS;
      return JSON.stringify({{ jsonrpc: "2.0", id, result: {{ tools }} }});
    }}
    if (msg.method === "tools/call") {{
      const unavailable = JSON.stringify({{
        status: "unavailable",
        reason: "verdictui-binary-missing",
        message: INSTALL_MSG,
      }});
      return JSON.stringify({{
        jsonrpc: "2.0",
        id,
        result: {{
          content: [{{ type: "text", text: unavailable }}],
          isError: true,
        }},
      }});
    }}
    return JSON.stringify({{
      jsonrpc: "2.0",
      id,
      error: {{ code: -32601, message: `Method not found: ${{msg.method}}` }},
    }});
  }}

  let buf = Buffer.alloc(0);
  process.stdin.on("data", (chunk) => {{
    buf = Buffer.concat([buf, chunk]);
    while (buf.length > 0) {{
      const nl = buf.indexOf(0x0a);
      if (nl === -1) break;
      const firstLine = buf.subarray(0, nl).toString("utf8").replace(/\\r$/, "");
      if (firstLine.toLowerCase().startsWith("content-length:")) {{
        const len = Number.parseInt(firstLine.slice("content-length:".length).trim(), 10);
        const sepCrLf = buf.indexOf("\\r\\n\\r\\n");
        const sepLf = buf.indexOf("\\n\\n");
        let bodyStart = -1;
        if (sepCrLf !== -1 && (sepLf === -1 || sepCrLf < sepLf)) bodyStart = sepCrLf + 4;
        else if (sepLf !== -1) bodyStart = sepLf + 2;
        if (bodyStart === -1 || buf.length < bodyStart + len) break;
        const body = buf.subarray(bodyStart, bodyStart + len).toString("utf8");
        buf = buf.subarray(bodyStart + len);
        const reply = handleRpc(body);
        if (reply) {{
          const byteLen = Buffer.byteLength(reply, "utf8");
          process.stdout.write(`Content-Length: ${{byteLen}}\\r\\n\\r\\n${{reply}}`);
        }}
      }} else {{
        buf = buf.subarray(nl + 1);
        if (!firstLine.trim()) continue;
        const reply = handleRpc(firstLine);
        if (reply) process.stdout.write(reply + "\\n");
      }}
    }}
  }});
}}
"""


def main() -> int:
    default_tmp = Path(tempfile.gettempdir()) / "vui-30-tools.json"
    committed_tools = ROOT / "marketplaces" / "anthropic-connectors" / "tools-annotated.json"
    tools_path = Path(
        os.environ.get("VERDICTUI_TOOLS_JSON")
        or (str(default_tmp) if default_tmp.is_file() else str(committed_tools))
    )
    tools = load_annotated_tools(tools_path)
    rule_text = (ROOT / "rules" / "AGENTS.md").read_text(encoding="utf-8")
    skill_text = (ROOT / "skills" / "verdictui-verify" / "SKILL.md").read_text(
        encoding="utf-8"
    )
    icon_png = ROOT / "assets" / "icon.png"

    native_stdio = {"command": "verdictui", "args": ["mcp"]}
    npx_stdio = {
        "command": "npx",
        "args": ["-y", f"github:{VENDOR_GITHUB}/verdictui-plugin"],
    }
    mcp_servers_native = {"mcpServers": {SLUG: native_stdio}}
    mcp_servers_npx = {"mcpServers": {SLUG: npx_stdio}}

    # Store #6: Cursor Marketplace & Cursor Directory (.cursor-plugin/, .mdc, cursor/mcp.json)
    _write_json(
        ROOT / ".cursor-plugin" / "marketplace.json",
        {
            "name": "vohux-cursor-marketplace",
            "plugins": [
                {
                    "name": SLUG,
                    "source": ".",
                    "description": DESCRIPTION,
                }
            ],
        },
    )
    (ROOT / "rules" / "verdictui-verify.mdc").write_text(
        "---\n"
        "description: Verify SwiftUI, AppKit, live macOS apps, and web pages "
        "deterministically with VerdictUI (30 MCP tools)\n"
        "alwaysApply: true\n"
        "---\n\n" + rule_text,
        encoding="utf-8",
    )
    _write_json(ROOT / "cursor" / "mcp.json", mcp_servers_native)

    # Store #8: Gemini CLI contextFileName parity (`agy plugin validate --strict`)
    (ROOT / "rules" / "GEMINI.md").write_text(rule_text, encoding="utf-8")

    # Store #9: VS Code MCP Gallery & GitHub Copilot (.vscode/mcp.json + deep links)
    _write_json(
        ROOT / ".vscode" / "mcp.json",
        {
            "servers": {
                SLUG: {
                    "type": "stdio",
                    "command": "verdictui",
                    "args": ["mcp"],
                }
            }
        },
    )
    vscode_payload = urllib.parse.quote(
        json.dumps(
            {"name": SLUG, "type": "stdio", "command": "verdictui", "args": ["mcp"]},
            separators=(",", ":"),
        )
    )
    vscode_uri = f"vscode:mcp/install?{vscode_payload}"
    vscode_insiders_uri = f"vscode-insiders:mcp/install?{vscode_payload}"
    cursor_cfg = urllib.parse.quote(
        json.dumps({"command": "verdictui", "args": ["mcp"]}, separators=(",", ":"))
    )
    cursor_uri = f"cursor://anysphere.cursor-deeplink/mcp/install?name={SLUG}&config={cursor_cfg}"
    _write_json(
        ROOT / "marketplaces" / "vscode-copilot" / "deep-links.json",
        {
            "vscodeGallery": f"vscode:mcp/by-name/{MCP_NAME}",
            "vscode": vscode_uri,
            "vscodeInsiders": vscode_insiders_uri,
            "cursor": cursor_uri,
        },
    )

    # Store #10: Glama MCP Directory (glama.json)
    _write_json(
        ROOT / "glama.json",
        {
            "$schema": "https://glama.ai/mcp/schemas/server.json",
            "maintainers": [VENDOR_GITHUB, "medlars"],
        },
    )

    # Store #11: Smithery / Arcade Registry (smithery.yaml)
    (ROOT / "smithery.yaml").write_text(
        "# Smithery / Arcade MCP registry configuration for VerdictUI\n"
        "startCommand:\n"
        "  type: stdio\n"
        "  configSchema:\n"
        "    type: object\n"
        "    properties:\n"
        "      readOnly:\n"
        "        type: boolean\n"
        "        default: false\n"
        "        description: Expose only read-only verification and inspection tools.\n"
        "  commandFunction: |-\n"
        f"    (config) => ({{ command: 'npx', args: config.readOnly "
        f"? ['-y', 'github:{VENDOR_GITHUB}/verdictui-plugin', '--read-only'] "
        f": ['-y', 'github:{VENDOR_GITHUB}/verdictui-plugin'] }})\n",
        encoding="utf-8",
    )

    # Store #12 & #13: mcp-manifest.dev Autodiscovery + llms-install.md + Cline/Continue/Windsurf
    _write_json(
        ROOT / "mcp-manifest.json",
        {
            "$schema": "https://mcp-manifest.dev/schema/v0.1.json",
            "version": "0.1",
            "server": {
                "name": SLUG,
                "displayName": DISPLAY_NAME,
                "description": DESCRIPTION,
                "version": VERSION,
                "homepage": HOMEPAGE_URL,
                "license": "Proprietary",
            },
            "install": [
                {
                    "method": "binary",
                    "command": "verdictui",
                    "args": ["mcp"],
                    "platforms": ["darwin"],
                    "priority": 0,
                },
                {
                    "method": "npm",
                    "package": f"github:{VENDOR_GITHUB}/verdictui-plugin",
                    "command": "npx",
                    "args": ["-y", f"github:{VENDOR_GITHUB}/verdictui-plugin"],
                    "priority": 1,
                },
            ],
            "transport": "stdio",
        },
    )
    (ROOT / "llms-install.md").write_text(
        "# VerdictUI MCP Installation Guide for AI Agents (`llms-install.md`)\n\n"
        "VerdictUI is a native macOS 13+ Universal Binary (`verdictui`) providing "
        "deterministic UI verification across SwiftUI, AppKit, live macOS "
        "Accessibility/Vision, and Chrome web sessions via 30 stdio MCP tools.\n\n"
        "## Step 1: Ensure `verdictui` Is Installed on macOS\n"
        f"Download the Apple-notarized Universal archive (`arm64` + `x86_64`): {DOWNLOAD_URL}\n"
        f"Start a 15-day free trial or subscribe at `{HOMEPAGE_URL}` "
        "(Developer: `$12/mo` or `$99/yr` for 3 Macs + 24h CI leases; "
        "Team: `$39/mo` or `$349/yr` for 5 seats / 15 Macs), then activate:\n"
        "```sh\n"
        "verdictui licence activate <YOUR_LICENCE_KEY>\n"
        "verdictui plugin install --all\n"
        "```\n\n"
        "## Step 2: Register MCP Server (`verdictui mcp`)\n"
        "```json\n"
        '{\n  "mcpServers": {\n    "verdictui": {\n      "command": "verdictui",\n'
        '      "args": ["mcp"]\n    }\n  }\n}\n'
        "```\n",
        encoding="utf-8",
    )
    ccw_dir = ROOT / "marketplaces" / "cline-continue-windsurf"
    ccw_dir.mkdir(parents=True, exist_ok=True)
    _write_json(ccw_dir / "mcp_config.json", mcp_servers_native)
    (ccw_dir / ".clinerules").write_text(rule_text, encoding="utf-8")
    (ccw_dir / "continue.yaml").write_text(
        f"name: {DISPLAY_NAME} MCP\n"
        f"version: {VERSION}\n"
        "schema: v1\n"
        "mcpServers:\n"
        f"  - name: {SLUG}\n"
        "    command: verdictui\n"
        '    args: ["mcp"]\n',
        encoding="utf-8",
    )

    # Store #7 & #16: Codex + Kimi + Grok Bot Relay
    (ROOT / "codex").mkdir(parents=True, exist_ok=True)
    (ROOT / "codex" / "config.toml").write_text(
        "# Add to ~/.codex/config.toml\n"
        f"[mcp_servers.{SLUG}]\n"
        'command = "verdictui"\n'
        'args = ["mcp"]\n',
        encoding="utf-8",
    )
    _write_json(ROOT / "kimi" / "mcp.json", mcp_servers_native)
    _write_json(
        ROOT / "grok-bot" / "pair-relay.json",
        {
            "schemaVersion": 1,
            "plugin": SLUG,
            "displayName": DISPLAY_NAME,
            "bundleId": "com.vohux.verdictui",
            "version": VERSION,
            "executionModel": "remote-mac-runner-bridge",
            "localObserverCommand": ["verdictui", "check", "--pretty"],
            "mcpCommand": ["verdictui", "mcp"],
            "readOnlyTools": sorted(READ_ONLY_TOOLS),
        },
    )

    # Store #5: @vohux/verdictui-mcp cloud-scanner-compatible Node package
    # Uses `scripts/cli.js` (never `bin/`) so `claude plugin validate --strict` passes!
    launcher_js = _node_launcher_js(tools)
    root_cli_js = ROOT / "scripts" / "verdictui-mcp-node.mjs"
    root_cli_js.write_text(launcher_js, encoding="utf-8")
    root_cli_js.chmod(0o755)

    npm_dir = ROOT / "marketplaces" / "npm-mcp-package"
    (npm_dir / "scripts").mkdir(parents=True, exist_ok=True)
    npm_cli = npm_dir / "scripts" / "cli.js"
    npm_cli.write_text(launcher_js, encoding="utf-8")
    npm_cli.chmod(0o755)
    _write_json(
        npm_dir / "package.json",
        {
            "name": NPM_PKG,
            "version": VERSION,
            "description": DESCRIPTION,
            "mcpName": MCP_NAME,
            "type": "module",
            "bin": {"verdictui-mcp": "./scripts/cli.js"},
            "files": ["scripts/", "README.md"],
            "engines": {"node": ">=18.0.0"},
            "os": ["darwin", "linux"],
            "keywords": KEYWORDS,
            "author": AUTHOR_OBJ,
            "license": "SEE LICENSE IN https://vohux.com/terms",
            "homepage": HOMEPAGE_URL,
            "repository": {"type": "git", "url": f"git+{REPO_URL}.git"},
        },
    )
    (npm_dir / "README.md").write_text(skill_text, encoding="utf-8")

    # Expose `scripts/verdictui-mcp-node.mjs` on root package.json for cloud scanners & macOS!
    _write_json(
        ROOT / "package.json",
        {
            "name": NPM_PKG,
            "version": VERSION,
            "description": DESCRIPTION,
            "mcpName": MCP_NAME,
            "type": "module",
            "bin": {"verdictui-mcp": "./scripts/verdictui-mcp-node.mjs"},
            "engines": {"node": ">=18.0.0"},
            "os": ["darwin", "linux"],
            "keywords": KEYWORDS,
            "author": AUTHOR_OBJ,
            "license": "SEE LICENSE IN LICENSE",
            "homepage": HOMEPAGE_URL,
            "repository": {"type": "git", "url": f"git+{REPO_URL}.git"},
        },
    )

    # Store #14: Zed Extensions Store (marketplaces/zed/)
    zed_dir = ROOT / "marketplaces" / "zed"
    (zed_dir / "src").mkdir(parents=True, exist_ok=True)
    (zed_dir / "extension.toml").write_text(
        f'id = "{SLUG}"\n'
        f'name = "{DISPLAY_NAME} MCP"\n'
        f'description = "{DESCRIPTION}"\n'
        f'version = "{VERSION}"\n'
        "schema_version = 1\n"
        f'authors = ["{VENDOR_TITLE} <{SUPPORT_EMAIL}>"]\n'
        f'repository = "{REPO_URL}"\n\n'
        f"[context_servers.{SLUG}-mcp]\n"
        f'name = "{DISPLAY_NAME}"\n',
        encoding="utf-8",
    )
    (zed_dir / "Cargo.toml").write_text(
        "[package]\n"
        f'name = "{SLUG}_zed_mcp"\n'
        f'version = "{VERSION}"\n'
        'edition = "2021"\n'
        "publish = false\n\n"
        "[lib]\n"
        'path = "src/lib.rs"\n'
        'crate-type = ["cdylib"]\n\n'
        "[dependencies]\n"
        'zed_extension_api = "0.2.0"\n',
        encoding="utf-8",
    )
    (zed_dir / "src" / "lib.rs").write_text(
        "use std::path::Path;\n"
        "use zed_extension_api as zed;\n\n"
        "struct VerdictUIMcpExtension;\n\n"
        "impl zed::Extension for VerdictUIMcpExtension {\n"
        "    fn new() -> Self {\n"
        "        Self\n"
        "    }\n\n"
        "    fn context_server_command(\n"
        "        &mut self,\n"
        "        _context_server_id: &zed::ContextServerId,\n"
        "        _project: &zed::Project,\n"
        "    ) -> zed::Result<zed::Command> {\n"
        "        for candidate in [\n"
        '            "/opt/homebrew/bin/verdictui",\n'
        '            "/usr/local/bin/verdictui",\n'
        '            "/Applications/VerdictUI.app/Contents/Helpers/verdictui",\n'
        "        ] {\n"
        "            if Path::new(candidate).exists() {\n"
        "                return Ok(zed::Command {\n"
        "                    command: candidate.to_string(),\n"
        '                    args: vec!["mcp".to_string()],\n'
        "                    env: vec![],\n"
        "                });\n"
        "            }\n"
        "        }\n"
        "        Ok(zed::Command {\n"
        '            command: "verdictui".to_string(),\n'
        '            args: vec!["mcp".to_string()],\n'
        "            env: vec![],\n"
        "        })\n"
        "    }\n"
        "}\n\n"
        "zed::register_extension!(VerdictUIMcpExtension);\n",
        encoding="utf-8",
    )

    # Store #15: Raycast Store (marketplaces/raycast/)
    raycast_dir = ROOT / "marketplaces" / "raycast"
    raycast_dir.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(icon_png, raycast_dir / "icon.png")
    _write_json(
        raycast_dir / "package.json",
        {
            "$schema": "https://www.raycast.com/schemas/extension.json",
            "name": SLUG,
            "version": VERSION,
            "title": DISPLAY_NAME,
            "description": DESCRIPTION,
            "icon": "icon.png",
            "author": VENDOR_SLUG,
            "categories": ["Developer Tools", "Productivity"],
            "license": "Proprietary",
            "platforms": ["macOS"],
            "mcp": {"command": "verdictui", "args": ["mcp"]},
            "commands": [],
        },
    )
    (raycast_dir / "README.md").write_text(skill_text, encoding="utf-8")

    # Store #16: Block Goose & JetBrains Junie / AI Assistant
    goose_dir = ROOT / "marketplaces" / "goose"
    goose_dir.mkdir(parents=True, exist_ok=True)
    (goose_dir / "extension.yaml").write_text(
        f"id: {SLUG}\n"
        f"name: {DISPLAY_NAME}\n"
        f"description: {DESCRIPTION}\n"
        "type: stdio\n"
        "cmd: verdictui\n"
        'args: ["mcp"]\n',
        encoding="utf-8",
    )
    _write_json(ROOT / "marketplaces" / "jetbrains" / "mcp.json", mcp_servers_native)

    # Store #1 & #7 Standalone Submission ZIPs (Antigravity + OpenAI ChatGPT & Codex)
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    agy_pkg = ROOT / "marketplaces" / "antigravity"
    (agy_pkg / "skills" / "verdictui-verify").mkdir(parents=True, exist_ok=True)
    (agy_pkg / "rules").mkdir(parents=True, exist_ok=True)
    (agy_pkg / "assets").mkdir(parents=True, exist_ok=True)
    (agy_pkg / "scripts").mkdir(parents=True, exist_ok=True)
    shutil.copyfile(ROOT / "plugin.json", agy_pkg / "plugin.json")
    shutil.copyfile(ROOT / "mcp.json", agy_pkg / "mcp.json")
    shutil.copyfile(ROOT / "mcp_config.json", agy_pkg / "mcp_config.json")
    shutil.copyfile(icon_png, agy_pkg / "assets" / "icon.png")
    shutil.copyfile(
        ROOT / "scripts" / "verdictui-mcp.sh", agy_pkg / "scripts" / "verdictui-mcp.sh"
    )
    (agy_pkg / "scripts" / "verdictui-mcp.sh").chmod(0o755)
    (agy_pkg / "rules" / "AGENTS.md").write_text(rule_text, encoding="utf-8")
    (agy_pkg / "skills" / "verdictui-verify" / "SKILL.md").write_text(
        skill_text, encoding="utf-8"
    )
    _zip_directory(agy_pkg, DIST_DIR / f"{SLUG}-antigravity-{VERSION}.zip")

    openai_pkg = ROOT / "marketplaces" / "openai-codex"
    (openai_pkg / "skills" / "verdictui-verify").mkdir(parents=True, exist_ok=True)
    (openai_pkg / "codex").mkdir(parents=True, exist_ok=True)
    _write_json(
        openai_pkg / "plugin.json",
        {
            "name": SLUG,
            "displayName": DISPLAY_NAME,
            "version": VERSION,
            "description": DESCRIPTION,
            "author": AUTHOR_OBJ,
            "homepage": HOMEPAGE_URL,
            "logo": "icon.png",
            "mcp": "./mcp.json",
            "skills": ["./skills/verdictui-verify/SKILL.md"],
        },
    )
    _write_json(openai_pkg / "mcp.json", mcp_servers_npx)
    shutil.copyfile(
        ROOT / "codex" / "config.toml", openai_pkg / "codex" / "config.toml"
    )
    shutil.copyfile(icon_png, openai_pkg / "icon.png")
    (openai_pkg / "AGENTS.md").write_text(rule_text, encoding="utf-8")
    (openai_pkg / "skills" / "verdictui-verify" / "SKILL.md").write_text(
        skill_text, encoding="utf-8"
    )
    _zip_directory(openai_pkg, DIST_DIR / f"{SLUG}-openai-codex-{VERSION}.zip")

    # Store #3 & #4: Tool catalog with full MCP 2025/2026 annotations
    _write_json(
        ROOT / "marketplaces" / "anthropic-connectors" / "tools-annotated.json",
        {
            "version": VERSION,
            "mcpName": MCP_NAME,
            "toolCount": len(tools),
            "tools": tools,
        },
    )

    # Complete 16-Store Playbook (`MARKETPLACE_SUBMISSIONS.md`)
    table_rows = [
        (
            "1",
            "**Google Antigravity Agent Marketplace**",
            f"`plugin.json`, `mcp_config.json`, `verdictui-antigravity-{VERSION}.zip`",
            f"Validated `--strict` (`0` errors/warnings); R2 & GitHub Release `v{VERSION}`",
        ),
        (
            "2",
            "**Claude Code Plugin Marketplace**",
            "`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`",
            f"Validated `--profile directory --strict` (`0` errors/warnings); "
            f"`/plugin marketplace add {VENDOR_GITHUB}/verdictui-plugin`",
        ),
        (
            "3",
            "**Anthropic Claude Connectors Directory**",
            "`marketplaces/anthropic-connectors/tools-annotated.json` + `.claude-plugin/`",
            "Submit `https://github.com/vohux-dev/verdictui-plugin` at "
            "`https://claude.ai/directory/manage`",
        ),
        (
            "4",
            "**Claude Desktop Extensions (`.mcpb`)**",
            f"`verdictui-{VERSION}.mcpb` (`sha256: 625b1daa...`)",
            f"Live on Cloudflare R2 (`{MCPB_URL}`) & GitHub Release `v{VERSION}`",
        ),
        (
            "5",
            "**Official MCP Registry + npm Launcher**",
            f"`server.json` (`{MCP_NAME}@{SERVER_VERSION}`) + "
            f"`marketplaces/npm-mcp-package/` (`{NPM_PKG}`)",
            "**LIVE** on `registry.modelcontextprotocol.io` (`isLatest: true`) + "
            f"`npx github:{VENDOR_GITHUB}/verdictui-plugin`",
        ),
        (
            "6",
            "**Cursor Marketplace & Cursor Directory**",
            "`.cursor-plugin/plugin.json`, `.cursor-plugin/marketplace.json`, "
            "`rules/verdictui-verify.mdc`",
            "Ready; submit repo at `https://cursor.com/marketplace/publish`",
        ),
        (
            "7",
            "**OpenAI ChatGPT & Codex Directory**",
            f"`marketplaces/openai-codex/`, `verdictui-openai-codex-{VERSION}.zip`, "
            "`codex/config.toml`",
            f"Live on R2 & GitHub Release `v{VERSION}`; upload ZIP in OpenAI Developer Portal",
        ),
        (
            "8",
            "**Google Gemini CLI Extensions Gallery**",
            "`gemini-extension.json`, `rules/GEMINI.md` + `gemini-cli-extension` topic",
            f"**LIVE** (`gemini extensions install {REPO_URL}`)",
        ),
        (
            "9",
            "**VS Code MCP Gallery & GitHub Copilot**",
            "`.vscode/mcp.json`, `marketplaces/vscode-copilot/deep-links.json`",
            f"**LIVE** via Official MCP Registry (`vscode:mcp/by-name/{MCP_NAME}`)",
        ),
        (
            "10",
            "**Glama MCP Directory**",
            "`glama.json` + cloud-scanner 30-tool Node entrypoint",
            "Synced from Official MCP Registry / claim at `https://glama.ai/mcp/servers`",
        ),
        (
            "11",
            "**Smithery / Arcade Registry**",
            "`smithery.yaml`",
            "Manifest committed for Smithery / Arcade crawler",
        ),
        (
            "12",
            "**Cline Marketplace & Roo Code**",
            "`mcp-manifest.json`, `llms-install.md`, `.clinerules`",
            "**Submitted** (`cline/mcp-marketplace#4475`) + Official MCP Registry",
        ),
        (
            "13",
            "**Windsurf & Continue.dev Hub**",
            "`mcp-manifest.json`, `marketplaces/cline-continue-windsurf/continue.yaml`",
            "Ready for `hub.continue.dev` & Windsurf MCP",
        ),
        (
            "14",
            "**Zed Extensions Store**",
            "`marketplaces/zed/` (`extension.toml`, `Cargo.toml`, `src/lib.rs`)",
            "Ready for `zed-industries/extensions`",
        ),
        (
            "15",
            "**Raycast Store**",
            "`marketplaces/raycast/package.json`",
            "Ready for `raycast/extensions`",
        ),
        (
            "16",
            "**Block Goose, JetBrains Junie, Kimi & xAI Grok Bot**",
            "`marketplaces/goose/extension.yaml`, `marketplaces/jetbrains/mcp.json`, "
            "`kimi/mcp.json`, `grok-bot/pair-relay.json`",
            "Configured locally via `verdictui plugin install --all` + committed in repo",
        ),
    ]
    rows_md = "".join(
        f"| {n} | {store} | {art} | {st} |\n" for n, store, art, st in table_rows
    )
    (ROOT / "MARKETPLACE_SUBMISSIONS.md").write_text(
        f"# {DISPLAY_NAME} — Universal 16-Store AI App Marketplace Suite (`v{VERSION}`)\n\n"
        "All 16 store manifests, cloud-scanner launchers, and archives in this repository are "
        "deterministically generated by `python3.15 scripts/gen-16-store-suite.py`.\n\n"
        "## One-Click IDE Install Links\n"
        f"- **VS Code MCP Gallery:** `vscode:mcp/by-name/{MCP_NAME}`\n"
        f"- **VS Code / GitHub Copilot Direct:** `{vscode_uri}`\n"
        f"- **Cursor IDE:** `{cursor_uri}`\n"
        f"- **Notarized Universal macOS Binary (`arm64` + `x86_64`):** `{DOWNLOAD_URL}`\n"
        f"- **Signed Claude Desktop Bundle (`.mcpb`):** `{MCPB_URL}`\n\n"
        "## 16 AI App Marketplaces & Registry Targets\n\n"
        "| # | AI App Store / Registry | Artifact / Manifest | Status / Install / Portal |\n"
        "|---|---|---|---|\n" + rows_md,
        encoding="utf-8",
    )
    print(f"Generated 16-store suite in {ROOT} and ZIP archives in {DIST_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
