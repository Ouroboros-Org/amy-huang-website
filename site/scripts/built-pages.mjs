import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

// Check the actual static output, including links generated from Markdown.
const offerings = ["/teaching/", "/performing/", "/hair/", "/drone/"];
const page = (route) => readFileSync(join("dist", route, "index.html"), "utf8");

test("the four published offering routes stay linked and have distinct enquiries", () => {
  const drafts = new Set();
  const home = page("/");
  for (const route of offerings) {
    assert.ok(home.includes('href="' + route + '"'), route);
    const html = page(route);
    assert.ok(html.includes('href="#contact"'), route);
    const draft = html.match(
      /<textarea\b[^>]*id="draft"[^>]*>([^<]+)<\/textarea>/,
    )?.[1];
    assert.ok(draft, route);
    drafts.add(draft);
  }
  assert.equal(drafts.size, offerings.length);
});

test("all internal links, fragments and media resolve on the built pages", () => {
  for (const route of ["/", ...offerings]) {
    const html = page(route);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, "duplicate id on " + route);
    for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
      const target = new URL(href, "https://site.test" + route);
      if (target.origin !== "https://site.test") continue;
      const dest = page(target.pathname);
      if (target.hash)
        assert.ok(
          dest.includes('id="' + target.hash.slice(1) + '"'),
          route + " → " + href,
        );
    }
    for (const [, file] of html.matchAll(
      /\s(?:src|srcset|poster)="(\/[^"]+)"/g,
    )) {
      assert.ok(existsSync(join("dist", file)), route + " → " + file);
    }
  }
});
