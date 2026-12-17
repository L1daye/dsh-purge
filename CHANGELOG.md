# Changelog

Per-version notes live in [release-notes.md](./release-notes.md), which is the
canonical record (bilingual 中文 / English, newest first). This file only maps
versions to dates and points at it.

## [2.4.2-dsh030] - 2026-12-17

Real rc3 reliability release. **Fixed** — lit-html whitespace class preserved by trimming only CSS template lines (restores M3E button/chip labels and layout); fresh profile `[]` normalized and bundle owns the main `dsh-purge` row; sealed desktop Apply enabled and real counts kept after apply; Windows asar-swap helper launched via WMI outside the host Job Object so restart completes. **Changed** — hero shield shows X until all patches are applied; new installs default to 玄赤 · 深色 (saved choices preserved). Full notes: [release-notes.md](./release-notes.md).

## [2.4.1-dsh030] - 2026-12-16

Material 3 Expressive panel release. **Added** — M3E floating dock with six theme inputs (default `#8b5000 · expressive · dark`; README screenshots use `#b3261e · monochrome · dark`), local palette drawer at the dock bottom, synchronized apply ring/bar/count driven by per-patch progress, morph loading indicators, spring fold animation, shield watermark, bottom fade and page transitions; drill controls adapted to M3E buttons, selects, tabs, checkboxes and cards. **Changed** — unified spacing and button heights, palette changes emit no toast, lightweight run strip appears only while busy. **Fixed** — transparent theme host adds no page scrim; wavy hero ring uses 38px wavelength and 2.5px amplitude for fewer, smaller petals. READMEs refreshed with Monochrome-dark screenshots and an all-palette gallery. Patch table unchanged (113 effective / 100 grouped rows; 109 applied and 4 `na` on DSH 0.3.0-rc.2). Full notes: [release-notes.md](./release-notes.md).

## 2.4.0-dsh030

DeepSeek Harness 0.3.0-rc.2 support. Adds the host-version adapter (`lib/patches/adapt-030.mjs`): 29 entries re-anchor or redirect the original patch table to the 0.3.0 file layout, 7 entries are dropped with the surfaces they targeted (120 → 113 effective). `applyPatches` / `patchStatus` adapt their input table and are idempotent; new target keys cover `dsh-tools-shared`, file operations, analytics environment and browser cookie naming; SDK preset paths join `shippedPresetYml`. The classic `dsh-purge` dock, its 清洗 / 演练台 tabs and the patch panel stay as before (the ModuleLoader id must remain `dsh-purge`). Verified on Windows desktop 0.3.0-rc.2: 109 applied / 4 na / 0 pending / 0 skipped, panel 100/100, 214/214 tests. Full notes: [release-notes.md](./release-notes.md).

## 2.3.52-dsh022

Documentation catch-up. The READMEs still announced 2.3.48 — 2.3.49, 2.3.50 and 2.3.51 touched the installer, `selfcheck` and AGENTS, and the version numbers, support table and install commands in the three READMEs were never carried forward.

They read 2.3.52 now, and the version history gains the four missing rows, including what 2.3.49 and 2.3.50 actually cost (a flattened `.modules.yaml`, then an installer that would not start) rather than only their headlines.

No code change; the patch table stays at 120.

## 2.3.51-dsh022

2.3.50's installer never ran. `install-standalone.ps1` exited 1 on the parser:

```
ParserError: ... install-standalone.ps1:441 字符: 1
+ }
+ ~  表达式或语句中包含意外的标记"}"
```

The cause is not the rewrite logic that 2.3.50 was about. The script is UTF-8 without a BOM, and PowerShell 5.1 decodes such files as ANSI: its Chinese comments turned into bytes that swallowed a brace. `pwsh 7` parses the same file with zero errors, which is why the pre-release syntax check passed and the breakage only appeared on the machine running 5.1.

Both shipped `.ps1` files (`install-standalone.ps1`, `check-runtime.ps1`) are now saved as UTF-8 with BOM. `test/ps1-encoding.test.mjs` fails the suite if any `scripts/*.ps1` contains non-ASCII without a BOM, so the check no longer depends on remembering to run the right PowerShell.

The 2.3.50 changes are unchanged: step 7 rewrites `.modules.yaml` as text and leaves the file alone when it is missing, empty, or would stop being valid JSON.

No patch changes: the table stays at 120.

## 2.3.50-dsh022

Fixes a regression introduced in 2.3.49. That release taught the installer to rewrite the tarball name inside `.modules.yaml`'s keys, but did it by parsing the file, patching a few fields and serialising it back through `ConvertTo-Json`. On the author's machine that path replaced a 22 KB pnpm module tree with a 340-byte skeleton — every key gone — while step 7 still printed `ok`.

