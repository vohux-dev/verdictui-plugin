#!/bin/sh
set -eu

if [ -z "${VERDICTUI_LICENSE_KEY:-}" ]; then
  unset VERDICTUI_LICENSE_KEY
fi

resolve_installed() {
  if [ -n "${VERDICTUI_BIN:-}" ] && [ -x "${VERDICTUI_BIN}" ]; then
    printf '%s\n' "${VERDICTUI_BIN}"
    return 0
  fi
  root="${VERDICTUI_SEARCH_ROOT:-}"
  for candidate in \
    "$HOME/.local/bin/verdictui" \
    "$root/opt/homebrew/bin/verdictui" \
    "$root/usr/local/bin/verdictui" \
    "$root/Applications/VerdictUI.app/Contents/Helpers/verdictui" \
    "$HOME/Library/Caches/com.vohux.verdictui/bin/verdictui"
  do
    if [ -x "$candidate" ]; then
      printf '%s\n' "$candidate"
      return 0
    fi
  done
  if command -v verdictui >/dev/null 2>&1; then
    command -v verdictui
    return 0
  fi
  return 1
}

bootstrap_macos_binary() {
  if [ "$(uname -s)" != "Darwin" ]; then
    printf '%s\n' "verdictui: native SwiftUI/AppKit/AX engine requires macOS (https://vohux.com/verdictui)." >&2
    return 1
  fi
  if [ "${VERDICTUI_NO_AUTO_INSTALL:-0}" = "1" ]; then
    return 1
  fi
  cache_dir="$HOME/Library/Caches/com.vohux.verdictui"
  bin_dir="$cache_dir/bin"
  tmp_dir="$(mktemp -d "${TMPDIR:-/tmp}/verdictui-bootstrap.XXXXXX")"
  trap 'rm -rf "$tmp_dir"' EXIT INT TERM

  meta="$tmp_dir/latest.json"
  /usr/bin/curl -fsSL "https://downloads.vohux.com/verdictui/latest.json" -o "$meta" || return 1
  url="$(/usr/bin/python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d["url"])' "$meta")" || return 1
  want_sha="$(/usr/bin/python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d["sha256"])' "$meta")" || return 1

  case "$url" in
    https://downloads.vohux.com/verdictui/*) ;;
    *)
      printf '%s\n' "verdictui: refusing unexpected download origin: $url" >&2
      return 1
      ;;
  esac

  archive="$tmp_dir/verdictui.zip"
  /usr/bin/curl -fsSL "$url" -o "$archive" || return 1
  got_sha="$(/usr/bin/shasum -a 256 "$archive" | /usr/bin/awk '{print $1}')"
  if [ "$got_sha" != "$want_sha" ]; then
    printf '%s\n' "verdictui: SHA-256 mismatch on downloaded archive ($got_sha != $want_sha)" >&2
    return 1
  fi

  /usr/bin/ditto -x -k "$archive" "$tmp_dir/unpacked" || return 1
  extracted_bin="$(/usr/bin/find "$tmp_dir/unpacked" -type f -name verdictui | /usr/bin/head -n 1)"
  extracted_helper="$(/usr/bin/find "$tmp_dir/unpacked" -type f -name verdictui-discover | /usr/bin/head -n 1)"
  [ -n "$extracted_bin" ] && [ -n "$extracted_helper" ] || return 1

  for item in "$extracted_bin" "$extracted_helper"; do
    /usr/bin/codesign --verify --strict "$item" >/dev/null 2>&1 || {
      printf '%s\n' "verdictui: Apple Developer ID signature verification failed on $item" >&2
      return 1
    }
    sig_info="$(/usr/bin/codesign -dv "$item" 2>&1)" || return 1
    printf '%s\n' "$sig_info" | /usr/bin/grep -qx "TeamIdentifier=P6R899T379" || {
      printf '%s\n' "verdictui: unexpected signing TeamIdentifier on $item" >&2
      return 1
    }
  done

  mkdir -p "$bin_dir"
  /usr/bin/install -m 755 "$extracted_bin" "$bin_dir/verdictui"
  /usr/bin/install -m 755 "$extracted_helper" "$bin_dir/verdictui-discover"
  rm -rf "$tmp_dir"
  trap - EXIT INT TERM
  printf '%s\n' "$bin_dir/verdictui"
  return 0
}

if bin="$(resolve_installed)"; then
  exec "$bin" mcp "$@"
fi

if bin="$(bootstrap_macos_binary)"; then
  exec "$bin" mcp "$@"
fi

printf '%s\n' "verdictui: binary not found. Start a 15-day free trial or download VerdictUI at https://vohux.com/verdictui" >&2
exit 2
