import { palette } from "./brand";
import { draw } from "./satori";

export function renderIcon(initial: string, { rounded }: { rounded: boolean }) {
  return draw(
    {
      type: "div",
      props: {
        style: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 64,
          height: 64,
          borderRadius: rounded ? 14 : 0,
          backgroundColor: palette.wine,
          fontFamily: "Newsreader",
          fontSize: 50,
          lineHeight: 1,
          paddingTop: 11,
          color: palette.peach,
        },
        children: initial,
      },
    },
    { width: 64, height: 64 },
  );
}
