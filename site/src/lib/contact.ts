export type Channel = "whatsapp" | "email" | "instagram";
interface ContactDetails {
  whatsapp?: string;
  email?: string;
  instagram?: string;
}
export const channelLabels: Record<Channel, string> = {
  whatsapp: "WhatsApp",
  email: "Email",
  instagram: "Instagram",
};

export function contactHref(
  channel: Channel,
  details: ContactDetails,
): string | undefined {
  const value = details[channel]?.trim();
  if (!value) return;
  switch (channel) {
    case "whatsapp": {
      const number = value.replace(/\D/g, "");
      return number ? "https://wa.me/" + number : undefined;
    }
    case "email":
      return "mailto:" + value;
    case "instagram":
      return "https://www.instagram.com/" + value.replace(/^@/, "") + "/";
  }
}

// Keep the draft in the browser until the visitor chooses a channel.
export function withMessage(base: string, message: string) {
  if (!message.trim()) return base;
  const encoded = encodeURIComponent(message);
  if (base.startsWith("mailto:")) return base + "?body=" + encoded;
  if (base.startsWith("https://wa.me/")) return base + "?text=" + encoded;
  return base;
}
