import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ensureProfileBundles, ensureProfileConfigBlock, ensureProfileBodyInsert } from "../lib/profile-insert.js";

const tmpProfile = () => fs.mkdtempSync(path.join(os.tmpdir(), "dsh-purge-runtime-test-"));

test("fresh rc3 profile: empty [] is normalized before config block is appended", () => {
  const dir = tmpProfile();
  const fp = path.join(dir, "cordis.patch.yml");
  fs.writeFileSync(fp, "[]\n", "utf8");
  const r = ensureProfileConfigBlock(dir);
  assert.equal(r.ok, true);
  assert.equal(r.wrote, true);
  const text = fs.readFileSync(fp, "utf8");
  assert.equal(text.startsWith("[]"), false);
  assert.equal(/^\s*\[\s*\]\s*$/m.test(text), false);
  assert.match(text, /^\s*- id: session-telemetry-otel/m);
  const topLevelIds = text.split(/\r?\n/).filter((line) => /^-\s+id:\s+/.test(line));
  assert.ok(topLevelIds.length >= 12);
});

test("fresh rc3 profile: bundle owns the main row; user insert is not duplicated", () => {
  const dir = tmpProfile();
  const fp = path.join(dir, "cordis.patch.yml");
  fs.writeFileSync(fp, "[]\n", "utf8");
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "dsh-profile-desktop", dependencies: {} }));
  const b = ensureProfileBundles(dir);
  assert.equal(b.ok, true);
  assert.equal(b.wrote, true);
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  assert.deepEqual(pkg.dsh.profile.bundles, ["dsh-purge"]);
  const before = fs.readFileSync(fp, "utf8");
  const insert = ensureProfileBodyInsert(dir);
  assert.equal(insert.ok, true);
  assert.equal(insert.wrote, false);
  assert.equal(fs.readFileSync(fp, "utf8"), before, "user patch file must stay untouched");
});

test("legacy profile with existing user insert is preserved", () => {
  const dir = tmpProfile();
  const fp = path.join(dir, "cordis.patch.yml");
  const legacy = "- insert:\n    - id: dsh-purge\n      name: dsh-purge\n";
  fs.writeFileSync(fp, legacy, "utf8");
  const r = ensureProfileBodyInsert(dir);
  assert.equal(r.wrote, false);
  assert.equal(fs.readFileSync(fp, "utf8"), legacy);
});

test("package bundle patch declares dsh-purge main row by insert", () => {
  const text = fs.readFileSync(new URL("../cordis.patch.yml", import.meta.url), "utf8");
  assert.match(text, /-\s+insert:\s*\n\s+- id: dsh-purge\s*\n\s+name: dsh-purge/m);
  assert.match(text, /-\s+id: dsh-purge\s*\n\s+name: dsh-purge/m);
});
