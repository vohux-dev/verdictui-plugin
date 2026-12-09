"""Syntax, compilation, and manifest parity checks for the VerdictUI plugin suite."""

from __future__ import annotations

import ast
import json
import py_compile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_gen_16_store_suite_parses_and_compiles(tmp_path: Path) -> None:
    """scripts/gen-16-store-suite.py must remain valid, compilable Python."""
    script = ROOT / "scripts" / "gen-16-store-suite.py"
    source = script.read_text(encoding="utf-8")
    tree = ast.parse(source, filename=str(script))
    assert tree.body
    out_pyc = tmp_path / "gen_16_store_suite.pyc"
    py_compile.compile(str(script), cfile=str(out_pyc), doraise=True)
    assert out_pyc.is_file()


def test_all_plugin_json_manifests_are_valid() -> None:
    """Every shipped multi-harness JSON manifest must parse cleanly."""
    for rel in (
        "plugin.json",
        "mcp.json",
        "mcp_config.json",
        "server.json",
        "package.json",
        "gemini-extension.json",
        ".claude-plugin/plugin.json",
        ".claude-plugin/marketplace.json",
        ".cursor-plugin/plugin.json",
        ".devin-plugin/plugin.json",
    ):
        manifest = ROOT / rel
        assert manifest.is_file(), f"missing manifest: {rel}"
        parsed = json.loads(manifest.read_text(encoding="utf-8"))
        assert isinstance(parsed, dict)


def test_plugin_root_excludes_root_claude_and_agents_md_for_strict_validators() -> None:
    assert not (ROOT / "CLAUDE.md").exists(), (
        "root CLAUDE.md breaks claude plugin validate --strict"
    )
    assert not (ROOT / "AGENTS.md").exists(), (
        "root AGENTS.md breaks agy plugin validate --strict"
    )
    assert (ROOT / "rules" / "AGENTS.md").is_file()
    assert (ROOT / "CONTRIBUTING.md").is_file()
