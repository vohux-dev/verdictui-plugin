# VerdictUI Plugin Suite Service Level Objectives (SLOs)

- **Headless Scanner Discovery:** 100% of `initialize`, `ping`, and `tools/list` MCP calls return all 30 annotated tool schemas in < 200ms on macOS and Linux cloud scanners.
- **Manifest Schema Validity:** 100% of the 16 store manifests pass `claude plugin validate --strict` and `agy plugin validate --strict` with 0 errors and 0 warnings.
