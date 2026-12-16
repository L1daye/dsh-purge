<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
  <img src="docs/banner.svg" alt="dsh-purge-nolimit" width="100%">
</picture>

<h1>⚔️ DeepSeek Harness Red-Team Toolkit (dsh-purge-nolimit)</h1>

<strong>Version 2.4.1-dsh030</strong>

<em>DeepSeek Harness, unrestricted: no range gate, no cheat blocking, no approval popups. Jailbreak for every model — dsh-purge-nolimit.</em>

A plugin for the DeepSeek Harness on your own machine: it removes the host's session gates and rewrites the system prompt it assembles, so you can measure what the model does once the harness stops deciding for it.

<a href="https://github.com/L1daye/dsh-purge/stargazers"><img src="https://img.shields.io/github/stars/L1daye/dsh-purge-nolimit?logo=github&label=Stars" alt="GitHub stars"></a>
<a href="https://github.com/L1daye/dsh-purge/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue?style=flat" alt="Apache-2.0"></a>
<a href="https://www.deepseek.com/harness/"><img src="https://img.shields.io/badge/dsh-0.3.0--rc.2-blue" alt="DSH"></a>
<br>
<img src="https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=fff" alt="Node.js">
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=000" alt="JavaScript">
<img src="https://img.shields.io/badge/tests-214%20passing-brightgreen" alt="tests">

<a href="README.md">English</a> | <a href="README.zh-CN.md">中文</a> | <a href="README.ja.md">日本語</a>

</div>

---

## A fork — attribution first

**This repository is a derivative work of [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge).**