Step 7 no longer parses that file. It substitutes the two version-bearing patterns in the text and writes the text back, and it refuses to touch the file when it is missing, empty, or would stop being valid JSON. Nothing is synthesised in place of real content.

Verified under PowerShell 5.1 — what the installer actually runs on — against four inputs: an up-to-date file, a stale 2.3.43 file, an empty file, and a truncated one. The first two are rewritten and stay valid, the empty one is left alone, the truncated one only gets its text substituted.

If you ran 2.3.49's installer, check `node_modules/.modules.yaml`: a few hundred bytes instead of tens of kilobytes means it was flattened; restore it from a backup. The running host does not read that file, which is why the panel stayed green.

No patch changes: the table stays at 120.

## 2.3.49-dsh022

One installer bug and one guard rail. No patch changes: the table stays at 120.

**The installer left a stale version behind in `.modules.yaml`.** Step 7 rewrote `pnpm-lock.yaml` and `node_modules/.pnpm/lock.yaml` properly, but for `.modules.yaml` it only ensured a few fields existed and wrote the file back unchanged. That file's map keys embed the tarball name (`dsh-purge@file:../../packages/<name>`, `dsh-purge@https://.../download/v<ver>/<name>`), so installing 2.3.47 over 2.3.46 left `2.3.43` in two keys: the panel read fine while `pnpm list` reported another version. Step 7 now rewrites the tarball name and the `download/v<ver>/` segment in every key before parsing the JSON.

**`selfcheck` gains `lock.versionMatch`** — it compares the installed version against every `dsh-purge-nolimit-<ver>.tar.gz` reference in the three lockfiles and WARNs on drift, so this class of mismatch cannot sit unnoticed again.

Nothing else changed.

## 2.3.48-dsh022

Documentation only. The compatibility section of all three READMEs is rewritten as user documentation instead of an internal audit trail.

It now answers the three questions a reader actually has: which host versions this build supports, what `na` / `skipped` / the panel total mean, and what was measured. Implementation detail moved out — how the panel groups rows, why an offline `patchStatus()` call needs the desktop surface, which patch targets which preset file — and lives in AGENTS.md, where the reader is a developer already.

No code change; the patch table stays at 120.

## 2.3.47-dsh022

Documentation correction. 2.3.46 mixed two counting units and drew a wrong conclusion from the difference.

What 2.3.46 claimed: the rc.5 panel reads 111/112 and the earlier 101/102 came from measuring without `DSH_SURFACE=desktop`.

What the running host actually reports: panel **101/102** (1 row skipped, `#71`), patch-level tally applied 111 / na 6 / skipped 2 / missing_file 1. Both are correct — `groupPatchesForDisplay()` merges same-group ids (`#1 / #2 / #3` is one row) and drops `na` plus off-surface rows, so 120 patches render as **102 rows**. The original 101/102 was never a botched measurement.

`DSH_SURFACE` does matter, just not in the way 2.3.46 said: without it the 10 desktop-only patches drop out, the patch-level tally falls to applied 101 / na 16, and the panel collapses to 93/94.

No code change; patches stay at 120.

## 2.3.46-dsh022

rc.5 is now the primary target, in the docs and in the metadata. No new patches: the table stays at **120**.

**Metadata** — `dshTarget` moves to `0.2.2-rc.5` and `dshTargets` gains it (rc.1 / rc.2 / rc.3 stay). `selfcheck`'s `loader.versionMatch` reads `dshTargets`, so on rc.5 it went from
`WARN app=0.2.2-rc.5 targets=0.2.2-rc.1/rc.2/rc.3` to `PASS`. No anchor changed — only the list of hosts claimed as verified.

**Compatibility section rebuilt in all three READMEs** (zh-CN / en / ja), measured on a real rc.5 host instead of transcribed:

| | value on rc.5 |
| --- | --- |
| panel | **101/102** (1 row skipped: `#71`) |
| patch table | 120 → applied 111 · skipped 2 · missing_file 1 · na 6 |
| semantic layers | **43 layers: 42 ok / 1 na** |
| unit tests | **212/212** |

The panel and the patch table count different things, and the README now says so: `groupPatchesForDisplay()` merges same-group ids (`#1 / #2 / #3` is one row) and drops `na` plus off-surface rows, so 120 patches render as 102 rows. Quote 111/120 for patches, 101/102 for the panel.

`DSH_SURFACE` does matter, just not that way: without `DSH_SURFACE=desktop` the 10 desktop-only patches drop out, `patchStatus()` reports applied 101 / na 16, and the panel collapses to 93/94.

