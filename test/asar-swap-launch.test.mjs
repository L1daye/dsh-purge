import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const src = fs.readFileSync(new URL("../lib/desktop.js", import.meta.url), "utf8");

test("Windows asar swap helper is launched outside the caller Job Object via WMI", () => {
  const start = src.indexOf("function launchAsarSwapHelper(");
  const end = src.indexOf("/** 等当前桌面进程退出后把 app.asar 挪走", start);
  assert.ok(start > 0 && end > start, "launchAsarSwapHelper not found");
  const body = src.slice(start, end);
  assert.match(body, /Win32_ProcessStartup/);
  assert.match(body, /Win32_Process'\)\.Create/);
  assert.match(body, /execFileSync\(psExe, \["-NoProfile", "-NonInteractive", "-EncodedCommand"/);
  assert.match(body, /asar swap helper launched outside job via WMI/);
  // WMI is the primary path; old detached spawn remains only as a fallback.
  assert.ok(body.indexOf("execFileSync(") < body.indexOf('spawn("powershell.exe", helperArgs'));
  assert.match(body, /falling back to detached spawn/);
});

test("scheduleAsarSwapRestart delegates helper launch to launchAsarSwapHelper", () => {
  const start = src.indexOf("export function scheduleAsarSwapRestart(");
  const end = src.indexOf("export function desktopRestartChoice", start);
  assert.ok(start > 0 && end > start);
  const body = src.slice(start, end);
  assert.match(body, /launchAsarSwapHelper\(script, waitPid, asar, exe\)/);
  assert.match(body, /if \(exit !== false\) gracefulExit\(\)/);
});
