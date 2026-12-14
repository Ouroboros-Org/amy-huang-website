import assert from "node:assert/strict";
import { test } from "node:test";
import { canPrefill, whatsappUrl, withMessage } from "../src/lib/contact.ts";

test("an unset dashboard link cannot open an unaddressed chat", () => {
  assert.equal(whatsappUrl(), undefined);
  assert.equal(whatsappUrl("  "), undefined);
});

test("accept a pasted wa.me link and replace old message and tracking parameters", () => {
  const base = whatsappUrl(" wa.me/12025550110/?text=old&ref=ad#link ");
  assert.equal(base, "https://wa.me/12025550110");
  assert.equal(whatsappUrl(base), base);
  assert.equal(canPrefill(base), true);
  const message = "Hi Amy!\nQigong & tai chi? +1";
  const url = new URL(withMessage(base, message));
  assert.deepEqual([...url.searchParams], [["text", message]]);
  assert.equal(withMessage(base, "  "), base);
});

test("business short links keep their own greeting and case-sensitive code", () => {
  const link = "https://wa.me/message/aBcd1234";
  assert.equal(whatsappUrl(link + "?src=qr"), link);
  assert.equal(canPrefill(link), false);
  assert.equal(withMessage(link, "a private note"), link);
});

test("a malformed setting stops the build without printing the submitted value", () => {
  for (const value of [
    "https://wa.me/",
    "wa.me/message/",
    "wa.me/0123456789",
    "wa.me/123",
    "wa.me/12025550110/more",
    "https://wa.me.example.org/12025550110",
    "https://wa.me@other.example/12025550110",
    "javascript:alert(1)",
    "sensitive-invalid-input",
  ]) {
    assert.throws(
      () => whatsappUrl(value),
      (error) =>
        error.message.includes("PUBLIC_WHATSAPP_URL") &&
        !error.message.includes("sensitive-invalid-input"),
    );
  }
});

test("only email and direct WhatsApp links include the draft", () => {
  const message = "Hi Amy!\nQigong & tai chi? +1";
  const email = "mailto:test@example.com";
  assert.equal(
    new URL(withMessage(email, message)).searchParams.get("body"),
    message,
  );
  const profile = "https://www.instagram.com/example/";
  assert.equal(withMessage(profile, message), profile);
});