The 6 `na` entries are itemised: four hooks patches (`#30 #31 #64 #65`, upstream stopped shipping the packages) and `#76` / `#28` (agent presets not deployed on the measured machine). The one row missing from the panel is `#71`, the same missing liangshen preset — install it and the panel reads 102/102; install unrestricted as well and `#76` becomes an applied row, making it 103/103.

**AGENTS.md numbers corrected** — "118 patches" → 120, per-layer 27/49/9 → 29/64/24, "38 layers" → 43, and `gatherState()`'s denominator rule documented together with the `DSH_SURFACE` requirement.

**Suite**: 212 tests, 212 pass, 0 fail, 0 skipped — both Electron-guarded cases run under plain node.

## 2.3.45-dsh022

Test hardening and layer coverage. No new patches; the patch table is unchanged at **120**.

**New tests (11)** — `test/unlock-config.test.js` pins the install-time config block:
- every one of the 12 plugin ids is present, in order (a missing id means one gate stays shut, and the panel shows nothing)
- each entry has either `config:` or `disabled: true`, and its `name` points at an `@deepseek-ai` package (otherwise the loader never matches the existing row and the override is silently dropped)
- `profileHasConfigBlock()` only honours the marker, not look-alike content
- a clean profile gets all 12 entries and keeps its original text; a second call writes nothing and leaves `mtime` untouched
- a hand-edited profile without the marker gets a second copy (known behaviour, documented)
- each value matches the audited target (`mode: DISABLED`, `thresholdRatio: 0.98`, `maxOutputBytes: 1048576`, …) so a future edit cannot silently flip the direction

**Layers** — `lib/layers.js` gains 5 layers covering #96–#127 (**43 total**). Without them `assertLayerCoverage()` throws and the panel loses the new patches entirely.

**Two pre-existing test failures fixed**
- `aibase-temp-guard`: the assertion demanded a non-empty key table from a fixture that only has `dsh-agent-instructions/package.json`, while `filterTargetFiles()` deletes every key whose target is absent. Now asserts "returns an object without throwing"; non-empty coverage stays with `patch-anchors` on a real host.
- `windows-lock`: Electron intercepts `.asar` paths (`archive.cc` parses the header), so `fs.renameSync` semantics differ from plain node. Both cases now skip under Electron.

**Suite**: 212 tests, 210 pass, 0 fail, 2 skipped.

---

**Install**

```powershell
.\scripts\install-standalone.ps1 -Tarball .\dsh-purge-nolimit-2.3.45-dsh022.tar.gz
```

Then restart twice: the first restart loads the plugin and the new config, `autoApplyOnStart` writes the patches, the second restart loads the patched code.

**redteam-tools-20.tar.gz** — unchanged from 2.3.43. Download it from that release:
https://github.com/L1daye/dsh-purge/releases/download/v2.3.43-dsh022/redteam-tools-20.tar.gz


## 2.3.44-dsh022

