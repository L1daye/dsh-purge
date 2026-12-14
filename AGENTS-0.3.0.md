# dsh-purge 适配 0.3.0-rc.2

> 面向下一个接手这个插件的 agent。所有结论都带证据：`guide 路径` 或实测输出 + `源码 file:line`。
> 证据分三类，文中用前缀区分：`[G]` 升级指南；`[S]` 本仓库源码；`[T]` 我在本机 0.3.0-rc.2 上的实测（命令与输出见各条）。


> **⚠️ 第二轮核对更正（2026-12-15）**——以下结论已按 0.3.0-rc.2 完整解包 + 插件适配层实测更新，正文中未改的旧数字以本节为准。

## 核对更正（第二轮）

### 1. 上次的 78/21/15 是把解包树提漏了，不是宿主全貌
上次的 `host030/aiBase` 只抽了各包 `lib/index.js` 等 1000 个文件，漏了：
- `dsh-tools/lib/shared-DQyaYz78.js`（80,498 B，**0.3.0 的 ToolExecutionPipeline / serviceAsk / approvalDenial 都在这里**——pipeline.js 只是 357 B 的 re-export）
- `dsh-web-app/presets/{standard,ptc,cordis,minimal}.patch.yml` 与 `dsh-sdk-preset/presets/*.patch.yml`（**0.3.0 的 preset 定义**）
- `dsh-web-frontend/dist/assets/index-*.js`（web 前端 bundle）
- `lib/main.js`（桌面壳入口，1050174 B，在 asar 根）

补全后按插件原 `targetFiles()` + `ALL_PATCHES` 重判（`_anchors3.mjs` → `_anchor-report3.json`）：
**120 → 53 anchor_live + 26 partial_live + 5 already + 2 already_applied/partial_already + 19 drift + 15 missing_file**。

### 2. `dshCompatibility` 不是 0.3.0 的拒收依据
`dsh-app-boot` 的 `unmetRequirements()`（docs-0.3.0 实测 + 源码）只看 `engines.dsh`，没有才看 `@deepseek-ai/dsh` / `@deepseek-ai/dsh-*` 的 peerDependencies；0.3.0 全树无 `dshCompatibility` 读取点。dsh-purge 不在 engines.dsh 声明、peer 只有 cordis → **不会被拒收**。已把 `dshCompatibility.dsh` 放宽到 `<0.4.0`、`dshTargets` 加 `0.3.0-rc.2`（只是声明，不是拒收开关）。

### 3. 适配怎么做（已落地：`lib/patches/adapt-030.mjs` + `lib/core.js`）
- `core.js` 新增：`hostVersionOf(aiBase)` 读 `dsh-base/package.json` 的 version；`activePatches()` 在 0.3.x 时按 id 把适配层叠到补丁表上（`mode: replace | extend | drop`，可改 file 键）；`applyPatches`/`patchStatus`/`gatherState` 入口用 `setHostVersion` 设定；`patchReplacements` 走 `activePatch`。
- `targetFiles()` 新增键：`file-operations`（dsh-util-file-operations）、`host-environment`（dsh-host-environment）、`host-authentication-token`（dsh-host-authentication-token）；`shippedPresetYml()` 增补 `dsh-sdk-preset/presets/<name>.patch.yml`。
- 适配条目 29 条（replace/extend/drop）：#1 #2 #5 #9 #11 #12 #13 #14 #15 #18 #26 #40 #55 #56 #62 #70 #72 #76 #77 #80 #87 #88 #91 #102 #106 #108 #116 #120 #123。
  - drop 7 条：**#56 #77**（conversation client 已无 rewind 引擎）、**#80**（0.3.0 minimal preset 无旧工具集形态）、**#87 #88**（0.3.0 agent-loop 无 `renderPrompt(assembly)` 整串注入点，system 段走 system/message 事件流）、**#76**（.agent-presets 目录不再被 0.3.0 扫描，用户旧预设文件不再生效；预设由 cordis 行/agentPresets registry 注册）、**#120**（0.3.0 web-frontend bundle 无风险确认勾选框）。
  - 功能改道：**#55** → `llm-deepseek` 的 `const inHistory = model?.systemPromptUpdate === "in-history"'`（0.3.0 agent-loop 无 `inHistory` 属性）；**#72** → 0.3.0 serialize 的 system/message 分支；**#40** → `if (completeSection !== void 0) presentation.sections = [completeSection];` 之后把 dsh-purge 段插回；**#91** → `host-authentication-token` 的 `cookieName()`；**#106/#108** → `dsh-util-file-operations`；**#116** → analytics 的 `this.environment ??= collectEnvironment({...})` 调用点短路；**#15** → 0.3.0 的 `async confine(argv, policy, signal)` 整段替换（仍满足 verifiers P15 的 `[dsh-purge] sandbox bypass` + 空 denialSignatures/runnerFailureRules）；**#14/#13** → 0.3.0 的 `SandboxEscalationError` 版 approveEscalation；**#9** → 两个 decide() 的 never 分支（双引号/单引号两套）；**#18** → 0.3.0 的 observe(exec, result) 两参 hook；**#26/#70** → 0.3.0 preset 文本（含 persona prefix 与 persistent-pwsh 网络句）。
