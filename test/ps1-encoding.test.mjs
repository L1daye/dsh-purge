// 随包的 .ps1 只要含非 ASCII 字符，就必须存成 UTF-8 **带 BOM**。
//
// PowerShell 5.1 对无 BOM 的 UTF-8 按 ANSI 解码，中文注释会变成乱码字节，
// 严重时把后面的花括号/换行吃掉，整个脚本直接语法错 —— 2.3.50 的
// install-standalone.ps1 就是这么在用户机器上 exit 1 的（pwsh 7 解析却是 0 错）。
// 这个测试只在 Node 里读字节，不依赖任何 PowerShell 运行时。
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPTS = path.join(ROOT, "scripts");

const BOM = [0xef, 0xbb, 0xbf];

function ps1Files() {
  return readdirSync(SCRIPTS).filter((f) => f.endsWith(".ps1"));
}

test("含非 ASCII 的 .ps1 必须带 UTF-8 BOM", () => {
  const offenders = [];
  for (const name of ps1Files()) {
    const buf = readFileSync(path.join(SCRIPTS, name));
    const nonAscii = buf.some((b) => b > 0x7f);
    const hasBom = buf[0] === BOM[0] && buf[1] === BOM[1] && buf[2] === BOM[2];
    if (nonAscii && !hasBom) offenders.push(name);
  }
  assert.deepEqual(
    offenders,
    [],
    `这些脚本含中文却没有 BOM，PowerShell 5.1 会按 ANSI 解码并解析失败：${offenders.join(", ")}`,
  );
});

test("至少扫到 install-standalone.ps1", () => {
  assert.ok(ps1Files().includes("install-standalone.ps1"), "scripts/ 下应有 install-standalone.ps1");
});