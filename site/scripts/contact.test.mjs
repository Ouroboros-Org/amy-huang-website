import assert from "node:assert/strict";
import { test } from "node:test";
import { contactHref, withMessage } from "../src/lib/contact.ts";

test("empty contacts don't generate links", () => {
  for (const channel of ["email", "whatsapp", "instagram"]) {
    assert.equal(contactHref(channel, {}), undefined);
    assert.equal(contactHref(channel, { [channel]: "   " }), undefined);
  }
  assert.equal(contactHref("whatsapp", { whatsapp: "+" }), undefined);
});
test("send edited drafts as a body, preserving line breaks and punctuation", () => {
  const message = "Hi Amy!\nQigong & tai chi? +1";
  const number = contactHref("whatsapp", { whatsapp: "+1 202 555 0110" });
  assert.equal(number, "https://wa.me/12025550110");
  assert.equal(
    new URL(withMessage(number, message)).searchParams.get("text"),
    message,
  );
  const email = contactHref("email", { email: "test@example.com" });
  assert.equal(email, "mailto:test@example.com");
  assert.equal(
    new URL(withMessage(email, message)).searchParams.get("body"),
    message,
  );
  assert.equal(withMessage(email, "  "), email);
});
test("Instagram opens the profile without disclosing a draft", () => {
  const base = contactHref("instagram", { instagram: "@example" });
  assert.equal(
    withMessage(base, "a private note"),
    "https://www.instagram.com/example/",
  );
});
