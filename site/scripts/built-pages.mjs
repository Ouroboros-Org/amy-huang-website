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

test("the cover leads to classes and shows before the gallery and secondary work", () => {
  const home = page("/");
  const ids = [
    "top",
    "lake",
    "card-teaching",
    "card-performing",
    "practice",
    "about",
    "also",
    "contact",
  ];
  let position = -1;
  for (const id of ids) {
    const next = home.indexOf('id="' + id + '"');
    assert.ok(next > position, "missing or out of order: " + id);
    position = next;
  }
  assert.match(home, /href="#lake"/);
  assert.match(home, /WhatsApp is usually the quickest way/);
  const secondary = home.slice(
    home.indexOf('id="also"'),
    home.indexOf('id="contact"'),
  );
  for (const route of ["/hair/", "/drone/"]) {
    assert.ok(secondary.includes('href="' + route + '"'));
  }
  const gallery = home.slice(
    home.indexOf('id="practice"'),
    home.indexOf('id="about"'),
  );
  assert.ok(gallery.includes("Sharing it is my work."));
  assert.equal([...gallery.matchAll(/<img\b[^>]*\balt="[^"]+"/g)].length, 8);
});

test("both lake scenes have matching stills and no autoplay dependency", () => {
  const home = page("/");
  const opening = home.slice(
    home.indexOf('id="top"'),
    home.indexOf('id="work"'),
  );
  for (const name of ["lake.webm", "daylight.mp4", "fire-lake.mp4"]) {
    assert.ok(opening.includes('src="/media/journal/' + name + '"'), name);
    const poster = name.split(".")[0] + ".webp";
    assert.ok(opening.includes("/media/journal/" + poster + '"'), poster);
  }
  for (const [, attributes] of opening.matchAll(/<video\b([^>]*)>/g)) {
    assert.match(attributes, /\bmuted\b/);
    assert.match(attributes, /\bplaysinline\b/);
    assert.match(attributes, /\bloop\b/);
    assert.match(attributes, /preload="none"/);
    assert.doesNotMatch(attributes, /\bautoplay\b/);
  }
});
