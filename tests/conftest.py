"""Pytest configuration and marker registration for VerdictUI plugin tests."""

from __future__ import annotations

import pytest


def pytest_configure(config: pytest.Config) -> None:
    config.addinivalue_line("markers", "quick: fast deterministic unit tests")
    config.addinivalue_line("markers", "slow: extended integration checks")
