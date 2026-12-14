import { getCollection, getEntry } from "astro:content";
import { whatsappUrl } from "./contact";

const whatsapp = whatsappUrl(import.meta.env.PUBLIC_WHATSAPP_URL);

/**
 * Everything the pages need from the content files: the site settings, the
 * things Amy does (the stops) in order, the practice, about and contact sections.
 */
export async function getSite() {
  const settingsEntry = await getEntry("settings", "site");
  if (!settingsEntry) {
    throw new Error("src/content/settings.json needs an entry with id 'site'");
  }
  const chapters = (await getCollection("chapters")).sort(
    (a, b) => a.data.order - b.data.order,
  );
  const only = (layout: "practice" | "about" | "contact") => {
    const entry = chapters.find((chapter) => chapter.data.layout === layout);
    if (!entry) {
      throw new Error(
        `src/content/chapters needs one file with layout: ${layout}`,
      );
    }
    return entry;
  };
  const practice = only("practice");
  const about = only("about");
  const contact = only("contact");
  const enquiry = contact.data.cta;
  if (!enquiry) throw new Error("The contact chapter needs a default enquiry.");
  return {
    settings: settingsEntry.data,
    whatsapp,
    stops: chapters.filter((chapter) => chapter.data.layout === "stop"),
    practice,
    about,
    contact,
    enquiry,
  };
}