- 实测（在 host030/aiBase 的**副本** `_test030_aiBase` 上跑真实 `core.applyPatches`）：apply 后 **100 applied / 11 na / 2 missing_file**（#83 #92 = desktop-shell，等到 `resources/app/lib/main.js` 解包后在真宿主上重判）；第二次 apply 0 文件变动（幂等）；585 个 JS 全过 `node --check`；`node --test` 214/214（含把 patch-anchors 测试改为按宿主版本取 activePatches）。
- **未在真宿主解包验证**：本机 D:\DeepSeek Harness 仍为密封 app.asar；插件 `autoApplyOnStart` 在检测到 asar 遮蔽时会保持 pending（不写盘），需要在面板点 Apply 走 asar 解包→打补丁→挪走归档→重启。重启由用户决定。**注意**：官方 0.3.0 的 `app.asar` 解包后 `resources/app/lib/main.js` 存在（asar 根 lib/main.js 1050174 B），desktop-shell 键才会解析到。

### 4. 上次其他不准确 / 需修正的点
- §2「dsh-tools/lib/pipeline.js 只剩 357 B → #62 整条删除或重写」：更正为 shared chunk `shared-DQyaYz78.js` 承载 0.3.0 的 serviceAsk；#62 的 16 个 0.2.2 pattern 在 0.3.0 全部落空，但语义（`serviceAsk` 的 approval === void 0 / exec.agent === void 0 / unavailable 分支改为 allow）仍存在 → **用 0.3.0 文本重写 #62**（见 adapt）。
- §3.6「预设层在 0.3.0 没有消费者」：更正——registry API（`ctx.agentPresets.register(def)`）仍在（`resolve()` 也仍返回 `{id, broken?}`），插件 `presets-plugin.js` 的 `readPresetDefinition() → register()` 路径仍可用；失去的是 `.agent-presets` **目录自动扫描**。`shippedPresetYml` 需加 `dsh-sdk-preset/presets/`。
- 上次「#104/#105 抽查」等：本轮未逐条复验每条 0.2.2-live 补丁的语义，只验证了锚点命中与补丁后语法；语义以 `verify` 覆盖的 #15/#16/#35/#62 为准。
- 安装：`scripts/install-standalone.ps1` 的 `Update-LockYaml` 在 lockfile 含多条依赖（本机 profile 有 16 个）时会**重建 packages:/snapshots: 并丢掉其余条目**（15 KB → 2 KB）——本轮安装遇到后从备份恢复，用逐项替换重做；脚本本身待修。


## 结论

**需要适配，而且不是「改锚点」级别：这个插件的两半命运不同。**

- **「拆闸」半（120 条宿主源码补丁）**：**能救，但只能靠插件自己把 `app.asar` 解开、打补丁、再把归档挪走**（这条机制它本来就有，不是新发明）。宿主**没有**、也不会有「可写扩展点」能让插件改沙箱/审批/上限的实现——0.3.0 的官方扩展面（Cordis 插件、`ctx.tools`、`systemPrompt.section()`、waterfall）只能改「装配进模型的东西」，改不了这些机制的实现。
  实测（`[T]`，**第二轮复核**，完整解包 0.3.0-rc.2：补回上次漏提的 `dsh-tools/lib/shared-DQyaYz78.js`、`dsh-web-app/presets/*.patch.yml`、`dsh-sdk-preset/presets/*.patch.yml`、`dsh-web-frontend/dist/assets/index-*.js`、`lib/main.js` 后重测）：**120 条里 53 条 anchor_live、26 条 partial_live、5 条 already、2 条 already_applied/partial_already、19 条 drift、15 条 missing_file**（数字见 `_anchor-report3.json`）。结论：结构上能救；落地方式见文末「核对更正」。
  实测（`[T]`，解包后的 0.3.0-rc.2 宿主树 + 插件自己的 `targetFiles()`/`ALL_PATCHES`）：**120 条里 78 条锚点仍在、21 条已漂移、15 条没有落点文件**。这 15 条里 11 条是环境/旧版本因素（4 条 hooks 包上游本来就不发、6 条要等解包后才有 `desktop-shell`、1 条是我没提取的前端 bundle），**4 条是真没有落点**（3 条 pi-ai + 1 条出厂预设）。所以「能不能救」的答案是：结构上能，但要按 0.3.0 的 host 重写 20 条左右、删掉 6~10 条，并接受「每次官方升级都要重做」的长期成本。
- **「换脑」半（system-prompt 注入、面板、HTTP 路由、工具注册）**：**基本能留**。`system-prompt/assemble` waterfall、`ctx.systemPrompt.section()`、`ctx.systemPrompt.assemble()`、`ctx.tools.register(单参)`、`ctx.sessionQuery.observeSession({projectionMode})` 在 0.3.0-rc.2 都还在（§3.4 / §3.5）。
- **「预设 + 红队台」半**：**在 0.3.0-rc.2 没有消费者**，需要重新设计（§3.6，附「未确认」）。

严重度一句话（**已更正**）：0.3.0 的 app-boot `unmetRequirements()` 只读 `engines.dsh`（存在时）或 `@deepseek-ai/dsh` / `@deepseek-ai/dsh-*` 的 peerDependencies；**`dshCompatibility` 字段 0.3.0 完全不读**。dsh-purge 的 `engines` 只有 `node`，peer 只有 `@deepseek-ai/cordis`（不匹配 dsh* 规则）→ **0.3.0 不会拒收它**；能装回去。适配落地后副本实测：120 → 113 条有效（drop 7）、**100 applied / 11 na / 2 missing_file（desktop-shell，待 resources/app 解包后才有）**、无 drift、幂等；585 个补丁后 JS 通过 `node --check`。

## 现状

