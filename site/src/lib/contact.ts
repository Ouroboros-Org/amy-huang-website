// Only emit an HTTPS chat destination. Each page supplies its own message.
export function whatsappUrl(value?: string) {
  const input = value?.trim();
  if (!input) return;
  const match = input.match(
    /^(?:https:\/\/)?wa\.me\/([1-9]\d{6,14}|message\/[a-z0-9_-]+)\/?(?:[?#].*)?$/i,
  );
  if (!match) {
    throw new Error(
      "Set PUBLIC_WHATSAPP_URL to https://wa.me/<international-number> or https://wa.me/message/<code>.",
    );
  }
  return "https://wa.me/" + match[1].replace(/^message\//i, "message/");
}

// WhatsApp Business short links manage their own greeting.
export function canPrefill(url: string) {
  return (
    url.startsWith("https://wa.me/") &&
    !url.startsWith("https://wa.me/message/")
  );
}

export function withMessage(base: string, message: string) {
  if (!message.trim()) return base;
  const encoded = encodeURIComponent(message);
  if (base.startsWith("mailto:")) return base + "?body=" + encoded;
  if (canPrefill(base)) return base + "?text=" + encoded;
  return base;
}
