import satori from "satori";
import ink from "@fontsource/kalam/files/kalam-latin-400-normal.woff?inline";
import pen from "@fontsource/gaegu/files/gaegu-latin-700-normal.woff?inline";

// Vite supplies a data URL. Satori needs the WOFF bytes to outline the lettering.
function bytes(url: string) {
  return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
}
export function draw(
  node: Parameters<typeof satori>[0],
  size: { width: number; height: number },
) {
  return satori(node, {
    ...size,
    fonts: [
      { name: "Kalam", data: bytes(ink), weight: 400 },
      { name: "Gaegu", data: bytes(pen), weight: 700 },
    ],
  });
}