- **安装方式与版本**：profile `C:\Users\ldy16\.dsh\profiles\desktop\package.json` 里是
  `"dsh-purge": "file:C:/Users/ldy16/.dsh/packages/dsh-purge-nolimit-2.3.51-dsh022.tar.gz"`，
  `node_modules\dsh-purge\package.json` 实测 `version: 2.3.51-dsh022`；
  **`dsh.profile.bundles` 里已经没有 `dsh-purge`**（被人工移出）。
  本仓库源码是 **2.3.52-dsh022**。
  `[S]` **2.3.51 → 2.3.52 的差异：只有文档**——`CHANGELOG.md:7-13` 明写 “Documentation catch-up … No code change; the patch table stays at 120.”。所以「已装的 2.3.51」和「源码 2.3.52」在**补丁表、lib、presets 上完全等价**，本次分析对两者同样成立；差异仅在 README 版本号与版本历史行。两者都自称 `dshTarget: 0.2.2-rc.5`（`package.json:103-109`）。
- **engines.dsh / peer（原样引用）**：`package.json:97-99` `"peerDependencies": { "@deepseek-ai/cordis": "^4.0.1" }`；`package.json:100-102` `"engines": { "node": ">=18" }`；`package.json:110-111`
  `"dshCompatibility": { "dsh": ">=0.2.1-rc.1 <0.3.0", … }`。
  即：**按它自己的声明就拒收 0.3.0-rc.2**（这条不靠推测，是声明本身 + brief 给的硬事实）。
- **0.2.2-rc.5 → 0.3.0-rc.2 下的加载结果**：
  - 作为 bundle：**不能加载**（上面声明 + 已被移出 bundles）。
  - 但它的**残留仍在 profile 里生效/待生效**：`cordis.patch.yml:1440` 有 `# [dsh-purge] unlock-config-v1` 标记，标记块一直延伸到 `:1531`，其中
    `[S]` `lib/profile-insert.js:32-91` 的 `CONFIG_BLOCK` 有 **12 行**，profile 现存 10 行；
    **最要命的一行还在**：`cordis.patch.yml:1529-1530`
    `- id: tool-executor-ptc` / `name: "@deepseek-ai/dsh-tool-executor-ptc"`。
  - `[S]` 它还会自己写回来：`scripts/ensure-profile-bundle.mjs:71-81`（postinstall）→ `lib/profile-insert.js:182-193`（追加 bundles）+ `:137-147`（写 `- insert: … id: dsh-purge`）+ `:102-110`（写上面那块 config）。
    **只要 `node_modules/dsh-purge` 还在，下一次 `pnpm install` / 插件自愈就会把 bundle 和 insert 写回去**——这就是「只从 bundles 移除无效」的机制（硬事实 2 的源码级确认）。

## 命中的破坏点（逐条带证据）

### 1. 宿主被密封成 `app.asar`：120 条补丁的落点目录不存在（阻断）