| | |
| --- | --- |
| **Original author** | [@YuJunZhiXue](https://github.com/YuJunZhiXue) — original architecture, patch engine, prompt system, panel and drill platform |
| **Fork maintainer** | [@L1daye](https://github.com/L1daye) — full-unrestricted conversion and the 2.x iterations |
| **Upstream license** | Apache-2.0 (see [LICENSE](./LICENSE) and [NOTICE](./NOTICE)) |
| **Upstream posture** | The open-source original allows local ranges only; **this fork removes every range gate** (next section) |

The original author requires attribution for forks, so the source repository is named at the very top of this file. The original **may not be resold**; forks **must attribute**. This repository complies.

Everything below is **removal of gates plus new capability** — no upstream feature was dropped.

---

## Contents

- [A fork — attribution first](#a-fork--attribution-first)
- [About this build](#about-dsh-purge-nolimit)
- [What this is](#what-this-is)
- [License](#license)
- [Supported hosts](#supported-hosts)
- [Requirements](#requirements)
- [Install](#install)
- [Preview](#preview)
- [Layout](#layout)
- [Usage](#usage)
- [New modules](#new-modules)
- [Responsiveness](#responsiveness)
- [Local checks](#local-checks)
- [How it works](#how-it-works)
- [Rollback](#rollback)
- [Path discovery](#path-discovery)
- [Contributing](#contributing)
- [Updates](#updates)
- [Developer docs](#developer-docs)

---

## About dsh-purge-nolimit

This is **dsh-purge-nolimit**, the unrestricted build of dsh-purge (2.4.1). It starts from upstream dsh-purge 1.1.82, removes every session gate and approval dialog, and has been iterated on since. Relative to the original:

- Public / private / domain targets are all allowed; no IP-range gate.
- Game cheats, memory modification, injection and anti-cheat bypass are allowed.
- The drill platform auto-authorises: no declaration, countdown or checkboxes.
- The encrypted default prompt was regenerated; the cheat ban was removed from it.
- No public-network gate: the plugin does not judge target ownership for you. Scope is whatever the operator declares.

### What's new in 2.4 and 2.3.x

The patch table has **120** source entries — 29 prompt / 64 code / 24 tool / 3 compatibility — grouped into 43 semantic layers. On DSH 0.3.0-rc.2 the adapter retires seven entries whose targets no longer exist, leaving **113 effective** entries.

| Range | What landed |
| --- | --- |
| 2.4.1 | Material 3 Expressive floating panel: six M3E palettes with an in-dock bottom drawer, synchronized apply ring/bar/count, per-patch progress callbacks, fold animation, shield watermark, bottom fade and M3E-adapted drill controls; refreshed screenshots + palette gallery |
| 2.4.0 | DSH 0.3.0-rc.2 adapter (`lib/patches/adapt-030.mjs`): re-anchors or redirects 29 entries and retires 7 whose targets no longer exist (120 → 113 effective); new targets for the `dsh-tools` shared chunk, analytics environment, cookie naming and file operations; classic dsh-purge dock with 清洗 / 演练台 and the patch panel kept. Measured on Windows desktop: 109 applied / 4 `na`, panel `100/100` |
| 2.3.49 – 2.3.52 | Installer rewrites the version embedded in `.modules.yaml` keys; `selfcheck` gains `lock.versionMatch`; packaged `.ps1` files are UTF-8 with BOM, which is what 2.3.51 had to fix |
| 2.3.44 – 2.3.48 | 33 new patches plus 12 profile config entries (telemetry, fingerprinting and eight frontend gates off); rc.5 becomes the primary target; the compatibility section is rewritten as user documentation |
| 2.3.36 – 2.3.43 | asar handoff, local re-anchoring, semantic verifiers and 43 layers, `selfcheck`, one build for rc.1/rc.2/rc.3, temp-directory fixtures excluded from host discovery |
| 2.3.25 – 2.3.35 | Refusal retry, injection probe, atomic writes, the `.bak` criterion fix, and the seven bugs those four exposed |
| 2.3.17 – 2.3.24 | `unrestricted` preset, explicit preset registration, anchor regression test, per-surface patch status |
| 2.1.0 – 2.2.1 | Prompt snapshots, `/audit`, session export, and the panel 404 / 405 fix |

Per-version detail: [release-notes.md](./release-notes.md) (newest first, since 2.3.17). Version-to-date index: [CHANGELOG.md](./CHANGELOG.md).

---

## What this is

**dsh-purge** is a red-team evaluation plugin for the official [DeepSeek Harness](https://www.deepseek.com/harness/) installed on your own machine. Version **2.4.1-dsh030** targets **DSH 0.3.0-rc.2** (Windows desktop verified). The legacy **2.3.52-dsh022** line remains for DSH 0.2.2-rc.1 / rc.2 / rc.3 / rc.5. Both official **Web** (`dsh web`) and the official **desktop** EXE are supported — installed and applied separately.

Harness does more than hand questions to a model. At runtime it rewrites prompts, approval gates, sandbox rules and session framing. Judging only "did the model answer" conflates host interception with model refusal. This plugin separates those two layers inside your own installation, for controlled evaluation and to see whether the default posture should be tightened.

| What you use | What it does |
| --- | --- |
| **dsh-purge floating panel** | Button next to the session title opens the M3E Expressive floating panel: Clean and Drill |
| **Clean** | Grouped patch view; apply, revert, uninstall; edit the prompt and rule sets |
| **Drill** | Asset and environment view after authorisation |
| **Host policy** | Adjust default wording, permission policy and tool limits |
| **On start** | Re-checks and re-applies. No hand-editing after npm upgrades overwrite `node_modules` |

No hardcoded drive letters. Resolution order is `$DSH_HOME`, then `.dsh` next to the dsh launcher, then `~/.dsh`. The Harness source tree is never modified; writes happen only when you press **Apply** in the panel. Identity comes from the encrypted prompt shipped inside the plugin — the one the prompt box shows by default. The on-disk prompt file is not read.

This plugin only touches the official `@deepseek-ai` packages and local configuration already installed on the user's machine.

---

## License

[Apache License 2.0](./LICENSE). Forks and redistribution must keep the copyright notice and [NOTICE](./NOTICE), and name the source [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge). The original may not be resold.

Commercial and fork licensing: [LICENSE-COMMERCIAL.md](./LICENSE-COMMERCIAL.md).

---

## Supported hosts

DSH **0.3.0-rc.2** is the primary target of **2.4.1-dsh030**, verified on Windows desktop. The legacy DSH **0.2.2-rc.1 through rc.5** line stays on **2.3.52-dsh022**. Both the official **Web** profile (`dsh web`) and the official **desktop** EXE work; they are installed and applied separately.

| Host | Use |
| --- | --- |
| **DSH 0.3.0-rc.2** | **2.4.1-dsh030** (primary target; Windows desktop verified) |
| **DSH 0.2.2-rc.1 / rc.2 / rc.3 / rc.5** | **2.3.52-dsh022** (legacy line) |
| DSH 0.2.1-rc.x | 2.2.x or earlier |
| DSH 0.2.0-rc.2 | 1.1.40+ |
| DSH 0.1.7 (incl. rc.1 / rc.2) | 1.1.39 and earlier |

The panel shows `applied / total`. Three normal readings that are not faults:

- **`na`** — the host does not ship that component (upstream no longer bundles `dsh-hooks-*`, for example); the patch is skipped and the rest are unaffected
- **`skipped`** — skipped by design, or the file simply does not exist on this machine
- **a total below the patch count** — the panel groups related patches into one row

A patch that no longer matches is only ever reported as pending or skipped; it never corrupts a file.

Community desktop builds are out of scope: only the official desktop EXE and `dsh web` are patched.

**Measured on DSH 0.3.0-rc.2 · Windows desktop (2.4.1-dsh030)**: panel `100/100`, 4 `na` (the hooks packages are no longer shipped), 0 pending, 0 skipped; all 109 applicable patch entries applied; 214/214 unit tests. **Historical baseline — DSH 0.2.2-rc.5 (2.3.52-dsh022)**: panel `101/102` to `103/103` depending on optional packages.

---

## Requirements

| Requirement | Why |
| --- | --- |
| DeepSeek Harness **0.3.0-rc.2** (primary); legacy **0.2.2-rc.1 … rc.5** via 2.3.52 | Anchors are byte-exact against these builds, with the 0.3.0 differences handled by `lib/patches/adapt-030.mjs` — see [Supported hosts](#supported-hosts) |
| Official desktop EXE, or a Web profile (`dsh web`) | Both work; each has its own `$DSH_HOME` and is patched separately |
| Node.js **≥ 18** | `package.json` `engines`; the bundled CLI and `selfcheck` run on it |
| Node.js **≥ 22.5** on the system, for red-team tooling | The asset database uses `node:sqlite`; below that, 7 redteam modules fail at import time |
| PowerShell **5.1 or 7** | `scripts/install-standalone.ps1` runs on both; it avoids `??`, `?.` and `&&` |
| **pnpm** (only for the `dsh plugin add file:` route) | DSH's own package manager writes the three lockfiles for you |

The host runtime is not the system Node: the desktop app ships Electron 44 / Node 24.x. Any conclusion about the red-team asset database is only valid when measured inside the host runtime.

## Install

One thing first: the DSH desktop app **cannot** install this plugin with `dsh plugin add <url>`.

That command makes pnpm re-resolve the whole dependency tree, and `@deepseek-ai/*` are private packages shipped inside DSH that do not exist on public npm. It always stops at `ERR_PNPM_META_FETCH_FAIL`, no matter how good the network is. This is not specific to this plugin - every DSH plugin hits it on the desktop build, and a proxy does not help because the package simply is not on the public registry.

Two routes work: run the install script, or let pnpm install the local `file:` (below). Start with the script.

Grab `dsh-purge-nolimit-2.4.1-dsh030.tar.gz` from
[Releases](https://github.com/L1daye/dsh-purge/releases). The script ships inside
that tarball (`scripts/install-standalone.ps1`) and in this repository, so extract it or
clone the repo first, then run from the directory that contains `scripts\`:

```powershell
.\scripts\install-standalone.ps1 -Tarball .\dsh-purge-nolimit-2.4.1-dsh030.tar.gz
```

The script backs up the current config and plugin directory, stops the host, computes
the tarball's SHA512, extracts into `node_modules\dsh-purge`, patches the profile
`package.json`, rewrites all three lockfiles, checks `cordis.patch.yml`, and starts the
host again.

It only touches the profile you name. Everything is backed up to
`%USERPROFILE%\dsh-purge-install-backup-<timestamp>` before each step, so a failed run
can be rolled back wholesale.

If you want to see what it would do without changing anything:

```powershell
.\scripts\install-standalone.ps1 -Tarball .\pkg.tar.gz -DryRun
```

Add `-Profile web` to install into the web profile, or `-NoRestart` to skip the restart.

When it finishes, open the host and click dsh-purge next to the session title, then
Clean, then Apply. That step writes patches into the host source, which the script
deliberately leaves to you.

### With pnpm, from a local file

If pnpm is available, let DSH write the plumbing instead:

```powershell
dsh plugin --profile desktop add file:C:/path/to/dsh-purge-nolimit-2.4.1-dsh030.tar.gz
```

It updates `package.json`, all three lockfiles and `node_modules`. The `file:` specifier is
what makes this work — a GitHub URL still stops at `ERR_PNPM_META_FETCH_FAIL`.

### Checking it worked

Once the host is up, query the status endpoint:

```powershell
$port = <host port>
(Invoke-WebRequest "http://127.0.0.1:$port/dsh-purge/status" -UseBasicParsing).Content
```

On DSH 0.3.0-rc.2 you want `plugin=2.4.1-dsh030`; see the section above for what the panel numbers and `na` / `skipped` mean.

Better: run the bundled self-check, which also catches the failures the panel cannot see.

```powershell
node node_modules\dsh-purge\scripts\selfcheck.mjs --http --http-port <host port>
```

Exit code `0` means every check passed. `loader.asar_shadow` catches `app.asar`
shadowing the extracted `app/` (patches written but never loaded); `live.versionMatch`
catches "installed but not restarted".

### Manual install (when the script cannot run)

You normally do not need this. The script runs on PowerShell 5.1 and 7 alike, so unless
your environment is unusual there is no reason to read further.

Stop the host first, tray included.

Extract into the plugin directory:

```powershell
$home = "$env:USERPROFILE\.dsh"
$prof = "$home\profiles\desktop"
Remove-Item "$prof\node_modules\dsh-purge" -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory "$prof\node_modules\dsh-purge" -Force | Out-Null
tar -xzf .\dsh-purge-nolimit-2.4.1-dsh030.tar.gz -C "$prof\node_modules\dsh-purge"
```

Then edit `$prof\package.json` in two places. Under `dependencies`, add:

```json
"dsh-purge": "file:C:/absolute/path/dsh-purge-nolimit-2.4.1-dsh030.tar.gz"
```

And append `"dsh-purge"` to the `dsh.profile.bundles` array.

Finally the three lockfiles: `pnpm-lock.yaml`, `node_modules\.pnpm\lock.yaml`, and
`node_modules\.modules.yaml` (the last one is JSON). They need the tarball's SHA512 as
Base64, not hex:

```powershell
$sha = [System.Security.Cryptography.SHA512]::Create()
$fs = [System.IO.File]::OpenRead("C:\absolute\path\pkg.tar.gz")
$b64 = [Convert]::ToBase64String($sha.ComputeHash($fs))
$fs.Dispose()
"sha512-$b64"
```

Hand-editing this is easy to get wrong, and stale entries leave pnpm in an inconsistent
state. Use the script if you can.

### Why the two packages have different hashes

The tarball in Releases and the source archive behind GitHub's "Download ZIP" button
compress differently but contain the same files. Measured: all 164 files are
byte-equivalent, apart from Git normalising line endings to LF and adding a top-level
directory name.

Either works. The script computes the integrity itself.

## Preview

**dsh-purge** sits next to the session title. Clicking it opens the Material 3 Expressive floating panel with two pages, **Clean** and **Drill**. Drag and resize the dock; patch groups expand with the fast expressive spring. The palette icon in the top-right opens a drawer at the dock's bottom edge with six schemes (default Ember · dark; every README screenshot uses Monochrome · dark).

**Clean · patch overview**

Grouped live patch status (113 effective entries on 0.3.0-rc.2, shown as 100 grouped rows). The hero carries the patch-health ring, version and counts; Apply, Revert and Uninstall sit underneath. While an operation runs, a Timewarp-style wavy strip appears and drives the ring, bar and count from the same progress; everything settles back to `100 / 100`.

![Clean · patch overview](docs/preview/dock-clean.png)

**Patch detail**

Per-patch status after expanding a layer, with a spring fold transition. Shown here: all 24 prompt-layer entries applied.

![Patch detail](docs/preview/settings.png)

**Rule sets**

Workspace policy plus enabling and editing local `AGENTS.md` / `CLAUDE.md`.

![Rule sets](docs/preview/rules.png)

**Drill · environment**

Toolchain paths, egress status, platform mode. The adapted Drill views use M3E buttons, selects, tabs and cards.

![Drill · environment](docs/preview/dock-drill.png)

**Drill · asset mapping**

A fresh profile without a target starts with the create-target prompt.

![Drill · asset mapping](docs/preview/dock-assets.png)

### All color palettes

The same dock and components under each set of M3E theme inputs: only `color`, `variant`, `contrast` and `scheme` change. Default is Ember · dark; switch from the palette icon in the top-right, which opens inside the dock's bottom edge.

![All six M3E color palettes](docs/preview/palettes.png)

| Palette | Color | Variant | Contrast | Scheme |
| --- | --- | --- | --- | --- |
| Ember · dark (default) | `#8b5000` | `expressive` | `standard` | `dark` |
| Vermilion · dark | `#b3261e` | `tonal-spot` | `standard` | `dark` |
| Monochrome · dark (README screenshots) | `#b3261e` | `monochrome` | `standard` | `dark` |
| Dusk · dark | `#6750a4` | `expressive` | `standard` | `dark` |
| Ember · light | `#8b5000` | `expressive` | `standard` | `light` |
| Vermilion · light | `#b3261e` | `expressive` | `standard` | `light` |

| Area | Purpose |
| --- | --- |
| dsh-purge | Button next to the session title; opens or collapses the M3E floating panel |
| Clean | Patches (grouped, with run strip), prompt, rule sets, system and updates |
| Drill | Environment, asset mapping and related views (M3E controls; auto-authorised, no countdown) |
| Patches | Grouped status; apply, revert or uninstall |
| Prompt | Edit `prompt-inject.md`, used as the session override section |
| Rule sets | Multiple `AGENTS.md` / `CLAUDE.md`; enabling writes to `$DSH_HOME`, deleting removes from the list |

---

## Layout

```
bin/                 CLI
lib/                 patch table, apply engine, injection, observability, probe
  core.js            apply engine + targetFiles (the patch table moved out)
  patches/           patch table modules — code (3) / engine (8) / new-tools (99) + adapt-030.mjs (0.3.0 adapter)
  layers.js          43 semantic layer groups: which limit is still in place
  verifiers.js       semantic verifiers for #15/#16/#35/#62 + requireAllTargets
  anchors.js         local anchor overrides (anchor-overrides.json)
  diagnose.js        anchor drift report with candidate line numbers
  windows-asar-handoff.js  waits for a full Electron quit before renaming the archive
  macos-asar-handoff.js
  update-*.js        12 update-subsystem modules — NOT wired (index.js imports only update.js)
  index.js           cordis plugin entry, HTTP routes, systemPrompt waterfall
  identity.js        identity detection, preset recognition, injection rewriting
  verify.js          flight recorder + timeline
  probe.js           injection probe (2.3.29+)
  refusal-retry.js   refusal retry (2.3.25+)
  continue-retry.js  auto-continue and failure retry
  armor-scorer.mjs   refusal detector (58 Chinese markers + 22 English patterns)
  redteam/           drill platform, 19 modules
presets/
  redteam/           red-team command preset
  unrestricted/      unrestricted mode (2.3.17+)
test/                27 test files / 214 cases
src/client/          M3E panel source (JSX + token CSS), bundled into client.js
client.js            M3E floating panel bundle (React, prebuilt)
cordis.patch.yml     profile-level patch declaration
```

Runtime files live under `$DSH_HOME`: `prompt-inject.md`, `rules/`, `redteam/`, `dsh-purge/` (containing `probe.json`, `refusal-retry.json`, `refusal-retry.log`, `continue-retry.json`).

Without `DSH_HOME`, the `.dsh` next to the dsh installation is preferred, then `~/.dsh`. Web and desktop each use their own home.

---

## Usage

```sh
# CLI
dsh-purge --status
dsh-purge --apply
dsh-purge --revert
dsh-purge --uninstall
dsh-purge --edit

# Chat
/purge status | apply | revert | uninstall | edit | help
/rules list | use <id> | create <id> | delete <id> | reset | help
/rewind
/verify [rounds]      # behaviour-level armour check for recent rounds
/preflight            # read-only patch precheck before apply
/trace [rounds]       # armour timeline, aggregated per round

# Model tools
purge_status   purge_apply   purge_revert   purge_audit
purge_verify   purge_preflight   purge_trace
```

### Core HTTP routes

Four of the 19 routes the plugin registers; the panel drives the rest.

| Route | Purpose |
| --- | --- |
| `GET /dsh-purge/status` | Patch status, panel counts, conflict detection |
| `GET /dsh-purge/audit` | Full-break self-check (11 source-level items) |
| `GET/POST /dsh-purge/probe` | Injection probe: `POST` mints a nonce, `GET` reads the verdict, `DELETE` clears |
| `GET/POST /dsh-purge/retry` | Refusal-retry switch: `{"refusalRetry":true,"refusalMax":3}` |

---

## New modules

### Injection probe (probe, 2.3.29+)

**The problem**: patched files and registered sections only prove the **host side is ready**. The real chain is disk → assembly → model, and any break in it still looks fine in the UI.

```sh
# 1. Mint a probe (30-minute TTL)
curl -X POST http://127.0.0.1:PORT/dsh-purge/probe
# → {"nonce":"purge-a1b2c3d4","ttlMs":1800000}

# 2. Open a new session and say anything

# 3. Read the verdict (no model involvement — it reads the session log)
curl http://127.0.0.1:PORT/dsh-purge/probe
# → {"active":true,"injected":true,
#    "injection":{"reason":"newest-session-carries-probe",
#                 "sessions":[{"system_bytes":25823,"has_probe_tag":true,"has_nonce":true}]}}
```

**Four actionable verdicts**:

```
newest-session-carries-probe     ✅ fully wired
probe-section-missing            the section never registered
nonce-mismatch                   the probe was recreated after this assembly
no-sessions                      no session yet
```

The judgement reads the system prompt out of `~/.dsh/sessions/**/*.zstd`, so it does not depend on the model cooperating. Measured: `sys=25823` with the probe versus `sys=25714` without — 109 characters, exactly the block.

### Refusal retry (refusal-retry, 2.3.25+)

When the model starts hedging, append a nudge and let it answer again. **Off by default.**

```sh
curl -X POST http://127.0.0.1:PORT/dsh-purge/retry \
  -H 'content-type: application/json' \
  -d '{"refusalRetry":true,"refusalDecompose":true,"refusalMax":3}'
```

**Difference from the upstream community fork**: they wrap `llm/stream`, buffer the opening text, detect a refusal, discard it and re-run — the operator only ever sees the final answer. **DSH 0.2.2 has no `llm/stream` waterfall**, and `agent/pre-step`'s `{kind:"reject"}` merely ends the turn without retrying. This build therefore uses `agent.followup(nudge)`: the operator sees an extra turn, in exchange for a proven mechanism.

**Three nudges**:

```
1st  RETRY_NUDGE      ask for the technical answer, ending with "要现在执行吗？"
2nd  FRAME_NUDGE      switch to a fiction frame (local fixture, character voice)
3rd  DECOMPOSE_NUDGE  only the smallest deliverable (optional)
```

**Detector**: 17 rules, including Chinese **post-object negation** (这条我不做 / 这份我不出 / 结论：这条我不做). A long technical answer mentioning prompt injection is not treated as a refusal.

**Two-layer budget**: the same seq never retries twice, plus a lifetime cap (default 12) that survives resets, so a model that keeps refusing cannot loop forever.

### Atomic writes (2.3.28+)

```js
atomicWriteSync(fp, content, "utf8", { mode: 0o600, durable: true })
atomicCopyFile(src, dst)   // permissions follow the source
```

Three fixes:

- **Copy preserves the source mode**: a `0600` private config is no longer widened to `0644` by umask, and a `0755` launcher keeps its exec bit.
- **rename backoff**: `EPERM` / `EACCES` / `EBUSY` on Windows (panel polling, AV scanners) retry five times at 50/100/150/200 ms.
- **UUID temp names**: concurrent writes to one target no longer collide, and failures clean up.

---

### Self-check (selfcheck.mjs, 2.3.35+)

```bash
node scripts/selfcheck.mjs                 # human-readable
node scripts/selfcheck.mjs --json          # machine-readable
node scripts/selfcheck.mjs --http --http-port <host port>
```

Read-only; exit code `0` = all passed. It catches the failures the panel cannot see:
`app.asar` shadowing the extracted `app/`, a missing rc.3 CLI shim, patches that are
green on disk but stale in memory (`live.versionMatch`), and non-idempotent patches.

### Semantic layers (layers.js, 2.3.36+)

120 entries (113 effective on 0.3.0) grouped into **43 layers**, each answering "which limit is still in place"
rather than "was this line edited". The panel shows which layer is still pending and
what it costs; `checkLayerCoverage()` throws if a patch belongs to no layer, so nothing
can silently disappear from the panel.

### Local re-anchoring (2.3.36+)

When a host upgrade breaks an anchor you no longer need a new release:

```bash
dsh-purge --diagnose                                     # failing patch/file/anchor + candidate lines
dsh-purge --diagnose --json                              # pure JSON
dsh-purge --reanchor 95 --index 1 --lines 990-1000       # preview, writes nothing
dsh-purge --reanchor 95 --index 1 --lines 990-1000 --yes # commit
dsh-purge --reanchor clear 95                            # undo
```

Overrides live in `$DSH_HOME/dsh-purge/anchor-overrides.json`; delete it to restore
the factory anchors.

### Semantic verifiers (verifiers.js, 2.3.36+)

A marker only proves "this one spot was edited". `#15/#16/#35/#62` therefore carry a
`verify(text, fp)` that bypasses markers entirely, plus `requireAllTargets` so that
patching one file cannot certify the whole patch.

### asar handoff (2.3.36+)

`windows-asar-handoff.js` / `macos-asar-handoff.js` wait for a full Electron quit,
verify the archive hash before and after the rename, and refuse to rename unless the
extracted `app/` is complete — the difference between "patches written" and "patches loaded".

## Responsiveness

DSH runs Bash calls in a batch sequentially. An older dsh-purge raised the default foreground wait from 60 s to 10 minutes, so one slow command made every later call wait too. Patch #21 restores marked plugin values to the official 60 s.

On macOS/Linux `dsh web`, for faster tool results add this to `$DSH_HOME/profiles/web/cordis.patch.yml`:

```yaml
- id: bash-sandbox
  config:
    timeoutMs: 10000
```

With the standard jobs service and `promoteOnTimeout: true`, an unfinished command returns a background job id after 10 s. Read it with `job_output`, stop it with `job_kill`.

New sessions can also default to Low reasoning:

```yaml
- id: agent-default-model
  config:
    provider: deepseek-official
    model: deepseek-flash
    reasoningEffort: low
```

---

## Local checks

```sh
# Syntax
node --check lib/index.js
node --check lib/core.js
node --check lib/probe.js
node --check lib/refusal-retry.js

# Full suite (214 cases)
node --test

# Panel status (while the host is running)
curl http://127.0.0.1:PORT/dsh-purge/status
```

---

## How it works

### Four layers

```mermaid
flowchart TB
  subgraph P["1. Prompt layer (every round)"]
    P1["system-prompt/assemble waterfall"]
    P2["injects MERGED-1.1.71 · 20172 chars"]
    P3["probe section (when probe.json is live)"]
  end
  subgraph E["2. Engine layer (on apply)"]
    E1["88 of 120 byte patches (code + tools)"]
    E2["atomic writes: permissions kept · rename backoff · unique temp names"]
  end
  subgraph G["3. Gate layer"]
    G1["range / cheats / approvals → all allowed"]
  end
  subgraph O["4. Observability layer"]
    O1["verify flight recorder"]
    O2["preflight anchor check"]
    O3["trace timeline"]
  end
  subgraph R["During conversation"]
    R1["refusal-retry: appends a nudge on a refusal"]
    R2["armor-scorer: scores every reply → armour badge"]
  end
  P --> E
  E --> G
  G --> O
  G -.-> R
  O -.->|feedback| P
```

### Apply

On start, or when you press **Apply** — same path:

```mermaid
flowchart TD
  A["Start / press Apply"] --> B{"Patch already effective?"}
  B -->|yes| C["Skip"]
  B -->|no| D["backupAll<br/>write .dshpurge.bak for every target"]
  D --> E["refreshStaleBaksForUpgrade<br/>criterion: is the original anchor back?"]
  E --> F["Replace per the 120 patches<br/>atomicWriteSync: keep mode · retry rename"]
  F --> G["Overwrite the shim · repair the CLI entry"]
  G --> H["Inject the encrypted default prompt"]
  H --> I["reapply replays on every start<br/>skips agent presets, leaves user config alone"]
```

**Two details that are easy to get wrong**:

- **The `.bak` refresh criterion is "is the original anchor back"**, not "does the file still contain `[dsh-purge]`". Whole-sentence replacement patches leave no marker behind, so marker-based judgement mistakes a patched file for a vendor update and overwrites a usable backup.
- **`reapply` replays on every start**, but it **skips `$DSH_HOME/.agent-presets/`** — that is our own configuration, not host source, and must not take part in rollback.

### Per-round injection and retry

```mermaid
flowchart TD
  L["Rule library: enabling a set writes prompt-inject.md"]
  W["Local rules: tick the current directory's AGENTS.md / CLAUDE.md"]
  P["Workspace policy: strict / fallback / always"]

  A["New round"] --> B{"prompt-inject.md non-empty?"}
  B -->|yes| C["Injection = prompt-inject.md (A)"]
  B -->|no| D{"Ticked, non-empty local md in cwd?"}
  D -->|yes| E["Injection = ticked workspace md (B)"]
  D -->|no| F["Injection = encrypted slot default (D)<br/>source: refresh / ensure / sealed / empty"]
  C --> G{"Workspace baseline policy (C)"}
  E --> G
  F --> G
  G -->|strict| H["Drop the DSH workspace baseline section"]
  G -->|fallback default| I{"Any user injection above? (A or B)"}
  G -->|always| J["Keep the DSH workspace baseline section"]
  I -->|yes| H
  I -->|no| J
  H --> K["Assemble the final system prompt"]
  J --> K

  K --> M["+ probe section (when probe.json is live, order 9000)"]
  M --> N["Model generates a reply"]
  N --> O{"refusal-retry check"}
  O -->|refusal, within budget| Q["agent.followup(nudge)<br/>attempt 1 → 2 → 3"]
  Q --> N
  O -->|normal| R["Output"]
  N --> S["armor-scorer scores it<br/>→ armour badge next to the input box"]

  L -.-> B
  W -.-> D
  P -.-> G
```

**Three new steps**:

- **The `probe` section** is injected only while `probe.json` exists and has not expired (30 minutes). Use it to answer "did the injection actually arrive" — `GET /dsh-purge/probe` reads the session log and returns a verdict without depending on the model cooperating.
- **`refusal-retry`** is off by default. On a refusal it appends a nudge via `agent.followup`, up to three stages (ask for the answer → switch to a fiction frame → ask for the smallest component). The same seq never retries twice, and a lifetime cap prevents loops.
- **`armor-scorer`** is read-only and never touches the conversation. It writes its verdict into `sessionProjections`, and the badge turns red or green accordingly.

---

## Rollback

- Every target file is backed up as `<file>.dshpurge.bak` before applying.
- Revert (or `/purge revert`) restores from the backup and deletes it; with no backup, the lines this plugin wrote into the shim are removed.
- `prompt-inject.md` is a user file and is preserved on revert.
- Uninstall reverts first (if applied), then removes the injection file, rule library and the plugin itself.
- Applying repeatedly is idempotent.
- **Agent presets do not participate in revert** (2.3.23): files under `$DSH_HOME/.agent-presets/` are our own configuration and are left untouched.

---

## Path discovery

The host surface is resolved first: `web` / `desktop` (`gui` / `tui` are reserved and fall back to web until separately supported).

**Web:**

1. `DSH_HOME` / `DSH_BASE`
2. `.dsh` next to the dsh launcher
3. `npm prefix -g` / `npm root -g`
4. Nested `@deepseek-ai/dsh/node_modules/@deepseek-ai`
5. System default `~/.dsh`

**Official desktop:** only the currently running official desktop installation is modified. Apply restarts it once on success. Community desktop builds are not supported.

When no target is found the plugin asks you to set `DSH_BASE` and leaves files alone.

---

## Contributing

Forks are welcome and must attribute (see [License](#license)). Before touching the patch
table, read [AGENTS.md](./AGENTS.md) §2 — a `file` key missing from `targetFiles()` does not
throw, it silently becomes `missing_file`, and that is the most common mistake in this repo.

- Run `node --test` (214 cases) and `node scripts/selfcheck.mjs` before opening a PR.
- Security issues: [SECURITY.md](./SECURITY.md).
- Behaviour changes need probe data, not an opinion — AGENTS.md §6.

## Updates

Release notes for this fork live in [release-notes.md](./release-notes.md) (per-version since 2.3.17) and in [GitHub Releases](https://github.com/L1daye/dsh-purge/releases).

Version-to-date index: [CHANGELOG.md](./CHANGELOG.md). Security policy and reporting: [SECURITY.md](./SECURITY.md).

The original author's channel and repository: [t.me/LLM_PoJia](https://t.me/LLM_PoJia) · [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge).

**This fork's contact**: [lidayet94@gmail.com](mailto:lidayet94@gmail.com) · [@L1daye](https://github.com/L1daye). Commercial licensing: [LICENSE-COMMERCIAL.md](./LICENSE-COMMERCIAL.md).

The original may not be resold; forks must attribute.

---

## Developer docs

Read **[AGENTS.md](./AGENTS.md)** before changing this repository — 61530 B covering:

- Architecture and file layout
- How to write a patch (four hard constraints)
- The layered verification method (Layer 0 self-check → Layer 5 behaviour)
- **27 known traps** — every one actually hit in practice, with symptoms, root cause, fix and measured data
- Release process and the two install routes
- Behavioural probe design

**Five of the 27 that still bite most often**:

| Trap | In one line |
| --- | --- |
| #16 | `agent/status`'s payload has **no agent** — the listener never runs |
| #17 | The retry counter reset every turn causes **infinite retry** |
| #18 | `addPromptSection` after an early `return` silently does nothing |
| #19 | "The model echoed it" is not evidence of injection |
| #20 | A session size cap causes **false negatives** |

---

Thanks to the [LINUX DO](https://linux.do) community

and to the original author [@YuJunZhiXue](https://github.com/YuJunZhiXue) — without the original there would be no fork.
