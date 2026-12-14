import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

/** A card's or section's media: a looping video (MP4, with `poster`) or a still. */
const background = z.object({
  type: z.enum(["video", "still"]),
  src: z.string(),
  /** A smaller cut for phones. */
  portrait: z.string().optional(),
  poster: z.string().optional(),
  portraitPoster: z.string().optional(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().default(""),
});

/** One page per stop. All copy remains draft until Amy signs it off. */
const chapters = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/chapters" }),
  schema: z.object({
    order: z.number().int().positive(),
    /** The section's heading. */
    title: z.string(),
    layout: z.enum(["stop", "practice", "about", "contact"]).default("stop"),
    /** Footer label and shorter navigation label. */
    nav: z.string().optional(),
    short: z.string().optional(),
    /** Heading across the opening spread. */
    kicker: z.string().optional(),
    lead: z.string().optional(),
    /** A short note in Amy's handwriting. */
    note: z.string().optional(),
    badge: z.string().optional(),
    facts: z
      .array(z.object({ label: z.string(), value: z.string() }))
      .max(4)
      .default([]),
    cta: z
      .object({ label: z.string(), message: z.string().optional() })
      .optional(),
    background: background.optional(),
    draft: z.boolean().default(true),
  }),
});

/** Site-wide details: who, where, how to reach her, and the hero's words. */
const settings = defineCollection({
  loader: file("./src/content/settings.json"),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    currentlyIn: z.string(),
    replyNote: z.string(),
    contact: z.object({
      whatsapp: z.string().optional(),
      email: z.string().optional(),
      instagram: z.string().optional(),
    }),
    weddingsUrl: z.url().optional(),
    hero: z.object({
      motto: z.string(),
      crafts: z.array(z.string()).min(1),
      cue: z.string(),
      alt: z.string(),
    }),
  }),
});

export const collections = { chapters, settings };
