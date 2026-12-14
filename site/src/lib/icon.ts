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
          backgroundColor: palette.sky,
          fontFamily: "Kalam",
          fontSize: 58,
          lineHeight: 1,
          paddingTop: 12,
          color: palette.yellow,
        },
        children: initial,
      },
    },
    { width: 64, height: 64 },
  );
}
