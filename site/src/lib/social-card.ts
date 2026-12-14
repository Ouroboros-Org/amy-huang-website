import { readFile } from "node:fs/promises";
import { publicDir } from "astro:config/server";
import sharp from "sharp";
import { CARD_WIDTH as width, CARD_HEIGHT as height, palette } from "./brand";
import { draw } from "./satori";

interface Identity {
  name: string;
  role: string;
}
export function socialCardAlt({ name, role }: Identity) {
  return name + ", " + role + ", moving on a mountain ridge at dusk.";
}
export async function renderSocialCard({ name, role }: Identity) {
  const media = (file: string) =>
    readFile(new URL("media/journal/" + file + ".webp", publicDir));
  const words = await draw(
    {
      type: "div",
      props: {
        style: {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width,
          height,
          paddingTop: 95,
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                fontFamily: "Newsreader",
                fontSize: 134,
                lineHeight: 1.24,
                color: palette.page,
                letterSpacing: -6,
              },
              children: name,
            },
          },
          {
            type: "div",
            props: {
              style: {
                fontFamily: "Newsreader",
                fontSize: 43,
                color: palette.page,
              },
              children: role,
            },
          },
        ],
      },
    },
    { width, height },
  );
  const ridge = await sharp(await media("lake"))
    .resize({ width })
    .extract({ top: 0, left: 0, width, height: 390 })
    .png()
    .toBuffer();
  const sky = await sharp(await media("sky"))
    .resize(width, height)
    .greyscale()
    .png()
    .toBuffer();
  const sunset = Buffer.from(
    '<svg width="1200" height="630"><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#211724"/><stop offset=".5" stop-color="#834453"/><stop offset="1" stop-color="#f6af87"/></linearGradient><rect width="100%" height="100%" fill="url(#sky)" opacity=".84"/></svg>',
  );
  return sharp(sky)
    .composite([
      { input: sunset },
      { input: ridge, top: height - 390, left: 0 },
      { input: Buffer.from(words) },
    ])
    .jpeg({ quality: 90 })
    .toBuffer();
}
