// Only public site files may reach the Vercel deployment; tests, CI and notes stay out.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const PUBLIC = ["assets", "css", "index.html", "js", "pediatric"];

test(".vercelignore ignores everything at the root except the public site", () => {
  assert.ok(existsSync(new URL(".vercelignore", root)), ".vercelignore missing");
  const lines = readFileSync(new URL(".vercelignore", root), "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  assert.equal(lines[0], "/*");
  const allowed = lines.slice(1).map((l) => { assert.match(l, /^!\/?[^/*]+$/); return l.replace(/^!\/?/, ""); });
  assert.deepEqual([...allowed].sort(), PUBLIC);
  const present = readdirSync(root).filter((n) => n !== ".git");
  for (const n of PUBLIC) assert.ok(present.includes(n), `missing public file ${n}`);
  for (const n of ["tests", ".github", "README.md", "test_services.py", ".vercelignore"]) assert.ok(!allowed.includes(n), `${n} must not deploy`);
});
