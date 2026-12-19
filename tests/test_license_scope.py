"""CTS-ED6A8852. The plugin grant is limited to the reviewed file list."""

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def licensed_files(folder: Path) -> set[Path]:
    text = (folder / "LICENSE").read_text()
    assert "SPDX-License-Identifier: Apache-2.0" in text
    assert "remain proprietary" in text
    assert "END OF TERMS AND CONDITIONS" in text
    entries = [line for line in text.splitlines(keepends=True) if line.startswith("  - ")]
    if folder == ROOT:
        # Any expansion of the owner's allowlist requires a new decision.
        digest = hashlib.sha256("".join(entries).encode()).hexdigest()
        assert digest == "9a7568219ad45eafb61e9349594f211929be97d49164a59683c9e91b79d00cd4"
    paths = {folder / line[4:].strip() for line in entries}
    assert paths and all(path.is_file() and not path.is_symlink() for path in paths)
    return paths


def test_plugin_license_scope() -> None:
    allowed = licensed_files(ROOT)
    for subdir in (
        "plugins/verdictui-skills",
        "marketplaces/antigravity",
        "marketplaces/openai-codex",
        "marketplaces/npm-mcp-package",
        "marketplaces/raycast",
        "marketplaces/vscode-copilot",
    ):
        folder = ROOT / subdir
        assert licensed_files(folder) == {path for path in allowed if path.is_relative_to(folder)}
    for filename in (
        ".claude-plugin/plugin.json",
        "plugins/verdictui-skills/.claude-plugin/plugin.json",
        "plugin.json",
        ".devin-plugin/plugin.json",
        "marketplaces/antigravity/plugin.json",
        "marketplaces/raycast/package.json",
        "marketplaces/npm-mcp-package/package.json",
        "package.json",
    ):
        path = ROOT / filename
        assert path in allowed
        assert json.loads(path.read_text())["license"] == "Apache-2.0"
    for path in allowed:
        if path.suffix != ".json":
            continue
        data = json.loads(path.read_text())
        if "license" in data:
            expected = "SEE LICENSE IN LICENSE" if path.parent.name == "vscode-copilot" else "Apache-2.0"
            assert data["license"] == expected, path
    # This nested license refers to the native MCP server invoked by the manifest.
    assert json.loads((ROOT / "mcp-manifest.json").read_text())["server"]["license"] == "Proprietary"
    assert ROOT / "marketplaces/vscode-copilot/extension.js" not in allowed
    assert ROOT / "scripts/gen-16-store-suite.py" not in allowed
