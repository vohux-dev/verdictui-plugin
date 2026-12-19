#!/usr/bin/env node
// Universal MCP stdio launcher for VerdictUI (@vohux/verdictui-mcp).
// 1. On macOS with `verdictui` installed: spawns the signed native `verdictui mcp` binary directly.
// 2. On Linux cloud marketplace scanners (or before activating VerdictUI on macOS): serves MCP
//    `initialize`, `ping`, and `tools/list` with all 36 tool schemas & MCP 2025/2026 annotations,
//    and returns an actionable setup message on `tools/call`.

import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const DISPLAY_NAME = "VerdictUI";
const SLUG = "verdictui";
const VERSION = "2.2.0";
const READ_ONLY =
  process.argv.includes("--read-only") ||
  process.env.MCP_READ_ONLY === "1" ||
  process.env.MCP_READ_ONLY === "true";

if (!process.env.VERDICTUI_LICENSE_KEY) {
  delete process.env.VERDICTUI_LICENSE_KEY;
}

function resolveMacBinary() {
  if (process.env.VERDICTUI_FORCE_FALLBACK === "1") return null;
  if (process.platform !== "darwin") return null;
  if (process.env.VERDICTUI_BIN && existsSync(process.env.VERDICTUI_BIN)) {
    return process.env.VERDICTUI_BIN;
  }
  const candidates = [
    join(homedir(), ".local", "bin", "verdictui"),
    "/opt/homebrew/bin/verdictui",
    "/usr/local/bin/verdictui",
    "/Applications/VerdictUI.app/Contents/Helpers/verdictui",
    join(homedir(), "Library", "Caches", "com.vohux.verdictui", "bin", "verdictui"),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  const which = spawnSync("/usr/bin/which", ["verdictui"], { encoding: "utf8" });
  if (which.status === 0 && which.stdout.trim()) return which.stdout.trim();
  return null;
}

const macBinary = resolveMacBinary();

if (macBinary) {
  const child = spawn(macBinary, ["mcp"], { stdio: "inherit" });
  for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) {
    process.on(sig, () => child.kill(sig));
  }
  child.on("exit", (code, signal) => {
    if (signal) {
      for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.removeAllListeners(s);
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 0);
  });
} else {
  const ALL_TOOLS = [
  {
    "name": "list_scenarios",
    "title": "List Scenarios",
    "description": "Every registered scenario. The stock catalog contains demo fixtures; configure a project runner for your own scenarios. Live and web tools target real products directly.",
    "inputSchema": {
      "properties": {},
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "List Scenarios",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "render",
    "title": "Render",
    "description": "Render a scenario and return its semantic tree in the compact wire form (parallel arrays + parent index, interned strings). Sets truncated:true when the tree was cut to fit.",
    "inputSchema": {
      "properties": {
        "pixels": {
          "description": "Also capture the rendered pixels. Returns the image's PATH plus its dimensions and content hash \u2014 never the bytes, which would cost more than every other field combined. Open the path only when the semantic tree cannot answer the question (colour, gradient, shadow, glyph rendering).",
          "type": "boolean"
        },
        "scenario": {
          "description": "Scenario name, as returned by list_scenarios.",
          "type": "string"
        }
      },
      "required": [
        "scenario"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Render",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "verify",
    "title": "Verify",
    "description": "Render a scenario and judge it. Returns a verdict whose every finding cites a rule and a node id. A FAILING verdict is a SUCCESSFUL call \u2014 isError is set only when no verdict could be produced at all.",
    "inputSchema": {
      "properties": {
        "baseline": {
          "description": "Also compare against the recorded baseline.",
          "type": "boolean"
        },
        "cross_validate": {
          "description": "Also reconcile the in-process tree against the platform's accessibility tree \u2014 an independent channel that catches a probe misreporting what it renders. Needs a windowed session and an Accessibility grant; when it cannot run, the verdict carries a cross-validation-skipped warning rather than passing more quietly.",
          "type": "boolean"
        },
        "scenario": {
          "description": "Scenario name, as returned by list_scenarios.",
          "type": "string"
        },
        "suggest_patch": {
          "description": "When true, include concrete SwiftUI and Web/CSS patchSuggestions alongside the verdict for every cited finding.",
          "type": "boolean"
        }
      },
      "required": [
        "scenario"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Verify",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "focus",
    "title": "Focus",
    "description": "Return the subtree rooted at one node. The follow-up to a tree that came back with truncated:true \u2014 name the node you want and get its full contents, instead of re-rendering the whole screen at a bigger budget. node_path is a structuralPath or a probe id, exactly as render publishes and every finding cites.",
    "inputSchema": {
      "properties": {
        "node_path": {
          "description": "structuralPath (e.g. root/container[0]/text[2]) or probe id of the node to expand.",
          "type": "string"
        },
        "scenario": {
          "description": "Scenario name, as returned by list_scenarios.",
          "type": "string"
        }
      },
      "required": [
        "scenario",
        "node_path"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Focus",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "actions",
    "title": "Actions",
    "description": "List which probes in a scenario accept an act, and which verbs each one accepts. Call this BEFORE act: a node's role says what it IS, not what this tool can DRIVE \u2014 a probe can be role 'toggle' with no binding behind it, and acting on one is refused. Returns probe id -> accepted verbs; a probe absent from the map is not actionable.",
    "inputSchema": {
      "properties": {
        "scenario": {
          "description": "Scenario name, as returned by list_scenarios.",
          "type": "string"
        }
      },
      "required": [
        "scenario"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Actions",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "act",
    "title": "Act",
    "description": "Act on a probed control and observe what changed: capture, act, settle, capture, diff, lint \u2014 one call. Returns the DELTA (what appeared, vanished, moved or changed) plus a verdict, not the whole tree; pass include_tree:true when you need the full after-tree. 'settled' reports whether the UI went quiet before the deadline, which is a separate claim from whether it passed.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "One of: tap, toggle, setText, setSlider.",
          "type": "string"
        },
        "include_tree": {
          "description": "Also return the whole after-tree, not just the delta.",
          "type": "boolean"
        },
        "probe": {
          "description": "Probe id to act on, as it appears in a rendered tree.",
          "type": "string"
        },
        "scenario": {
          "description": "Scenario name, as returned by list_scenarios.",
          "type": "string"
        },
        "text": {
          "description": "Text to type. Required by setText.",
          "type": "string"
        },
        "value": {
          "description": "Value to set. Required by setSlider.",
          "type": "number"
        }
      },
      "required": [
        "scenario",
        "action",
        "probe"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Act",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "sweep",
    "title": "Sweep",
    "description": "Render a scenario across a variant matrix; one verdict per cell plus a rule \u00d7 variant grid. A cell that could not render is reported as unmeasured and makes the whole sweep not-clean.",
    "inputSchema": {
      "properties": {
        "scenario": {
          "description": "Scenario name, as returned by list_scenarios.",
          "type": "string"
        }
      },
      "required": [
        "scenario"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Sweep",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "judge_web",
    "title": "Judge Web",
    "description": "Run a developer-owned web consumer renderer and judge its observed DOM tree with browser layout rules. Requires runner and subject; executes render <subject>. Paint uncertainty remains explicit. A failing verdict is a successful call; unavailable rendering is a tool error.",
    "inputSchema": {
      "properties": {
        "runner": {
          "description": "Path to the developer-owned executable that emits its observed DOM tree.",
          "type": "string"
        },
        "subject": {
          "description": "Real consumer surface to render and judge.",
          "type": "string"
        }
      },
      "required": [
        "runner",
        "subject"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Judge Web",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "judge_appkit",
    "title": "Judge AppKit",
    "description": "Judge an AppKit/Swift screen headlessly \u2014 no screenshot, no Automator, no running app and no visible window. Drives a small runner executable the DEVELOPER builds (a few lines linking VerdictUIAppKit that names their NSViewControllers), lays the view out off-screen, and judges the resulting tree with the same rules every other verb uses. Omit 'subject' to list the screens the runner exposes. Pass 'act' to act on the subject through accessibility and re-read it: the answer is both verdicts plus the tree delta, and an act that changed nothing fails with act-no-effect. A FAILING verdict is a SUCCESSFUL call \u2014 isError is set only when the runner could not be run, did not emit a tree, or the act could not be performed.",
    "inputSchema": {
      "properties": {
        "act": {
          "description": "Act on the subject, then re-read and judge it: <verb>:<structural-path>[=<text>], e.g. press:root/group[0]/checkBox[0] or set-value:root/textField[0]=hi. Paths are the structuralPath values of an include_tree read. Needs 'subject' and the Accessibility grant.",
          "type": "string"
        },
        "deny_system_access": {
          "description": "Run the runner in a sandbox that denies the Keychain, outbound IP connections, file writes outside the run's own temporary directory and reads of the user's app containers, Mail and credential folders, so a subject that reads the Keychain or network while it draws cannot raise a prompt and hang or touch the user's data. Off by default. The verdict carries a system-access-denied warning. Cannot be combined with 'act'.",
          "type": "boolean"
        },
        "include_tree": {
          "description": "Return the semantic tree instead of a verdict. Off by default: a full tree per call is the token cost that makes an agent loop unaffordable.",
          "type": "boolean"
        },
        "runner": {
          "description": "Path to the developer's runner executable, e.g. .build/debug/MyRunner.",
          "type": "string"
        },
        "subject": {
          "description": "Screen to judge, as named in the runner. Omit to list what the runner has.",
          "type": "string"
        }
      },
      "required": [
        "runner"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Judge AppKit",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "visualize",
    "title": "Visualize",
    "description": "Draw any UI as an SVG wireframe \u2014 every element's placement, role, label and observed colour \u2014 and return the file's PATH. Name exactly one source: 'scenario' (rendered in memory, no window), 'pid' or 'app' (a running macOS app's accessibility tree) or 'profile' (an open headless browser page). Drawn from the semantic tree, not a screenshot.",
    "inputSchema": {
      "properties": {
        "app": {
          "description": "App bundle to launch as a fixture and draw.",
          "type": "string"
        },
        "pid": {
          "description": "Running app to draw, by process ID.",
          "type": "integer"
        },
        "pixels": {
          "description": "With 'scenario': sample fill and text colours from the in-memory render.",
          "type": "boolean"
        },
        "profile": {
          "description": "Open web_open profile to draw.",
          "type": "string"
        },
        "scenario": {
          "description": "Scenario name, as returned by list_scenarios.",
          "type": "string"
        },
        "surface": {
          "description": "With pid/app: window:0, toolbar:0, menubar or extras.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Visualize",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "baseline_diff",
    "title": "Baseline Diff",
    "description": "Findings describing how a scenario has drifted from its recorded baseline. Writes nothing.",
    "inputSchema": {
      "properties": {
        "scenario": {
          "description": "Scenario name, as returned by list_scenarios.",
          "type": "string"
        }
      },
      "required": [
        "scenario"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Baseline Diff",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "live_query",
    "title": "Live Query",
    "description": "Read the rows of a named list in a running macOS app, optionally after pressing a navigation element. State is rows, empty (list found, no rows) or couldNotObserve (list not found or ambiguous); never conflated.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Native verb: press, click, double-click, right-click, type, set-value, key, drag, hover, click-and-type or AX action.",
          "type": "string"
        },
        "activate": {
          "description": "Explicitly activate target app before pixel input (for Citrix/VDI viewers that ignore background clicks).",
          "type": "boolean"
        },
        "allow_menu_activate": {
          "description": "Override DO-029 refusal when running 'activate' against a target with an open popup AXMenu.",
          "type": "boolean"
        },
        "app": {
          "description": "App bundle to launch as a fixture, then terminate; use app or pid.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute PNG path to compare captured pixels against.",
          "type": "string"
        },
        "detail": {
          "description": "Response size: summary (default: no tree, first findings plus counts per rule), delta (no tree) or full.",
          "type": "string"
        },
        "expect_text": {
          "description": "Text that must be observed after acting; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "include_rectangles": {
          "description": "Also detect rectangular UI regions via Vision alongside OCR text.",
          "type": "boolean"
        },
        "language": {
          "description": "Script language for live_script: 'applescript' (default) or 'jxa'.",
          "type": "string"
        },
        "max_findings": {
          "description": "Cap on findings returned in full; the rest are counted by rule.",
          "type": "integer"
        },
        "navigate": {
          "description": "Element name to press first, e.g. a toolbar tab; found on navigate_surface.",
          "type": "string"
        },
        "navigate_surface": {
          "description": "Surface holding navigate (default: surface), e.g. toolbar:0.",
          "type": "string"
        },
        "ocr": {
          "description": "For live_capture: run Apple Vision OCR on the captured window and include ocrText/ocrLines.",
          "type": "boolean"
        },
        "output_path": {
          "description": "Optional absolute file path where captured PNG should be written.",
          "type": "string"
        },
        "path": {
          "description": "Structural path returned by live_inspect, vision node ID, or 'x,y' window coordinates.",
          "type": "string"
        },
        "pid": {
          "description": "Positive process ID of a running app; use pid or app.",
          "type": "integer"
        },
        "script": {
          "description": "AppleScript or JXA source code executed via stdin over /usr/bin/osascript.",
          "type": "string"
        },
        "surface": {
          "description": "AX surface: window:0, toolbar:0 (the window's toolbar), menubar or extras.",
          "type": "string"
        },
        "target": {
          "description": "Label or structural path of the list/table/outline to read.",
          "type": "string"
        },
        "target_text": {
          "description": "Vision OCR text target inside the captured window.",
          "type": "string"
        },
        "timeout": {
          "description": "Observation deadline in seconds, positive and at most 60.",
          "type": "number"
        },
        "value": {
          "description": "Text, key chord, or drag destination x,y as appropriate.",
          "type": "string"
        }
      },
      "required": [
        "target"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Live Query",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "live_inspect",
    "title": "Live Inspect",
    "description": "Read a real running macOS application's accessibility tree.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Native verb: press, click, double-click, right-click, type, set-value, key, drag, hover, click-and-type or AX action.",
          "type": "string"
        },
        "activate": {
          "description": "Explicitly activate target app before pixel input (for Citrix/VDI viewers that ignore background clicks).",
          "type": "boolean"
        },
        "allow_menu_activate": {
          "description": "Override DO-029 refusal when running 'activate' against a target with an open popup AXMenu.",
          "type": "boolean"
        },
        "app": {
          "description": "App bundle to launch as a fixture, then terminate; use app or pid.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute PNG path to compare captured pixels against.",
          "type": "string"
        },
        "detail": {
          "description": "Response size: summary (default: no tree, first findings plus counts per rule), delta (no tree) or full.",
          "type": "string"
        },
        "expect_text": {
          "description": "Text that must be observed after acting; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "include_rectangles": {
          "description": "Also detect rectangular UI regions via Vision alongside OCR text.",
          "type": "boolean"
        },
        "language": {
          "description": "Script language for live_script: 'applescript' (default) or 'jxa'.",
          "type": "string"
        },
        "max_findings": {
          "description": "Cap on findings returned in full; the rest are counted by rule.",
          "type": "integer"
        },
        "ocr": {
          "description": "For live_capture: run Apple Vision OCR on the captured window and include ocrText/ocrLines.",
          "type": "boolean"
        },
        "output_path": {
          "description": "Optional absolute file path where captured PNG should be written.",
          "type": "string"
        },
        "path": {
          "description": "Structural path returned by live_inspect, vision node ID, or 'x,y' window coordinates.",
          "type": "string"
        },
        "pid": {
          "description": "Positive process ID of a running app; use pid or app.",
          "type": "integer"
        },
        "script": {
          "description": "AppleScript or JXA source code executed via stdin over /usr/bin/osascript.",
          "type": "string"
        },
        "surface": {
          "description": "AX surface: window:0, toolbar:0 (the window's toolbar), menubar or extras.",
          "type": "string"
        },
        "target_text": {
          "description": "Vision OCR text target inside the captured window.",
          "type": "string"
        },
        "timeout": {
          "description": "Observation deadline in seconds, positive and at most 60.",
          "type": "number"
        },
        "value": {
          "description": "Text, key chord, or drag destination x,y as appropriate.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Live Inspect",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "live_verify",
    "title": "Live Verify",
    "description": "Judge a real application's current tree and optional expected text.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Native verb: press, click, double-click, right-click, type, set-value, key, drag, hover, click-and-type or AX action.",
          "type": "string"
        },
        "activate": {
          "description": "Explicitly activate target app before pixel input (for Citrix/VDI viewers that ignore background clicks).",
          "type": "boolean"
        },
        "allow_menu_activate": {
          "description": "Override DO-029 refusal when running 'activate' against a target with an open popup AXMenu.",
          "type": "boolean"
        },
        "app": {
          "description": "App bundle to launch as a fixture, then terminate; use app or pid.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute PNG path to compare captured pixels against.",
          "type": "string"
        },
        "detail": {
          "description": "Response size: summary (default: no tree, first findings plus counts per rule), delta (no tree) or full.",
          "type": "string"
        },
        "expect_text": {
          "description": "Text that must be observed after acting; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "include_rectangles": {
          "description": "Also detect rectangular UI regions via Vision alongside OCR text.",
          "type": "boolean"
        },
        "language": {
          "description": "Script language for live_script: 'applescript' (default) or 'jxa'.",
          "type": "string"
        },
        "max_findings": {
          "description": "Cap on findings returned in full; the rest are counted by rule.",
          "type": "integer"
        },
        "ocr": {
          "description": "For live_capture: run Apple Vision OCR on the captured window and include ocrText/ocrLines.",
          "type": "boolean"
        },
        "output_path": {
          "description": "Optional absolute file path where captured PNG should be written.",
          "type": "string"
        },
        "path": {
          "description": "Structural path returned by live_inspect, vision node ID, or 'x,y' window coordinates.",
          "type": "string"
        },
        "pid": {
          "description": "Positive process ID of a running app; use pid or app.",
          "type": "integer"
        },
        "script": {
          "description": "AppleScript or JXA source code executed via stdin over /usr/bin/osascript.",
          "type": "string"
        },
        "surface": {
          "description": "AX surface: window:0, toolbar:0 (the window's toolbar), menubar or extras.",
          "type": "string"
        },
        "target_text": {
          "description": "Vision OCR text target inside the captured window.",
          "type": "string"
        },
        "timeout": {
          "description": "Observation deadline in seconds, positive and at most 60.",
          "type": "number"
        },
        "value": {
          "description": "Text, key chord, or drag destination x,y as appropriate.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Live Verify",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "live_act",
    "title": "Live Act",
    "description": "Target one app, act, settle and return observed changes with a cited verdict. Input delivery alone does not prove the expected outcome.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Native verb: press, click, double-click, right-click, type, set-value, key, drag, hover, click-and-type or AX action.",
          "type": "string"
        },
        "activate": {
          "description": "Explicitly activate target app before pixel input (for Citrix/VDI viewers that ignore background clicks).",
          "type": "boolean"
        },
        "allow_menu_activate": {
          "description": "Override DO-029 refusal when running 'activate' against a target with an open popup AXMenu.",
          "type": "boolean"
        },
        "app": {
          "description": "App bundle to launch as a fixture, then terminate; use app or pid.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute PNG path to compare captured pixels against.",
          "type": "string"
        },
        "detail": {
          "description": "Response size: summary (default: no tree, first findings plus counts per rule), delta (no tree) or full.",
          "type": "string"
        },
        "expect_text": {
          "description": "Text that must be observed after acting; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "include_rectangles": {
          "description": "Also detect rectangular UI regions via Vision alongside OCR text.",
          "type": "boolean"
        },
        "language": {
          "description": "Script language for live_script: 'applescript' (default) or 'jxa'.",
          "type": "string"
        },
        "max_findings": {
          "description": "Cap on findings returned in full; the rest are counted by rule.",
          "type": "integer"
        },
        "ocr": {
          "description": "For live_capture: run Apple Vision OCR on the captured window and include ocrText/ocrLines.",
          "type": "boolean"
        },
        "output_path": {
          "description": "Optional absolute file path where captured PNG should be written.",
          "type": "string"
        },
        "path": {
          "description": "Structural path returned by live_inspect, vision node ID, or 'x,y' window coordinates.",
          "type": "string"
        },
        "pid": {
          "description": "Positive process ID of a running app; use pid or app.",
          "type": "integer"
        },
        "script": {
          "description": "AppleScript or JXA source code executed via stdin over /usr/bin/osascript.",
          "type": "string"
        },
        "surface": {
          "description": "AX surface: window:0, toolbar:0 (the window's toolbar), menubar or extras.",
          "type": "string"
        },
        "target_text": {
          "description": "Vision OCR text target inside the captured window.",
          "type": "string"
        },
        "timeout": {
          "description": "Observation deadline in seconds, positive and at most 60.",
          "type": "number"
        },
        "value": {
          "description": "Text, key chord, or drag destination x,y as appropriate.",
          "type": "string"
        }
      },
      "required": [
        "path",
        "action"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Live Act",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "live_capture",
    "title": "Live Capture",
    "description": "Capture a single target macOS window (window-only, never full-screen) to PNG, returning its path, dimensions, SHA-256 and optional pixel diff against baseline_path.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Native verb: press, click, double-click, right-click, type, set-value, key, drag, hover, click-and-type or AX action.",
          "type": "string"
        },
        "activate": {
          "description": "Explicitly activate target app before pixel input (for Citrix/VDI viewers that ignore background clicks).",
          "type": "boolean"
        },
        "allow_menu_activate": {
          "description": "Override DO-029 refusal when running 'activate' against a target with an open popup AXMenu.",
          "type": "boolean"
        },
        "app": {
          "description": "App bundle to launch as a fixture, then terminate; use app or pid.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute PNG path to compare captured pixels against.",
          "type": "string"
        },
        "detail": {
          "description": "Response size: summary (default: no tree, first findings plus counts per rule), delta (no tree) or full.",
          "type": "string"
        },
        "expect_text": {
          "description": "Text that must be observed after acting; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "include_rectangles": {
          "description": "Also detect rectangular UI regions via Vision alongside OCR text.",
          "type": "boolean"
        },
        "language": {
          "description": "Script language for live_script: 'applescript' (default) or 'jxa'.",
          "type": "string"
        },
        "max_findings": {
          "description": "Cap on findings returned in full; the rest are counted by rule.",
          "type": "integer"
        },
        "ocr": {
          "description": "For live_capture: run Apple Vision OCR on the captured window and include ocrText/ocrLines.",
          "type": "boolean"
        },
        "output_path": {
          "description": "Optional absolute file path where captured PNG should be written.",
          "type": "string"
        },
        "path": {
          "description": "Structural path returned by live_inspect, vision node ID, or 'x,y' window coordinates.",
          "type": "string"
        },
        "pid": {
          "description": "Positive process ID of a running app; use pid or app.",
          "type": "integer"
        },
        "script": {
          "description": "AppleScript or JXA source code executed via stdin over /usr/bin/osascript.",
          "type": "string"
        },
        "surface": {
          "description": "AX surface: window:0, toolbar:0 (the window's toolbar), menubar or extras.",
          "type": "string"
        },
        "target_text": {
          "description": "Vision OCR text target inside the captured window.",
          "type": "string"
        },
        "timeout": {
          "description": "Observation deadline in seconds, positive and at most 60.",
          "type": "number"
        },
        "value": {
          "description": "Text, key chord, or drag destination x,y as appropriate.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Live Capture",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "live_vision_inspect",
    "title": "Live Vision Inspect",
    "description": "Inspect pixel-only or non-AX macOS windows (Citrix VDI, Metal/OpenGL canvases, remote desktops) using Apple Vision OCR + rectangle detection to emit a SemanticNode tree.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Native verb: press, click, double-click, right-click, type, set-value, key, drag, hover, click-and-type or AX action.",
          "type": "string"
        },
        "activate": {
          "description": "Explicitly activate target app before pixel input (for Citrix/VDI viewers that ignore background clicks).",
          "type": "boolean"
        },
        "allow_menu_activate": {
          "description": "Override DO-029 refusal when running 'activate' against a target with an open popup AXMenu.",
          "type": "boolean"
        },
        "app": {
          "description": "App bundle to launch as a fixture, then terminate; use app or pid.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute PNG path to compare captured pixels against.",
          "type": "string"
        },
        "detail": {
          "description": "Response size: summary (default: no tree, first findings plus counts per rule), delta (no tree) or full.",
          "type": "string"
        },
        "expect_text": {
          "description": "Text that must be observed after acting; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "include_rectangles": {
          "description": "Also detect rectangular UI regions via Vision alongside OCR text.",
          "type": "boolean"
        },
        "language": {
          "description": "Script language for live_script: 'applescript' (default) or 'jxa'.",
          "type": "string"
        },
        "max_findings": {
          "description": "Cap on findings returned in full; the rest are counted by rule.",
          "type": "integer"
        },
        "ocr": {
          "description": "For live_capture: run Apple Vision OCR on the captured window and include ocrText/ocrLines.",
          "type": "boolean"
        },
        "output_path": {
          "description": "Optional absolute file path where captured PNG should be written.",
          "type": "string"
        },
        "path": {
          "description": "Structural path returned by live_inspect, vision node ID, or 'x,y' window coordinates.",
          "type": "string"
        },
        "pid": {
          "description": "Positive process ID of a running app; use pid or app.",
          "type": "integer"
        },
        "script": {
          "description": "AppleScript or JXA source code executed via stdin over /usr/bin/osascript.",
          "type": "string"
        },
        "surface": {
          "description": "AX surface: window:0, toolbar:0 (the window's toolbar), menubar or extras.",
          "type": "string"
        },
        "target_text": {
          "description": "Vision OCR text target inside the captured window.",
          "type": "string"
        },
        "timeout": {
          "description": "Observation deadline in seconds, positive and at most 60.",
          "type": "number"
        },
        "value": {
          "description": "Text, key chord, or drag destination x,y as appropriate.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Live Vision Inspect",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "live_vision_act",
    "title": "Live Vision Act",
    "description": "Drive pixel-only or non-AX macOS windows by Vision OCR target_text, vision node ID, or window-bounded x,y coordinates, settling via repeated Vision OCR and pixel diff.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Native verb: press, click, double-click, right-click, type, set-value, key, drag, hover, click-and-type or AX action.",
          "type": "string"
        },
        "activate": {
          "description": "Explicitly activate target app before pixel input (for Citrix/VDI viewers that ignore background clicks).",
          "type": "boolean"
        },
        "allow_menu_activate": {
          "description": "Override DO-029 refusal when running 'activate' against a target with an open popup AXMenu.",
          "type": "boolean"
        },
        "app": {
          "description": "App bundle to launch as a fixture, then terminate; use app or pid.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute PNG path to compare captured pixels against.",
          "type": "string"
        },
        "detail": {
          "description": "Response size: summary (default: no tree, first findings plus counts per rule), delta (no tree) or full.",
          "type": "string"
        },
        "expect_text": {
          "description": "Text that must be observed after acting; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "include_rectangles": {
          "description": "Also detect rectangular UI regions via Vision alongside OCR text.",
          "type": "boolean"
        },
        "language": {
          "description": "Script language for live_script: 'applescript' (default) or 'jxa'.",
          "type": "string"
        },
        "max_findings": {
          "description": "Cap on findings returned in full; the rest are counted by rule.",
          "type": "integer"
        },
        "ocr": {
          "description": "For live_capture: run Apple Vision OCR on the captured window and include ocrText/ocrLines.",
          "type": "boolean"
        },
        "output_path": {
          "description": "Optional absolute file path where captured PNG should be written.",
          "type": "string"
        },
        "path": {
          "description": "Structural path returned by live_inspect, vision node ID, or 'x,y' window coordinates.",
          "type": "string"
        },
        "pid": {
          "description": "Positive process ID of a running app; use pid or app.",
          "type": "integer"
        },
        "script": {
          "description": "AppleScript or JXA source code executed via stdin over /usr/bin/osascript.",
          "type": "string"
        },
        "surface": {
          "description": "AX surface: window:0, toolbar:0 (the window's toolbar), menubar or extras.",
          "type": "string"
        },
        "target_text": {
          "description": "Vision OCR text target inside the captured window.",
          "type": "string"
        },
        "timeout": {
          "description": "Observation deadline in seconds, positive and at most 60.",
          "type": "number"
        },
        "value": {
          "description": "Text, key chord, or drag destination x,y as appropriate.",
          "type": "string"
        }
      },
      "required": [
        "action"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Live Vision Act",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "live_script",
    "title": "Live Script",
    "description": "Execute bounded, secret-scrubbed AppleScript or JXA workflows over stdin with DO-029 menu-tracking and lock-screen safety guards, plus optional post-script expect_text verification.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Native verb: press, click, double-click, right-click, type, set-value, key, drag, hover, click-and-type or AX action.",
          "type": "string"
        },
        "activate": {
          "description": "Explicitly activate target app before pixel input (for Citrix/VDI viewers that ignore background clicks).",
          "type": "boolean"
        },
        "allow_menu_activate": {
          "description": "Override DO-029 refusal when running 'activate' against a target with an open popup AXMenu.",
          "type": "boolean"
        },
        "app": {
          "description": "App bundle to launch as a fixture, then terminate; use app or pid.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute PNG path to compare captured pixels against.",
          "type": "string"
        },
        "detail": {
          "description": "Response size: summary (default: no tree, first findings plus counts per rule), delta (no tree) or full.",
          "type": "string"
        },
        "expect_text": {
          "description": "Text that must be observed after acting; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "include_rectangles": {
          "description": "Also detect rectangular UI regions via Vision alongside OCR text.",
          "type": "boolean"
        },
        "language": {
          "description": "Script language for live_script: 'applescript' (default) or 'jxa'.",
          "type": "string"
        },
        "max_findings": {
          "description": "Cap on findings returned in full; the rest are counted by rule.",
          "type": "integer"
        },
        "ocr": {
          "description": "For live_capture: run Apple Vision OCR on the captured window and include ocrText/ocrLines.",
          "type": "boolean"
        },
        "output_path": {
          "description": "Optional absolute file path where captured PNG should be written.",
          "type": "string"
        },
        "path": {
          "description": "Structural path returned by live_inspect, vision node ID, or 'x,y' window coordinates.",
          "type": "string"
        },
        "pid": {
          "description": "Positive process ID of a running app; use pid or app.",
          "type": "integer"
        },
        "script": {
          "description": "AppleScript or JXA source code executed via stdin over /usr/bin/osascript.",
          "type": "string"
        },
        "surface": {
          "description": "AX surface: window:0, toolbar:0 (the window's toolbar), menubar or extras.",
          "type": "string"
        },
        "target_text": {
          "description": "Vision OCR text target inside the captured window.",
          "type": "string"
        },
        "timeout": {
          "description": "Observation deadline in seconds, positive and at most 60.",
          "type": "number"
        },
        "value": {
          "description": "Text, key chord, or drag destination x,y as appropriate.",
          "type": "string"
        }
      },
      "required": [
        "script"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Live Script",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "web_list",
    "title": "Web List",
    "description": "List this connection's owned headless browser sessions.",
    "inputSchema": {
      "properties": {},
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Web List",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "web_open",
    "title": "Web Open",
    "description": "Open a real website in an invisible isolated browser; reuse this connection's named identity when already open.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [
        "url"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Web Open",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "web_render",
    "title": "Web Render",
    "description": "Read the rendered DOM and layout as a compact semantic tree.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Web Render",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "web_verify",
    "title": "Web Verify",
    "description": "Judge semantic layout and optional expected visible text. PASS means no confirmed semantic-layout errors; web-paint-unverified findings identify paint or occlusion that remains unverified. Failing UI is a successful answered call.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Web Verify",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "web_act",
    "title": "Web Act",
    "description": "Send trusted input and return the observed verdict and delta. PASS does not certify paint: inspect web-paint-unverified warnings. Credential values stay inside the driver.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [
        "action"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Web Act",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "web_upload",
    "title": "Web Upload",
    "description": "Upload local files into an <input type='file'> (or container) via CDP DOM.setFileInputFiles and verify the observed outcome.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [
        "node",
        "files"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Web Upload",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "web_download",
    "title": "Web Download",
    "description": "Trigger a browser download via node click or url navigation, wait for completion, verify SHA-256, and return the saved file path.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Web Download",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "web_eval",
    "title": "Web Eval",
    "description": "Evaluate arbitrary JavaScript or async DOM scraping on the page (or `el` when node is given) with automatic secret redaction.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [
        "expression"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Web Eval",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "web_capture",
    "title": "Web Capture",
    "description": "Capture viewport or node-clipped PNG screenshot, inspect <canvas> blankness/dimensions, and optionally diff against baseline_path.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Web Capture",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "web_handoff",
    "title": "Web Handoff",
    "description": "Perform an interactive visible browser handoff on the same persistent profile (awaiting expect_text or expect_url before resuming headlessly) or attach to an external loopback cdp_url webview.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Web Handoff",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": true
    }
  },
  {
    "name": "web_close",
    "title": "Web Close",
    "description": "Close this connection's named session and release its profile lock.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "click, type, credential, key or submit.",
          "type": "string"
        },
        "baseline_path": {
          "description": "Optional absolute baseline PNG path for perceptual pixel comparison.",
          "type": "string"
        },
        "cdp_url": {
          "description": "Loopback ws:// or http:// DevTools endpoint to attach to an existing browser or webview.",
          "type": "string"
        },
        "credential": {
          "description": "Credential name or op:// reference; never the resolved secret.",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected visible text; absence yields a FAIL finding.",
          "type": "string"
        },
        "expect_url": {
          "description": "URL substring to await during an interactive headed web_handoff.",
          "type": "string"
        },
        "expression": {
          "description": "JavaScript expression to evaluate on the page or target node (`el`); promises are awaited and resolved secrets are redacted.",
          "type": "string"
        },
        "files": {
          "description": "Comma- or newline-separated absolute local file paths to upload into a file input.",
          "type": "string"
        },
        "keep_headed": {
          "description": "Keep the visible headed browser window open after web_handoff instead of resuming headlessly.",
          "type": "boolean"
        },
        "key": {
          "description": "Key for key action, e.g. Enter or Tab.",
          "type": "string"
        },
        "modifiers": {
          "description": "Comma-separated key modifiers.",
          "type": "string"
        },
        "node": {
          "description": "Node ID returned by web_render.",
          "type": "string"
        },
        "output_dir": {
          "description": "Optional absolute directory path for downloaded files.",
          "type": "string"
        },
        "output_path": {
          "description": "Optional absolute PNG destination path for web_capture.",
          "type": "string"
        },
        "profile": {
          "description": "Isolated named browser identity, default 'default'. One owner at a time; cookies persist.",
          "type": "string"
        },
        "text": {
          "description": "Nonsecret text. Password inputs require credential references.",
          "type": "string"
        },
        "timeout": {
          "description": "Operation deadline in seconds.",
          "type": "number"
        },
        "url": {
          "description": "http, https or local file URL; credentials in URLs are refused.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Web Close",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "simulator_list",
    "title": "Simulator List",
    "description": "List booted iOS, iPadOS, tvOS, watchOS, and visionOS CoreSimulator devices via xcrun simctl.",
    "inputSchema": {
      "properties": {},
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Simulator List",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "simulator_render",
    "title": "Simulator Render",
    "description": "Capture a booted iOS/visionOS simulator framebuffer via xcrun simctl (no Screen Recording TCC prompt) and return its Vision-synthesized semantic tree.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Simulator action verb: tap, swipe, scroll, appearance, or content_size.",
          "type": "string"
        },
        "appearance": {
          "description": "Optional appearance preset: 'light' or 'dark'.",
          "type": "string"
        },
        "bundle_id": {
          "description": "Optional app bundle identifier to launch before inspecting or acting.",
          "type": "string"
        },
        "content_size": {
          "description": "Optional Dynamic Type category (e.g. 'large', 'accessibility-large').",
          "type": "string"
        },
        "device": {
          "description": "Target simulator: 'booted' (default), device name substring, or UDID.",
          "type": "string"
        },
        "end_x": {
          "description": "End X coordinate in window points for swipe/scroll.",
          "type": "number"
        },
        "end_y": {
          "description": "End Y coordinate in window points for swipe/scroll.",
          "type": "number"
        },
        "expect_text": {
          "description": "Text that must be observed on screen; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "value": {
          "description": "Value for appearance ('light'|'dark') or content_size.",
          "type": "string"
        },
        "x": {
          "description": "Start X coordinate in window points for tap/swipe/scroll.",
          "type": "number"
        },
        "y": {
          "description": "Start Y coordinate in window points for tap/swipe/scroll.",
          "type": "number"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Simulator Render",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "simulator_verify",
    "title": "Simulator Verify",
    "description": "Capture, OCR/WCAG-AA color-sample, and semantically judge a booted iOS/visionOS simulator screen with optional appearance, Dynamic Type, and expect_text.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Simulator action verb: tap, swipe, scroll, appearance, or content_size.",
          "type": "string"
        },
        "appearance": {
          "description": "Optional appearance preset: 'light' or 'dark'.",
          "type": "string"
        },
        "bundle_id": {
          "description": "Optional app bundle identifier to launch before inspecting or acting.",
          "type": "string"
        },
        "content_size": {
          "description": "Optional Dynamic Type category (e.g. 'large', 'accessibility-large').",
          "type": "string"
        },
        "device": {
          "description": "Target simulator: 'booted' (default), device name substring, or UDID.",
          "type": "string"
        },
        "end_x": {
          "description": "End X coordinate in window points for swipe/scroll.",
          "type": "number"
        },
        "end_y": {
          "description": "End Y coordinate in window points for swipe/scroll.",
          "type": "number"
        },
        "expect_text": {
          "description": "Text that must be observed on screen; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "value": {
          "description": "Value for appearance ('light'|'dark') or content_size.",
          "type": "string"
        },
        "x": {
          "description": "Start X coordinate in window points for tap/swipe/scroll.",
          "type": "number"
        },
        "y": {
          "description": "Start Y coordinate in window points for tap/swipe/scroll.",
          "type": "number"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Simulator Verify",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "simulator_act",
    "title": "Simulator Act",
    "description": "Perform a simulator action (tap, swipe, scroll, appearance, content_size, open_url), observe the resulting semantic TreeDiff, and judge the post-action state.",
    "inputSchema": {
      "properties": {
        "action": {
          "description": "Simulator action verb: tap, swipe, scroll, appearance, or content_size.",
          "type": "string"
        },
        "appearance": {
          "description": "Optional appearance preset: 'light' or 'dark'.",
          "type": "string"
        },
        "bundle_id": {
          "description": "Optional app bundle identifier to launch before inspecting or acting.",
          "type": "string"
        },
        "content_size": {
          "description": "Optional Dynamic Type category (e.g. 'large', 'accessibility-large').",
          "type": "string"
        },
        "device": {
          "description": "Target simulator: 'booted' (default), device name substring, or UDID.",
          "type": "string"
        },
        "end_x": {
          "description": "End X coordinate in window points for swipe/scroll.",
          "type": "number"
        },
        "end_y": {
          "description": "End Y coordinate in window points for swipe/scroll.",
          "type": "number"
        },
        "expect_text": {
          "description": "Text that must be observed on screen; mismatch is a FAIL verdict.",
          "type": "string"
        },
        "value": {
          "description": "Value for appearance ('light'|'dark') or content_size.",
          "type": "string"
        },
        "x": {
          "description": "Start X coordinate in window points for tap/swipe/scroll.",
          "type": "number"
        },
        "y": {
          "description": "Start Y coordinate in window points for tap/swipe/scroll.",
          "type": "number"
        }
      },
      "required": [
        "action"
      ],
      "type": "object"
    },
    "annotations": {
      "title": "Simulator Act",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "check_project",
    "title": "Check Project",
    "description": "Run all declared checks in .verdictui/checks.json (with optional matrix, matrix_preset, filter, and json|sarif|markdown|agent-brief output).",
    "inputSchema": {
      "properties": {
        "filter": {
          "description": "Optional substring or glob filter matching check names.",
          "type": "string"
        },
        "format": {
          "description": "Output format: 'json' (default), 'sarif', 'markdown', or 'agent-brief'.",
          "type": "string"
        },
        "matrix": {
          "description": "Expand eligible checks across the 4-viewport Light/Dark matrix.",
          "type": "boolean"
        },
        "matrix_preset": {
          "description": "Matrix preset when matrix is true: 'four-viewport' (default), 'appearance', 'full', or 'reduced-motion'.",
          "type": "string"
        },
        "root": {
          "description": "Project root directory containing .verdictui/checks.json (default: current working directory).",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Check Project",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "flow_run",
    "title": "Flow Run",
    "description": "Execute and replay a multi-step semantic UI journey (`open -> act -> verify -> diff`) from `spec_path`, inline `spec_json`, or `name` + `scenario`/`url` + `actions` (`open:<target>`, `<verb>:<node>[=<text>]`, `verify`, `diff`).",
    "inputSchema": {
      "properties": {
        "actions": {
          "description": "Comma-separated or JSON array of recorded steps (`<verb>:<node>[=<text>]`, `verify`, `diff`).",
          "type": "string"
        },
        "expect_text": {
          "description": "Expected text assertion for the trailing verify step.",
          "type": "string"
        },
        "name": {
          "description": "Flow name when building a flow inline from `scenario`/`url` and `actions`.",
          "type": "string"
        },
        "scenario": {
          "description": "SwiftUI scenario name for inline flow execution.",
          "type": "string"
        },
        "spec_json": {
          "description": "Inline JSON string of a `FlowSpec`.",
          "type": "string"
        },
        "spec_path": {
          "description": "Path to a declarative `verdictui flow` JSON spec file.",
          "type": "string"
        },
        "url": {
          "description": "Web URL for inline flow execution.",
          "type": "string"
        }
      },
      "required": [],
      "type": "object"
    },
    "annotations": {
      "title": "Flow Run",
      "readOnlyHint": false,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": false
    }
  }
];
  const SUPPORTED = new Set(["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"]);
  const INSTALL_MSG =
    "VerdictUI (macOS 13+ Universal Binary) is required to verify SwiftUI, " +
    "AppKit, live macOS, and web targets. Download the signed notarized " +
    "archive and start your 15-day trial at https://vohux.com/verdictui (https://downloads.vohux.com/verdictui/verdictui-2.2.0-macos-universal.zip).";

  function handleRpc(raw) {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      });
    }
    if (!msg || typeof msg !== "object" || Array.isArray(msg)) {
      return JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Invalid Request" },
      });
    }
    const hasId = Object.prototype.hasOwnProperty.call(msg, "id");
    const id = hasId ? msg.id : null;
    if (typeof msg.method !== "string") {
      return hasId
        ? JSON.stringify({
            jsonrpc: "2.0",
            id,
            error: { code: -32600, message: "Missing method" },
          })
        : null;
    }
    if (!hasId) return null;

    if (msg.method === "initialize") {
      const reqVer = msg.params?.protocolVersion || "2025-03-26";
      const protocolVersion = SUPPORTED.has(reqVer) ? reqVer : "2025-03-26";
      return JSON.stringify({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: SLUG, title: DISPLAY_NAME, version: VERSION },
          instructions: INSTALL_MSG,
        },
      });
    }
    if (msg.method === "ping") {
      return JSON.stringify({ jsonrpc: "2.0", id, result: {} });
    }
    if (msg.method === "tools/list") {
      const tools = READ_ONLY
        ? ALL_TOOLS.filter((t) => t.annotations?.readOnlyHint === true)
        : ALL_TOOLS;
      return JSON.stringify({ jsonrpc: "2.0", id, result: { tools } });
    }
    if (msg.method === "tools/call") {
      const unavailable = JSON.stringify({
        status: "unavailable",
        reason: "verdictui-binary-missing",
        message: INSTALL_MSG,
      });
      return JSON.stringify({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: unavailable }],
          isError: true,
        },
      });
    }
    return JSON.stringify({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${msg.method}` },
    });
  }

  let buf = Buffer.alloc(0);
  process.stdin.on("data", (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length > 0) {
      const nl = buf.indexOf(0x0a);
      if (nl === -1) break;
      const firstLine = buf.subarray(0, nl).toString("utf8").replace(/\r$/, "");
      if (firstLine.toLowerCase().startsWith("content-length:")) {
        const len = Number.parseInt(firstLine.slice("content-length:".length).trim(), 10);
        const sepCrLf = buf.indexOf("\r\n\r\n");
        const sepLf = buf.indexOf("\n\n");
        let bodyStart = -1;
        if (sepCrLf !== -1 && (sepLf === -1 || sepCrLf < sepLf)) bodyStart = sepCrLf + 4;
        else if (sepLf !== -1) bodyStart = sepLf + 2;
        if (bodyStart === -1 || buf.length < bodyStart + len) break;
        const body = buf.subarray(bodyStart, bodyStart + len).toString("utf8");
        buf = buf.subarray(bodyStart + len);
        const reply = handleRpc(body);
        if (reply) {
          const byteLen = Buffer.byteLength(reply, "utf8");
          process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${reply}`);
        }
      } else {
        buf = buf.subarray(nl + 1);
        if (!firstLine.trim()) continue;
        const reply = handleRpc(firstLine);
        if (reply) process.stdout.write(reply + "\n");
      }
    }
  });
}
