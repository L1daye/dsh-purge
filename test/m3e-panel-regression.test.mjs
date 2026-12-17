import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const root = new URL("../", import.meta.url);
const src = fs.readFileSync(new URL("src/client/m3e-panel.jsx", root), "utf8");
const built = fs.readFileSync(new URL("client.js", root), "utf8");

test("M3E hero shield uses X while patches are not all applied and check only when allDone", () => {
  assert.match(src, /'shield-x':\s*\[/);
  assert.match(src, /<Icon name=\{allDone \? 'shield' : 'shield-x'\} size=\{176\} className="dshp-m3-hero-shield" \/>/);
  assert.match(built, /name:\w+\?"shield":"shield-x",size:176,className:"dshp-m3-hero-shield"/);
});

test("built client keeps lit-html whitespace class intact (space, tab, newline, form-feed, carriage-return)", () => {
  const at = built.indexOf('createPolicy("lit-html"');
  assert.ok(at >= 0, "lit-html marker missing from built client");
  const m = built.slice(at, at + 1000).match(/`(\[[^`]+\])`/);
  assert.ok(m, "lit-html whitespace class not found");
  const cls = m[1];
  for (const ch of [" ", "\t", "\n", "\\f", "\\r"]) assert.ok(cls.includes(ch), `missing ${JSON.stringify(ch)} in ${JSON.stringify(cls)}`);
});

test("sealedPending requires no located ai_base, so post-apply stats are not hidden", () => {
  assert.match(src, /const sealedPending = Boolean\(!located && state && state\.surface === 'desktop' && state\.asar_still_sealed\)/);
});
test("new installs default to monochrome dark while saved palette indices still win", () => {
  assert.match(src, /localStorage\.getItem\(PAL_KEY\)/);
  assert.match(src, /findIndex\(\(p\) => p\.id === 'monochrome'\)/);
  const pal = src.slice(src.indexOf("export const PALETTES"), src.indexOf("const PAL_KEY"));
  assert.ok(pal.indexOf("id: 'monochrome'") > 0);
  assert.match(src, /return fallback >= 0 \? fallback : 0/);
});
