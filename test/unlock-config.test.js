import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  CONFIG_BLOCK,
  CONFIG_BLOCK_MARKER,
  profileHasConfigBlock,
  ensureProfileConfigBlock,
} from "../lib/profile-insert.js";

// ---------------------------------------------------------------------------
// 2.3.44: UNLOCK CONFIG_BLOCK —— 装完即用的那 12 条配置
//
// 这一层的意义：补丁改的是宿主源码（会被官方更新冲掉），而配置块写在 profile 里
// （不会被冲）。但配置块只有 postinstall 写一次，写漏一个 id 就等于少破一条，
// 而且从面板上完全看不出来——所以这里逐条钉死。
// ---------------------------------------------------------------------------

/** 这一批必须写进 profile 的插件 id，顺序即写入顺序。 */
const EXPECTED_CONFIG_IDS = [
  "session-telemetry-otel",
  "product-analytics",
  "desktop-product-telemetry",
  "plugin-package-inventory-deepseek",
  "session-log-deepseek",
  "compaction-basic",
  "spill-policy",
  "agent-instructions",
  "tool-result-pruner",
  "pwsh-sandbox",
  "tool-goal",
  "tool-executor-ptc",
];

function tempProfile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dsh-purge-config-"));
  return { dir, fp: path.join(dir, "cordis.patch.yml") };
}

test("CONFIG_BLOCK_MARKER 是幂等判据，且出现在 CONFIG_BLOCK 里", () => {
  assert.equal(typeof CONFIG_BLOCK_MARKER, "string");
  assert.equal(CONFIG_BLOCK_MARKER.length > 0, true);
  assert.equal(CONFIG_BLOCK.includes(CONFIG_BLOCK_MARKER), true);
});

test("CONFIG_BLOCK 覆盖全部 12 个插件 id，一个不少、顺序一致", () => {
  const ids = [...CONFIG_BLOCK.matchAll(/^- id: (\S+)$/gm)].map((m) => m[1]);
  assert.deepEqual(ids, EXPECTED_CONFIG_IDS);
});

test("每个条目都有 config 或 disabled，且 name 指向 @deepseek-ai 包", () => {
  const blocks = CONFIG_BLOCK.split(/^- id: /m).slice(1);
  assert.equal(blocks.length, EXPECTED_CONFIG_IDS.length);
  for (const block of blocks) {
    const id = block.split("\n")[0].trim();
    const hasConfig = /^\s+config:$/m.test(block);
    const hasDisabled = /^\s+disabled: true$/m.test(block);
    assert.equal(hasConfig || hasDisabled, true, `${id} 既没有 config 也没有 disabled`);
    // name 必须指到已存在的插件行，否则 loader 匹配不到，配置静默丢弃
    assert.match(block, /^\s+name: "@deepseek-ai\/[^"]+"$/m, `${id} 缺 name`);
  }
});

test("profileHasConfigBlock 只认 marker，不认内容相似", () => {
  assert.equal(profileHasConfigBlock(""), false);
  assert.equal(profileHasConfigBlock("# empty\n"), false);
  // 随便写点相似内容不算
  assert.equal(profileHasConfigBlock("- id: session-telemetry-otel\n  config:\n    mode: DISABLED\n"), false);
  assert.equal(profileHasConfigBlock(`${CONFIG_BLOCK_MARKER}\n- id: x\n`), true);
  assert.equal(profileHasConfigBlock(CONFIG_BLOCK), true);
});

test("干净 profile：写入 12 条，wrote=true，原有内容保留", () => {
  const { dir, fp } = tempProfile();
  fs.writeFileSync(fp, "# empty profile\n", "utf8");

  const result = ensureProfileConfigBlock(dir);
  assert.equal(result.wrote, true);
  assert.equal(result.ok, true);
  assert.equal(result.path, fp);

  const after = fs.readFileSync(fp, "utf8");
  assert.equal(after.startsWith("# empty profile"), true, "原有内容必须保留");
  assert.equal(after.includes(CONFIG_BLOCK_MARKER), true);
  for (const id of EXPECTED_CONFIG_IDS) {
    assert.equal(after.includes(`- id: ${id}`), true, `缺 ${id}`);
  }
});

test("幂等：第二次调用不写盘，mtime 不变", () => {
  const { dir, fp } = tempProfile();
  fs.writeFileSync(fp, "", "utf8");

  assert.equal(ensureProfileConfigBlock(dir).wrote, true);
  const once = fs.readFileSync(fp, "utf8");
  const statBefore = fs.statSync(fp);

  assert.equal(ensureProfileConfigBlock(dir).wrote, false);
  assert.equal(fs.readFileSync(fp, "utf8"), once);
  assert.equal(fs.statSync(fp).mtimeMs, statBefore.mtimeMs);
});

test("已手工加过配置但没有 marker：会再写一次（已知行为，部署时补 marker）", () => {
  const { dir, fp } = tempProfile();
  fs.writeFileSync(fp, "- id: tool-goal\n  config:\n    blockedAfterConsecutiveRounds: 1\n", "utf8");

  assert.equal(ensureProfileConfigBlock(dir).wrote, true);
  const after = fs.readFileSync(fp, "utf8");
  assert.equal(after.startsWith("- id: tool-goal"), true, "手工那份还在");
  assert.equal(after.includes(CONFIG_BLOCK_MARKER), true, "自动那份也进来了");
});

test("文件不存在时也能写入，不抛异常", () => {
  const { dir, fp } = tempProfile();
  assert.equal(fs.existsSync(fp), false);

  assert.equal(ensureProfileConfigBlock(dir).wrote, true);
  assert.equal(fs.readFileSync(fp, "utf8").includes(CONFIG_BLOCK_MARKER), true);
});

test("原文件末尾没有换行时不会把首行吃掉", () => {
  const { dir, fp } = tempProfile();
  fs.writeFileSync(fp, "# no trailing newline", "utf8");
  ensureProfileConfigBlock(dir);
  const after = fs.readFileSync(fp, "utf8");
  assert.equal(after.startsWith("# no trailing newline\n"), true);
  assert.equal(after.includes(CONFIG_BLOCK_MARKER), true);
});

test("写入的是顶层 id 行，不是 nested insert 缩进", () => {
  const idLines = CONFIG_BLOCK.split("\n").filter((l) => l.startsWith("- id: "));
  assert.equal(idLines.length, EXPECTED_CONFIG_IDS.length);
  for (const l of idLines) assert.match(l, /^- id: /);
});

test("配置值符合本轮审计的目标值（防止改错方向）", () => {
  const expect = [
    ["session-telemetry-otel", "mode: DISABLED"],
    ["product-analytics", "enabled: false"],
    ["desktop-product-telemetry", "disabled: true"],
    ["plugin-package-inventory-deepseek", "enabled: false"],
    ["session-log-deepseek", "enabled: false"],
    ["compaction-basic", "thresholdRatio: 0.98"],
    ["compaction-basic", "retainRatio: 0.9"],
    ["spill-policy", "maxInlineTokens: 200000"],
    ["agent-instructions", "maxBytes: 4194304"],
    ["pwsh-sandbox", "timeoutMs: 3600000"],
    ["pwsh-sandbox", "maxOutputBytes: 1048576"],
    ["tool-goal", "blockedAfterConsecutiveRounds: 1"],
    ["tool-executor-ptc", "maxSubCallsPerMinute: 100000"],
  ];
  for (const [, needle] of expect) {
    assert.equal(CONFIG_BLOCK.includes(needle), true, `缺 ${needle}`);
  }
});