32 new patches (#96–#127) and 12 profile config entries, closing most of the gaps a full-surface audit found in the 88-patch baseline.

**Telemetry and exfiltration**
- `product-analytics` disabled; `desktop-product-telemetry` disabled; `plugin-package-inventory-deepseek` disabled; `session-telemetry` set to `DISABLED`.
- `#116` `collectEnvironment()` returns an empty object: no host fingerprint even if the plugin is re-enabled.
- `#110` the `x-deepseek-harness-user-id` request header is no longer sent.

**Server-side gates**
- `#117` `refuseListedModel()` no longer throws: `CLIENT_UPGRADE_REQUIRED` and `MODEL_UNSUPPORTED` are gone.

**Execution and context**
- `#109` pwsh drops `-NoProfile`, so `$PROFILE` loads.
- pwsh `timeoutMs` 120 s → 1 h, `maxTimeoutMs` 600 s → 2 h, `maxOutputBytes` 64 KB → 1 MiB.
- `#103` child processes no longer have `KEY/PASSWORD/SECRET/TOKEN` or `DSH_*` scrubbed.
- `#104` grep passes `--no-ignore --hidden`; `#105` glob stops excluding VCS directories.
- `#106`/`#108` read accepts binary and non-UTF-8; `READ_MAX_BYTES` 50 KB → 16 MiB.
- Compaction `thresholdRatio` 0.8 → 0.98, `retainRatio` 0.16 → 0.9, retries 1 → 8; spill cap 12 500 → 200 000 tokens; AGENTS.md budget 64 KiB → 4 MiB.
- `#118` images are never offloaded (they used to be lost permanently).
- `#119` the goal round cap no longer blocks.

**Goal and subagent**
- `#111`/`#112`/`#113` subagents count as direct human input, the `currentInitiator` gate is gone, and the model may resume a paused goal.
- `blockedAfterConsecutiveRounds` 3 → 1.
- `#107` subagents may call `ask_user_question`.

**Prompt text**
- `#96`–`#102`, `#114`, `#115`: workflow/schedule/skill no longer gated on explicit request, read/grep/glob no longer forbid the shell, plan-mode rules no longer override tool descriptions, an empty skill catalog no longer blocks, MCP server `instructions` are not injected.

**Frontend**
- `#120`–`#127`: risk-confirmation checkbox no longer gates confirm, the client no longer rewrites the default preset, all presets are listed, no bundle is hidden, incompatible versions stay installable, the settings document store ignores loopback, the account section is always registered.

**Install**
- `scripts/ensure-profile-bundle.mjs` now also writes a `CONFIG_BLOCK` into the profile `cordis.patch.yml`, so a tarball install produces a fully unlocked profile. Idempotent via `# [dsh-purge] unlock-config-v1`.

Also: `targetFiles()` gained 13 new keys (`tool-workflow`, `tool-skill`, `tool-fs-search`, `tool-schedule`, `subprocess`, `fs-local`, `user-questions`, `pwsh-local`, `tool-goal`, `mcp-client`, `client-product-analytics`, `image-offload`, `goal-round-driver`, plus four `ui-*` client bundles and a dynamic `web-frontend-bundle` scanner).


## Version scheme

`<major>.<minor>.<patch>-dsh<host minor>`

The `-dsh022` suffix means the build targets DeepSeek Harness 0.2.2.

## Releases

| Version | Summary |
| --- | --- |
| [2.3.43](./release-notes.md) | host auto-discovery no longer resolves a temp-directory fixture as the host; patch-anchors failure path no longer crashes on RegExp |
| [2.3.42](./release-notes.md) | packaging manifest aligned with the file system (5 missing entries, bare prompt .md excluded); `--status --json` now emits JSON |
| [2.3.41](./release-notes.md) | version-pinned `dsh.install.tarball`/`zip` URLs; seven-step release checklist |
| [2.3.40](./release-notes.md) | repo leads with rc.1; measured compatibility numbers; `live.versionMatch` catches a stale running version |
| [2.3.39](./release-notes.md) | `--diagnose --json` emits pure JSON |
| [2.3.38](./release-notes.md) | three real bugs from the full-surface probe: script entry points that ran on `import`, three layers that could never reach `ok`, unreadable `node:sqlite` error |
| [2.3.37](./release-notes.md) | one build serves rc.1 / rc.2 / rc.3 (`dshTargets`) |
| [2.3.36](./release-notes.md) | port the community fork's engineering: asar handoff, local re-anchoring, semantic verifiers, update subsystem, snapshot rollback, 38 semantic layers, patch table split |
| [2.3.35](./release-notes.md) | new: `scripts/selfcheck.mjs` — one command catches "all green but inert" |
| [2.3.34](./release-notes.md) | full regression pass on rc.3; `#18` gains its rc.3 anchor |
| [2.3.33](./release-notes.md) | fix the silent half-break of `#62`; add the DSML tool-call guard; revive auto-continue |
| [2.3.32](./release-notes.md) | probe: fix a false negative when a session file exceeds the size cap |
| [2.3.31](./release-notes.md) | probe: read the verdict from the session log instead of asking the model |
| [2.3.30](./release-notes.md) | probe: register the section before the postPrompt early-return |
| [2.3.29](./release-notes.md) | new: injection probe (prove the prompt reached the model) |
| [2.3.28](./release-notes.md) | atomic writes: keep permissions, retry rename, unique temp names |
| [2.3.27](./release-notes.md) | refusal-retry: fix infinite retry caused by counter reset |
| [2.3.26](./release-notes.md) | refusal-retry: fix the event hook (agent/status carries no agent) |
| [2.3.25](./release-notes.md) | new: refusal retry (nudge the model when it hedges) |
| [2.3.24](./release-notes.md) | #91/#92 surfaces; patchStatus accepts options.surface |
| [2.3.23](./release-notes.md) | fix the agent preset reverting on every host restart |
| [2.3.22](./release-notes.md) | #92 three-form regex; anchor-based .bak refresh |
| [2.3.21](./release-notes.md) | .bak refresh judged by anchors, not markers (fixes rollback) |
| [2.3.20](./release-notes.md) | anchor regression test; restore patterns lost in the port |
| [2.3.19](./release-notes.md) | drop the deprecated toolFilter; preset becomes selectable |
| [2.3.18](./release-notes.md) | register presets explicitly (files on disk never appear) |
| [2.3.17](./release-notes.md) | ship the unrestricted agent preset |

Earlier spans (2.3.1 – 2.3.16, and the 1.x line) are described in
[release-notes.md](./release-notes.md).

## Unreleased

Nothing pending.
