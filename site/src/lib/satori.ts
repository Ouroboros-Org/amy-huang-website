import satori from "satori";
import display from "@fontsource/newsreader/files/newsreader-latin-400-normal.woff?inline";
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
    fonts: [{ name: "Newsreader", data: bytes(display), weight: 400 }],
  });
}