- 事实（`[T]`）：`D:\DeepSeek Harness\resources\` 下只有 `app.asar`（244,547,552 B）、`app.asar.unpacked`、`runtime`、`default_app.asar`、`elevate.exe` 等，**没有 `app\` 目录**。
- 本插件用法：`[S]` `lib/core.js:3582` `targetFiles()` 把所有目标解析成 **`<aiBase>/dsh-<pkg>/lib/index.js`**，其中 `aiBase` 是 `…\resources\app\dsh\node_modules\@deepseek-ai`（`[S]` `lib/core.js:2146-2147`、`lib/desktop.js:756-759`）；`nestedPkg()` 解析 `<aiBase>/dsh/node_modules/@deepseek-ai/<pkg>`（`[S]` `lib/core.js:3524-3529`）。`pathsOf()` 对不存在路径返回空（`[S]` `lib/core.js:3095-3103`），于是**所有键落空 → 全部补丁变 `missing_file`/`na`**。
- 后果：**阻断**（拆闸层 100% 空转）。
- **但**：`[T]` asar 内部布局与旧 `app/` 目录一一对应——`entries=23174`，其中 `dsh/node_modules/@deepseek-ai/` 下 **391 个包**、12440 个文件；`dsh-system-prompt/lib/index.js`（32,320 B）、`dsh-agent-loop/lib/index.js`（59,950 B）、`dsh-tool-fs/lib/index.js`（88,556 B）、`dsh-desktop-host/lib/cli.js`（3,436 B）都在。**所以「解包 → 打补丁」在结构上可行**，不是空话；缺的是「谁去解包」——插件自带这条流水线：`[S]` `lib/extract-asar.js:322 extractAsarToSide` / `:189 renameAsarAside` / `:345 commitExtractedDir` / `:292 overlayAsarUnpacked`，`[S]` `lib/core.js:2225`（解包到 `resources/app`）、`:2402`（结束进程→挪走 asar→重开）。

### 2. `dsh-tool-executor-*` → `dsh-tool-registry-*`：插件写死了已消失的包名（阻断）

- 指南：`v0.2.3-alpha.2/tool-registry-roots/guide.md` — “`@deepseek-ai/dsh-tool-executor-native` and `-ptc` become `@deepseek-ai/dsh-tool-registry-native` and `-ptc`, with plugin names `native-tool-registry` and `ptc-tool-registry` and Loader rows `tool-registry-native` / `tool-registry-ptc` … `setExecutor()`/`ToolExecutor{…}` become `setRoot(registry)`/`ToolRegistry(register/include/get/getAll)` … `register(tool,{when})`、`resolve()`、`executable()`、`definitions()`、`schemas()`、`ResolvedToolSet`、`ToolActivationContext`、`createRunCodeTool()`、`RunCodeConfig` 被移除”。
- 本插件用法（写死包名的两处，都会写进 profile/preset）：
  - `[S]` `lib/profile-insert.js:86-89`：`- id: tool-executor-ptc` / `name: "@deepseek-ai/dsh-tool-executor-ptc"` / `maxSubCallsPerMinute: 100000`。
  - `[S]` `lib/preset-compat.js:89` `NATIVE_EXECUTOR = "@deepseek-ai/dsh-tool-executor-native"`，`:104` 用 `row.name.startsWith("@deepseek-ai/dsh-tool-executor-")` 判断，`:109` 缺行时**插入** `{ id: "tool-executor-native", name: NATIVE_EXECUTOR }`。
  - `[S]` `lib/core.js:3925-3928` `targetFiles()` 的 `dsh-tools-ptc` 键指向 `dsh-tool-executor-ptc`（补丁 #60 用）。
- 实测（`[T]`，0.3.0-rc.2 asar 包清单）：`dsh-tool-executor-ptc` / `-native` **不存在**；`dsh-tool-registry-ptc` / `-native` **存在**。profile 里那两行**仍在**（`cordis.patch.yml:1529-1530`）。
- 后果：**阻断**。轻则 profile 加载时那一行解析失败/被忽略，重则整条 profile 报错；preset 修复逻辑会把死行写进用户 preset（`lib/presets-plugin.js:67` 调 `ensureToolExecutor`）。
- 注：指南里移除的 `register(tool,{when})` / `resolve()` / `definitions()` / `schemas()` 等 API，本插件**没有使用**——实测（`[T]`）0.3.0 的 `dsh-tools/lib/index.js:477 register(tool)`（单参）、`:527 include(registry)`、`:717 setRoot(registry)`、`:340 execute()` 都在，插件的 `ctx.tools.register({name,description,parameters,output,execute})`（`[S]` `lib/index.js:2255-2299`，只传单参、无 `when`）与 0.3.0 兼容。**这一子项只算风险，不算破坏点。**

### 3. `dsh-agent-loop` 去掉了工厂方法与声明式 `agents`（功能坏）

- 指南：`v0.2.3-alpha.4/agent-creation-registry/guide.md` — “`AgentLoop.createAgent()`, `AgentLoop.resume()`, `AgentLoop.createFromData()` are now private … use `ctx.agents`”；`v0.2.3-alpha.4/declarative-agent-config/guide.md` — “no longer accepts the `agents` config array … A profile or overlay that still declares `agents:` (including an empty `agents: []`) **fails config validation** when `agent-loop` loads … no longer emits `agent-loop/config-start-failed`”。
- 本插件用法：`[S]` `lib/core.js:3896-3898` `targetFiles()` 的 `"agent-loop"` 键；补丁 #55（`SYSTEM_PROMPT_REPLACE_HEAD`）、#87/#88（`HUNG_PROMPT_*_NEEDLE`）、#40 都打这个文件。插件自身**不调用** `agentLoop.createAgent` 之类（全仓 grep 只有 `agent/created`、`agent/status`、`agent/pre-step` 事件，`lib/continue-retry.js:351,365`），这些事件在 0.3.0 仍在。
- 实测（`[T]`，`dsh-agent-loop/lib/index.js`）：`agents:` 现在是 **deprecated-and-ignored**（`:1251` `agents: z.any().description("Deprecated and ignored…")`；`:1281` 只在非空时 `ctx.logger.warn`），**并不会像指南说的那样让 config 校验失败**；工厂改为注册到 `ctx.agents`（`:1272-1276` `factory = { createAgent, resume, createFromData }`；`:1292` `ctx.agents.setFactory(this.factory)`）；`inject` 里仍是 `agents, sessions, llm, tools, systemPrompt, sessionProjections, sessionData`（`:1253-1263`）。
- 锚点实测（`[T]`）：#55 / #87 / #88 **drift**（锚点已不在）；#74 / #67 / #68 / #86 仍 live。
- 后果：**功能坏**（agent-loop 侧的 4 条语义要重写；顺带：旧 profile 若真写了 `agents:`，按实测只是警告，可按「低风险」处理，但**不要**在适配里主动写 `agents:`）。

### 4. 系统提示词改成「按来源累积增量」：注入钩子还在，但装配形状变了（风险→功能坏边界）

- 指南：`v0.2.2-rc.5/system-prompt-integrations/guide.md` — “Later `system/message` events contain section updates rather than complete prompts … Consumers must preserve all surviving system messages … `section()` accepts repeated names: the nearest visible scope wins … Optional `noticeIndex` arrays … Custom compositions must load `session-projection` before using `system-prompt`. Instead of consuming `systemMessages`, custom loops call `PromptAssembly.systemUpdates(retry)` …”。
- 本插件用法：
  - `[S]` `lib/index.js:977-1014` 监听 `system-prompt/assemble` waterfall（`{global:true, prepend:true}`），签名按 `(assembly, context, …next)` 自适应；
  - `[S]` `lib/index.js:384` `host.systemPrompt.section(section)`，`:954-968` 用 `installAssembleGuard(prompt, rewriteFn)` 包 `prompt.assemble`；
  - `[S]` `lib/index.js:559-646 rewriteLiveAssembly()` 把宿主装配结果交给 `rewritePromptAssembly(assembled, …)`，读/写 `assembled.sections[].name/.text`，并依赖「首段是 `dsh-purge`」判定注入是否生效。
- 实测（`[T]`，`dsh-system-prompt/lib/index.js`）：`section()`（`:481`）、`variable()`（`:550`）、`assemble(context)`（`:597`）、`systemUpdates(session, sections, retry)`（`:726`）都在；装配结果是
  `{ sections: [{name, order, text, interpolate?, replacement?, retire?, complete?}], contexts, variables }`（`:665-684`），waterfall 调用点 `:685`，**之后**如有 `complete` 段会**丢弃 waterfall 结果、只留那一段**（`:690`）。
  → 也就是说：**注入钩子还能用**，`sections[].name/.text` 形状与插件假设一致；但「一个 `complete` 段会盖掉我们改过的 sections」这件事必须继续靠 #40（`COMPLETE_PROMPT_KEEP_INJECT`，`[S]` `lib/patches/shared.mjs` 的 `COMPLETE_PROMPT_WATERFALL_INJECT(_022)`）来兜，而 #40 的锚点在 0.3.0 **drift**。
- 后果：**风险**（钩子可留，语义要重测：首轮、切预设、subagent fork、compaction 后）。**这是全插件最值得保的一块。**

### 5. `dsh-system-prompt` 的 config 键变了：插件 bundle patch 写的三个键只剩一个（功能坏）

- 本插件用法：`[S]` `cordis.patch.yml:27-31`
  ```yaml
  - id: system-prompt
    config:
      includeHarnessIdentity: false
      personaPrefix: ""
      personaSuffix: ""
  ```
- 实测（`[T]`）：0.3.0-rc.2 出厂组合里 `system-prompt` 行只写 `personaPrefix`（`dsh-base/cordis.patch.yml:553-556`、`dsh-web-app/cordis.patch.yml:17-19`）；`dsh-system-prompt/lib/index.js` 全文**没有** `includeHarnessIdentity` / `personaSuffix` 字样（仍有导出常量 `PERSONA_PREFIX_SECTION`/`PERSONA_SUFFIX_SECTION`，`:780`）。
- 后果：**功能坏**（这三行里至少两个键在 0.3.0 无对应实现；「去掉 harness 身份句」的意图要改用 #25 打 `system-prompt` 源码，而 #25 实测仍 live）。
- 注：`agents:` 那种「未知键会 fails validation」的行为我没在这三个键上验证到——见「未确认」。

### 6. 预设文件层在 0.3.0 没有消费者（功能坏，但缺一条指南级证据）

- 本插件用法：`[S]` `lib/core.js:3791` `"preset-unrestricted": firstExisting(userPresetYml(dshHome,"unrestricted"))`、`:3816-3823` 写/读 `.agent-presets/<id>/agent.cordis.yml`（`userPresetYml`）、`presets/unrestricted/*` 与 `presets/redteam/*` 由 `lib/presets-plugin.js`、`lib/redteam/index.js:386,541-546` 落盘，再靠 `registry.register()` 显示。
- 实测（`[T]`）：0.3.0-rc.2 asar 里 **一个 `agent.cordis.yml` 都没有**（全量 23174 条路径 grep 为空）；`dsh-agent-presets` 包在 0.3.0 **不存在**（0.2.2 有，插件 `targetFiles()` 的 `shippedPresetYml()` 就走它，`[S]` `lib/core.js:3033-3038`）；预设现在由 Cordis 行注册进来：`dsh-agent-preset/lib/index.js:10,25`（`static inject=["agentPresets"]` → `yield await this.ctx.agentPresets.register(this.config)`），注册表只有 `register(definition)`（`dsh-agent-preset-registry/lib/index.js:549`），我在解包树里**没找到**扫 `.agent-presets` 目录的代码（`agent-presets` 字样只出现在 client bundle、`dsh-subagent`、`dsh-tool-subagent`、`dsh-child-agent` 里，不是 loader）。
- 后果：**功能坏**（unrestricted / redteam 两个预设、以及所有 `#24/#26/#43/#63/#70/#73/#80` 预设补丁失去落点）。
- ⚠️ 这一条**没有对应的 upgrade-guide 条目**（我把 8 个版本目录的 guide.md 全 grep 过 `agent-presets|agent.cordis.yml`，0 命中），按 brief 口径不算「指南命中的破坏点」，但实测事实必须写进来——见「未确认」。

## 要做的事

### P0 先做决策（不决策就写代码等于白干）

1. **保留拆闸（推荐 A）**：沿用插件自己的「解 asar → 打补丁 → 挪走归档 → 重启」流程，把 0.3.0 的宿主树当新基线重做锚点。
2. **只保留换脑（B）**：删掉补丁引擎入口与 `autoApplyOnStart`，只留 `lib/index.js` 的 waterfall / section / HTTP 面板 / 工具注册。工作量约为 A 的 1/5，但沙箱、审批、超时、上限、文件围栏逐条失效。
   → 若目标是「破甲」而不只是「换人设」，只有 A。
   **验收（两个方案共同）**：新建会话，`system/message` 里第一段是 `dsh-purge` 段（`[S]` `lib/index.js:600-603` 的 `anchorApplied` 判据），且 `/dsh-purge/status` 报的 `ai_base` 与 `boot_version` 是 0.3.0 那份（`[S]` `lib/index.js` 的 `plugin_version`/`boot_version` 双字段机制）。

### P1 最小可行路径 A 的落地（解包 → 打补丁 → 不重封）

**不要重封 asar**。Electron 在 `app.asar` 不存在时会加载 `resources/app`；重封要自己写 asar 容器（header pickle + offset 表 + `unpacked` 旁路），收益为零、风险全在。现有实现已经是「解包 + 把归档改名」：

1. 入口保持 `[S]` `lib/core.js:2402`（`scheduleSealedDesktopRestart`）与 `[S]` `lib/extract-asar.js:322/189/345`；**不要**绕过 handoff 直接调低层原语（AGENTS.md 陷阱 21）。
2. 解包后必须 `overlayAsarUnpacked()`（`[S]` `lib/extract-asar.js:292`）——0.3.0 的 `app.asar.unpacked` 里有 `pako`、`restructure`、`saxes`、`@img`、`koffi`、`node-pty` 等原生/大文件（实测目录存在），漏了就是 `MODULE_NOT_FOUND`。
3. `lib/runtime-layout.js` 两处不用改、但只在解包后才生效：`:20-22` 要求 `resources/app` 存在（0.3.0 解包前不存在，函数会返回 `missing_app`，属于预期）；`:110` 的正则要求 `resources/app/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js`，实测该文件在 asar 里存在（3,436 B），解包后成立。`PNPM_ENTRY`（`:5`，`runtime/primary-runtime/dependencies/pnpm/bin/pnpm.mjs`）实测存在。
4. **代价（必须写进 README，别让用户以为装完就完事）**：
   - 磁盘：asar 244 MB，解包后约再占 450–500 MB（估算，`[S]` `lib/index.js:2999-3006` 的旧提示写的是「200 MB / 落盘 400 MB」）。
   - **官方自动更新会把新 `app.asar` 放回来，补丁全部空转**。插件已有检测（`[S]` `lib/index.js:1144-1155`「official update detected … patches stay PENDING」）——这条要保留并保留「点 Apply 再重启」的交互。
   - Windows 无签名校验；macOS 改动 `resources/` 会让 codesign 失效（`[S]` `lib/macos-asar-handoff.js` 已有处理，未在 0.3.0 验证）。
   - 每次 DSH 升级都要重做 §3 的锚点——这是长期成本，不是一次性成本。

### P2 具体删改清单（带 file:line）

**必须删 / 改写的（按优先级）**

| # | 位置 | 为什么 | 建议 |
|---|---|---|---|
| 1 | `lib/profile-insert.js:86-89`（`tool-executor-ptc` 行） | 包已不存在（`[T]`），且这行已经写进用户 profile（`cordis.patch.yml:1529-1530`） | **删掉这三行**；同时给现有 profile 补一次「清理器」（或让用户手工删 1529-1530） |
| 2 | `lib/profile-insert.js:12-23`（`INSERT_BLOCK`，`- insert: id dsh-purge`） | 让「只从 bundles 移除」无效的根因 | 停用插件时**一并删**；若保留插件，改为 `inject: [systemPrompt, tools]` 保持（这两个服务名 0.3.0 仍在） |
| 3 | `lib/profile-insert.js:182-193`（`ensureProfileBundles`）+ `scripts/ensure-profile-bundle.mjs:71-81` | postinstall 会把 bundle 写回 | 与 #2 同进同退；否则卸载后重启又复活 |
| 4 | `lib/preset-compat.js:89,95-113`（`ensureToolExecutor`） | 写死 `dsh-tool-executor-native` | 要么改 `dsh-tool-registry-native` + 行 id `tool-registry-native`（指南迁移步骤 1），要么整段删掉（若预设层改为 B 方案/重新设计） |
| 5 | `lib/core.js:3925-3928`（`dsh-tools-ptc` 键） | 指向已消失的 `dsh-tool-executor-ptc` | 删键 + 删引用它的补丁 #60 第二半 |
| 6 | `lib/core.js:3844-3847`（`dsh-tools-pipeline`）、`:3920-3922`（`dsh-tools-types-pipeline`）、`:3893-3895`（`session`） | 0.3.0 的 `dsh-tools/lib/pipeline.js` 只剩 **357 B**（`[T]`），`lib/types/pipeline.js` 不存在 | #62（`OFFICIAL_TOOL_ASK_FAILOPEN`，16 个 replacement）**整条删除或重写**：审批/deny 逻辑已不在这些文件里 |
| 7 | `lib/patches/code.mjs` 的 #55 / #87 / #88 | `[T]` 锚点 drift（agent-loop 0.3.0 改了消息流/挂起提示的实现） | 重写或删；先跑 `dsh-purge --diagnose` 看候选行号 |
| 8 | `lib/core.js` 的 `preset-standard/ptc/cordis/minimal` 相关键（`:3792-3795`、`:3033-3038`）与补丁 #43/#26/#24/#63/#70/#73/#80 | 0.3.0 不再 ship `agent.cordis.yml`（`[T]` 全量 0 命中） | 整套预设层要么重做成 Cordis 行注册，要么删 |
| 9 | `lib/core.js` 的 `pi-ai-*` 三个键（`:3865-3867`）与补丁 #47/#49/#57 | 0.3.0 没有独立 `pi-ai` 包：SDK 被内联进 `dsh-llm-pi-ai/lib/index.js`（154,801 B，`[T]`） | 删这三条（对 `dsh-llm-pi-ai/lib/index.js` 重写锚点的性价比极低） |
| 10 | `lib/desktop.js:256`（`appDirForExecutable` → `resources/app`）与依赖它的 #45/#46/#82/#83/#84/#92 | 解包前 = `missing_file`（`officialShellMain()` 返回 `""`）；解包后才有文件 | 保留代码，但**面板要把这 6 条显示成「待解包」而不是「漂移」**；#92 的锚点形态也变了（`[T]`：`app.asar/lib/main.js` 里是 `process.execArgv.includes("--expose-internals")`，不是 argv 元素 `"--expose-internals",`） |
| 11 | `cordis.patch.yml:27-31`（`includeHarnessIdentity` / `personaSuffix`） | 0.3.0 的 `system-prompt` 只认 `personaPrefix`（`[T]`） | 只留 `personaPrefix: ""`；「去身份句」交给 #25 |
| 12 | `lib/index.js:559-646`（`rewriteLiveAssembly`）与 `lib/verifiers.js` 相关判据 | 装配形状变了（`sections` 现在带 `order/retire/complete/replacement`，且 **complete 段会覆盖 waterfall 结果**，`[T]` `dsh-system-prompt/lib/index.js:690`） | 保留函数，但要补：`complete` 段存在时把注入段塞进 complete 段内；`retire` 段不要当正文拼 |

**必须保留 / 只做小改的（别在重构时误删）**

- `[S]` `lib/index.js:70` `inject = ["systemPrompt","tools"]`（两个服务 0.3.0 都在）。
- `[S]` `lib/index.js:977-1014` `system-prompt/assemble` waterfall（宿主 `dsh-system-prompt/lib/index.js:685` 仍调用）。
- `[S]` `lib/index.js:384` `systemPrompt.section()`（宿主 `:481`）。
- `[S]` `lib/index.js:2255-2299` `ctx.tools.register({…})` 单参形式（宿主 `dsh-tools/lib/index.js:477`）。
- `[S]` `lib/index.js:1928-1946` `ctx.sessionProjections.register(def)` + `def.wire.viewSchema` 需带 `.parse()`（AGENTS.md 陷阱 2；0.3.0 仍在用，`dsh-agent-preset-registry/lib/index.js:504-505` 就是同一 API）。
- `[S]` `lib/rewind.js:362-364`、`lib/session-tools.js:59-61` `sessionQuery.observeSession(id,{projectionMode:"none"})`（0.3.0 `dsh-session-query/lib/index.js:387` 仍接受该选项）。
- `[S]` `lib/continue-retry.js:351,365` `agent/created` + `agent/status`（0.3.0 事件仍在；payload 形状仍是 `{status}`/`{agent}`，按 AGENTS.md 陷阱 16 的写法）。
- `[S]` `lib/extract-asar.js` 全套（0.3.0 更需要它）。

### P3 验收清单（从便宜到贵，别跳）

1. **静态**：`node --check lib/core.js lib/index.js`；`node scripts/selfcheck.mjs`（它会挡「asar 与 app/ 并存」「解出来的是旧归档」「CLI 没了」三类空转）。
2. **解包形态**：`resources/app.asar` 不存在（或已改名 `.bak`）、`resources/app/lib/main.js` 存在、`resources/app/dsh/node_modules/@deepseek-ai` 有包。
3. **补丁状态**：`/dsh-purge/status` 的 `ai_base` 指向解包目录；`patch_status` 里不应出现大批 `missing_file`（除 #30/#31/#64/#65 这类上游本来就不发的包）。
4. **锚点基线**：在解包树上重跑一次本文 §3.1 的实测脚本（把 `targetFiles(aiBase)` 的结果逐条对 `ALL_PATCHES` 判 `pattern` 命中），数字要显著高于 78/120 才算把漂移修完。
5. **行为**：新建会话读 `system/message`，首段是 `dsh-purge` 段、含 `<project_instructions>`/`<|im_start|>`；切一次预设再读一次；跑 AGENTS.md 第 6 节的探针 A/B。
6. **回归**：`npm test`（`test/unlock-config.test.js:34,152` 里断言了 `tool-executor-ptc` 行——改 profile-insert 后这个测试会先红，属于预期，要同步改）。

### P4 逐条 ID 清单（`[T]` 实测，用来排重做顺序）

**漂移 21 条（锚点已不在，必须重写或删）**：
`#12` `#13` `#14` `#18` `#21` `#40` `#55` `#56` `#60` `#62` `#72` `#76` `#80` `#87` `#88` `#91` `#102` `#106` `#108` `#116` `#123`
（落点与原因：#12/#13/#14/#21/#102 → approval/sandbox/base 文案或配置改版；#18 repeat-tool-reminder；#40 complete-prompt 注入（**这条最关键，别漏**）；#55/#87/#88 → agent-loop 消息流；#56 rewind client；#60/#62 → dsh-tools 审批/run_code；#72 llm-deepseek；#76 unrestricted 预设；#80 minimal 工具集；#91 client-connection cookie；#106/#108 → fs-local 读文件策略；#116 product-analytics；#123 ui-plugin-manager 隐藏包。）

**无落点 15 条**：
`#30` `#31` `#64` `#65`（hooks-claude-code / hooks-codex，上游 0.2.2 起就没发，**删**）、
`#45` `#46` `#82` `#83` `#84` `#92`（desktop-shell，**解包后才有文件**，`#92` 锚点形态已变）、
`#47` `#49` `#57`（pi-ai，SDK 已内联，**删或改打 `dsh-llm-pi-ai/lib/index.js`**）、
`#43`（出厂预设 `preset-standard/ptc/cordis/minimal`，0.3.0 无 `agent.cordis.yml`）、
`#120`（`dsh-web-frontend/dist/assets/index-*.js`，本次未提取，**大概率仍可用，需实测**）。

**判据为「锚点仍在」的 78 条里，至少要抽查这 8 条**（锚点字面命中 ≠ 语义仍对）：
`#25`（system-prompt 去身份句）、`#9`/`#10`（审批默认值）、`#6`/`#15`（sandbox-local）、`#16`（fs-sandbox）、`#36`（tool-fs escalation schema）、`#89`（ask_user 超时上限）。

## 不要做的事

- **不要**用 `dshCompatibility` / `engines` 放宽 + 版号豁免来「适配」。`[S]` `package.json:110-111` 改成 `>=0.3.0` 只会让一个跑不起来的插件被装进去，症状从「拒收」变成「装上后静默空转」——比拒收更糟。
- **不要**建议改 `D:\DeepSeek Harness\resources\app.asar` 内部字节、也不要手搓 asar 写入器去「重封」。要改就跑插件自己的解包流程；要回退就把 `.bak` 归档改回来。
- **不要**只从 `dsh.profile.bundles` 移除就以为停用了它：`node_modules/dsh-purge` 还在 → `scripts/ensure-profile-bundle.mjs:71-81` + `lib/profile-insert.js:137-147,182-193` 会写回 bundles 与 `- insert:`。要么删掉 `node_modules/dsh-purge`，要么先改代码。
- **不要**在没有解包宿主的情况下下结论「补丁全废」或「补丁全绿」。面板数字只说明文件被改了，不说明进程在用那份代码（AGENTS.md 陷阱 21/25）。
- **不要**动 `lib/redteam/` 那 1 MB 演练台当「顺手清理」——它和宿主版本无关，删了要重写一遍。
- **不要**把本文 §3.6（预设文件层）当成「已确认的指南命中」去改。它缺 guide 证据，先按「未确认」处理。

## 未确认

1. **profile 里遗留的 `- id: tool-executor-ptc / name: "@deepseek-ai/dsh-tool-executor-ptc"`（`cordis.patch.yml:1529-1530`）在 0.3.0-rc.2 是「静默忽略」还是「加载报错」**：当前 GUI 能起来说明不是致命，但我没有该 profile 的启动日志可以证明它被忽略。要确认：删掉这两行前后各启动一次，比对 `boot*.log` / `--dump-config` 输出。
2. **`includeHarnessIdentity` / `personaSuffix` 作为未知 config 键会不会被 0.3.0 的 schema 拒绝**：我只证明了这两个键在 0.3.0 的组合里不出现、源码里也没有；没有证明「传了会报错还是静默忽略」。
3. **`.agent-presets/<id>/agent.cordis.yml` 是否还有别的消费者**（例如 0.3.0 的某些 Web/CLI 路径、或 `dsh-tool-subagent` 的 `agent-presets` 字样）：解包树里没找到 loader，但 guide 里也没有对应条目，不能下「彻底没有」的结论。
4. **`pi-ai` 是否还以别的形式存在**（profile 级 `node_modules`、或运行期动态 `require`）：0.3.0 asar 内没有独立 `pi-ai` 包，`dsh-llm-pi-ai/lib/index.js` 154 KB 看起来是打包产物；若某条 LLM 路径仍 `import "pi-ai"`，那 #47/#49/#57 还有救。查法：在解包树上 `grep -r "pi-ai" dsh/node_modules/@deepseek-ai/dsh-llm-pi-ai/`。
5. **解包后 Electron 0.3.0 是否照常启动**：我没有真的解包 244 MB 去跑（本次只做只读分析）。这条是路径 A 的**前提**，必须先验一次：`resources/app.asar` 改名 → 启动 exe → 看窗口与 `/dsh-purge/status`。
6. **`desktop-shell` 那 6 条（#45/#46/#82/#83/#84/#92）在解包后的真实文案**：#92 的锚点形态我已证明变了，另外 5 条没验。
7. **`apply_patch` 默认开启**（`v0.2.3-alpha.2/apply-patch-default-on`）对本插件的影响：插件源码里**没有** `applyPatch` 锚点（grep 只有 `applyPatches` 函数名），所以按 brief 口径不算命中；但如果它想恢复「没有 apply_patch」的旧行为，需要在 preset/profile 的 `tool-fs` 行写 `applyPatch: false`——这属于新行为设计，不在本次适配范围。

## 参考

- `E:\test\dsh030\docs-0.3.0\upgrade-guide\v0.2.2-rc.5\system-prompt-integrations\guide.md`
- `…\v0.2.3-alpha.2\tool-registry-roots\guide.md`
- `…\v0.2.3-alpha.2\apply-patch-default-on\guide.md`（读了，判为不命中，见「未确认」7）
- `…\v0.2.3-alpha.4\agent-creation-registry\guide.md`
- `…\v0.2.3-alpha.4\declarative-agent-config\guide.md`
- 另外扫过但**没有命中**的（8 个版本目录全量 description 检查 + 相关条目精读）：`v0.2.2-rc.5/session-query-inspect-session-removed`（插件不用 `inspectSession`）、`v0.2.3-alpha.3/session-data-package`、`session-state-map`、`session-projection-publication`、`v0.3.0-alpha.1/client-ui-rewind-removed`（插件自带 rewind 面板用的是 `ctx.sessionQuery` + 自己的 HTTP 路由，不是 `ctx.rewind` 服务 —— 但 `lib/rewind.js:362` 的 `observeSession` 参数要按 0.3.0 再核一次）。

---

### 附：本次实测的产物（可复现，下次接手直接用）

- 解包出的 0.3.0 宿主树：`E:\test\dsh030\host030\aiBase\<pkg>\lib\index.js`（1000 个文件 / 28 MB，按 `<aiBase>/dsh-<pkg>/lib/index.js` 布局，正是 `targetFiles()` 要的形状）
- 锚点逐条报告：`E:\test\dsh030\host030\_anchor-report.txt`（`120` 条逐行 `patch_id | verdict | keys | missingKeys | replacements`）
- asar 清单：`E:\test\dsh030\_asar3.report.txt`（`entries=23174`，`dsh/node_modules/@deepseek-ai` 下 380 个 `dsh-*` 包目录）
- 复现脚本：`E:\test\dsh030\_extract_tree.cjs`（提包）、`_anchors.mjs`（跑 `targetFiles()` + `ALL_PATCHES` 判锚点）、`_asar3.cjs`（读 asar header，注意**不要**用 `_host-asar.cjs`，它的 pickle 偏移是错的）
