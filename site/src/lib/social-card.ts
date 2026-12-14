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
  return (
    name + ", " + role + ", moving on a mountain ridge beneath a blue sky."
  );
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
          paddingTop: 75,
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                fontFamily: "Kalam",
                fontSize: 134,
                lineHeight: 1.24,
                color: palette.yellow,
                transform: "rotate(-5deg)",
              },
              children: name,
            },
          },
          {
            type: "div",
            props: {
              style: { fontFamily: "Gaegu", fontSize: 58, color: palette.page },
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
  return sharp(await media("sky"))
    .resize(width, height)
    .composite([
      { input: ridge, top: height - 390, left: 0 },
      { input: Buffer.from(words) },
    ])
    .jpeg({ quality: 90 })
    .toBuffer();
}
