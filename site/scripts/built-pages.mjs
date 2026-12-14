import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { whatsappUrl } from "../src/lib/contact.ts";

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

test("every page has a working enquiry path with or without a dashboard link", () => {
  for (const route of ["/", ...offerings]) {
    const html = page(route);
    const header = html.match(/<a class="hello" href="([^"]+)"/)?.[1];
    const draft = html.match(
      /<textarea\b[^>]*name="text"[^>]*>([^<]+)<\/textarea>/,
    )?.[1];
    assert.ok(header && draft, route);
    assert.ok(!html.includes("Preview only"), route);
    const configured = whatsappUrl(process.env.PUBLIC_WHATSAPP_URL);
    if (configured) assert.equal(header.split("?")[0], configured, route);
    if (header === "#contact") {
      assert.ok(
        html.includes('data-placeholder="Set PUBLIC_WHATSAPP_URL'),
        route,
      );
      assert.ok(html.includes("Copy for WhatsApp"), route);
      assert.ok(!/\s(?:href|action)="https:\/\/wa\.me\//.test(html), route);
      assert.ok(!html.includes("<form"), route);
      continue;
    }
    const target = new URL(header);
    assert.equal(target.origin, "https://wa.me");
    assert.ok(
      !html.includes('data-placeholder="Set PUBLIC_WHATSAPP_URL'),
      route,
    );
    if (target.pathname.startsWith("/message/")) {
      assert.ok(html.includes('class="chat" href="' + header + '"'), route);
      assert.ok(html.includes("Copy message"), route);
      continue;
    }
    assert.equal(target.searchParams.get("text"), draft, route);
    const form = html.match(/<form\b[^>]*>/)?.[0];
    assert.ok(
      form?.includes('action="' + target.origin + target.pathname + '"'),
      route,
    );
    assert.match(form, /method="get"/);
    assert.ok(html.includes('type="submit"'), route);
  }
});

test("the signature has a text equivalent and the sun appears only over the lake", () => {
  const home = page("/");
  const greeting = home.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1];
  assert.ok(greeting);
  assert.match(greeting.replace(/<[^>]+>/g, " "), /oh hi, I’m\s+Amy Huang/);
  assert.match(greeting, /<svg\b[^>]*aria-hidden="true"/);
  assert.equal(home.match(/class="balance"/g)?.length, 1);
  assert.match(home, /class="reflection">\s*<svg class="balance"/);
  for (const route of offerings) {
    assert.doesNotMatch(page(route), /class="balance"/, route);
  }
});

test("the flip control describes the first photo and has a caption for each turn", () => {
  const home = page("/");
  assert.match(home, /<button[^>]+class="pile"[^>]+aria-describedby="notice"/);
  const descriptions = [...home.matchAll(/data-description="([^"]+)"/g)].map(
    (match) => match[1],
  );
  const captions = [...home.matchAll(/class="caption">([^<]+)</g)].map(
    (match) => match[1],
  );
  assert.equal(descriptions.length, 3);
  assert.equal(captions.length, descriptions.length);
  descriptions.forEach((description, i) => {
    assert.ok(description.startsWith(`${i + 1} of ${descriptions.length}.`));
    assert.ok(description.includes(captions[i]));
  });
  assert.equal(
    home.match(/id="notice" role="status">\s*([^<]+)</)?.[1].trim(),
    descriptions[0],
  );
});

test("the cover introduces Amy and keeps the flip control and both discipline pairs", () => {
  const home = page("/");
  const opening = home.slice(
    home.indexOf('id="top"'),
    home.indexOf('id="work"'),
  );
  const copy = opening.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  assert.ok(copy.includes("Amy Huang"));
  assert.ok(
    copy.includes("My mission is to help people get into their bodies"),
  );
  assert.ok(!copy.includes("travel a lot"));
  assert.ok(opening.includes('<button type="button" class="pile"'));
  assert.deepEqual(
    [...opening.matchAll(/data-slot="(\d+)"/g)].map((m) => m[1]),
    ["0", "1", "2"],
  );
  assert.equal([...opening.matchAll(/class="crafts"/g)].length, 2);
  for (const label of [
    "Martial Arts",
    "Movement",
    "Weapon Flow",
    "Fire/LED Performance",
  ])
    assert.ok(copy.includes(label), label);
});

test("retreats are in development and the Canadian wedding enquiry stays on the hair page", () => {
  const teaching = page("/teaching/");
  assert.ok(
    teaching.includes("Retreats") &&
      teaching.includes("putting together movement retreats"),
  );
  assert.ok(!teaching.includes('href="/retreats/"'));
  assert.ok(page("/hair/").includes('id="canada"'));
  assert.ok(page("/").includes("my biggest fan."));
});
