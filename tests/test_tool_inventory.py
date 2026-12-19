"""CTS-02E7E39A and CTS-2F96060A. Keep marketplace discovery and documentation aligned."""

import json
import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_shipping_tools_in_readme_cursor_and_scanners() -> None:
    catalog = json.loads((ROOT / "marketplaces/anthropic-connectors/tools-annotated.json").read_text())
    names = {tool["name"] for tool in catalog["tools"]}
    assert len(names) == catalog["toolCount"] == len(catalog["tools"]) == 36
    flow = next(tool for tool in catalog["tools"] if tool["name"] == "flow_run")
    assert flow["annotations"]["openWorldHint"] is True
    readme = (ROOT / "README.md").read_text()
    section = readme.split("## Tools\n", 1)[1].split("\n---", 1)[0]
    documented = re.findall(r"^- `(\w+)`", section, re.MULTILINE)
    assert sorted(documented) == sorted(names)
    assert f"{len(names)} MCP Tools" in readme.splitlines()[0]
    assert f"{len(names)} deterministic MCP tools" in section
    cursor = json.loads((ROOT / ".cursor-plugin/plugin.json").read_text())
    assert cursor["version"] == catalog["version"] == json.loads((ROOT / "server.json").read_text())["version"]
    assert f"{len(names)} MCP tools" in cursor["description"]
    for launcher in ("scripts/verdictui-mcp-node.mjs", "marketplaces/npm-mcp-package/scripts/cli.js"):
        response = subprocess.run(
            ["node", str(ROOT / launcher)],
            text=True,
            input='{"jsonrpc":"2.0","id":1,"method":"tools/list"}\n',
            capture_output=True,
            env={**os.environ, "VERDICTUI_FORCE_FALLBACK": "1", "MCP_READ_ONLY": "0"},
            timeout=10,
            check=True,
        )
        assert json.loads(response.stdout)["result"]["tools"] == catalog["tools"]
