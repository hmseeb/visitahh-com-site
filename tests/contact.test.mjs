// Guards the contact section: no form that fakes a receipt without delivering (OPS-71).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url));
const sha1 = (p) => createHash("sha1").update(read(p)).digest("hex");
const html = read("index.html").toString("utf8");
const start = html.indexOf('<div class="contact-form-wrap">');
const end = html.indexOf("        </div>\n      </div>\n    </section>", start);
const wrap = html.slice(start, end);

test("contact panel collects no visitor data and shows no receipt", () => {
  assert.ok(start > 0);
  assert.doesNotMatch(wrap, /<(form|input|textarea|select)\b/i);
  assert.doesNotMatch(html, /We received your message/i);
});

test("contact panel shows the approved notice and the existing phone link", () => {
  assert.match(wrap, /For service inquiries, call/);
  assert.match(wrap, /Online requests are unavailable\./);
  assert.match(wrap, /href="tel:7252053382"/);
});

test("index outside the contact panel is unchanged", () => {
  const rest = createHash("sha256").update(html.slice(0, start) + html.slice(end)).digest("hex");
  assert.equal(rest, "a69b3fd320edd365feb4b03c8f73c1e7d60d7a7d5c420f20577d7536a46b29ac");
});

test("pediatric page, styles, script and assets match the live deployment", () => {
  const live = {
    "pediatric/index.html": "a5fce6cb3664c130f504255fed3401d3eb6864a5",
    "js/main.js": "5093070edad6ba15aa62eef7d6fedf82e31df4ec",
    "css/styles.css": "eb1e78e0e5f9ab1f0e25f7d6e415286580df3c9a",
    "css/rise.css": "d703e2851dac64bfa35f73437fe81259102832a1",
    "assets/pediatric-home-care.jpg": "5c9c8289ca6cf718b2ad10470ba99f2ea56a8aa5",
    "assets/rise-pediatric-logo.png": "7f2b97668b99d18191544cf7fa47b4dbdc74dc1f",
    "assets/visita-logo-1.png": "39e3512ea09473d500e74cc003915d09dbe17158",
  };
  for (const [p, h] of Object.entries(live)) assert.equal(sha1(p), h, p);
});

test("form script stays inert when the form is absent", () => {
  assert.match(read("js/main.js").toString("utf8"), /form && form\.addEventListener/);
});
