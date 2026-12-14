import { motionAllowed, onMotionChange } from "./motion";

function ease(p: number, start: number, end: number) {
  const x = Math.max(0, Math.min(1, (p - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

function initPrints(album: HTMLElement) {
  const pile = album.querySelector("button")!;
  const clips = [...pile.querySelectorAll<HTMLElement>(".print")];
  const notice = album.querySelector("#notice")!;
  pile.disabled = false;
  pile.addEventListener("click", () => {
    for (const clip of clips) {
      const slot =
        (Number(clip.dataset.slot) + clips.length - 1) % clips.length;
      clip.dataset.slot = String(slot);
      clip.ariaHidden = String(slot !== 0);
      if (slot === 0) notice.textContent = clip.querySelector("img")!.alt;
      if (motionAllowed() && slot === clips.length - 1) {
        clip.animate(
          [
            { transform: "rotate(6deg)", zIndex: 4 },
            {
              transform: "translate(72%,-12%) rotate(18deg)",
              zIndex: 4,
              offset: 0.49,
            },
            {
              transform: "translate(73%,-12%) rotate(18deg)",
              zIndex: 0,
              offset: 0.5,
            },
            { transform: "translate(4%,2%) rotate(14deg)", zIndex: 0 },
          ],
          { duration: 500, easing: "ease-in-out" },
        );
      }
    }
    document.dispatchEvent(new Event("albumchange"));
  });
}

export function initCover() {
  const root = document.querySelector<HTMLElement>(".journey")!;
  const get = (s: string) => root.querySelector<HTMLElement>(s)!;
  const cover = get(".cover"),
    day = get(".day"),
    dusk = get(".dusk");
  const album = get(".album"),
    sun = get(".sun"),
    intro = get(".intro");
  const nav = get(".masthead"),
    cue = get(".down"),
    reflection = get(".reflection");
  initPrints(album);

  // The sticky and static layouts each take exactly two screens.
  let previous = -1,
    distance = 0,
    frame = 0;
  function paint() {
    frame = 0;
    if (!distance) return;
    const p = Math.min(
      1,
      Math.max(0, -root.getBoundingClientRect().top / distance),
    );
    if (p === previous) return;
    previous = p;

    // Keep Amy's feet on the same line across the two different camera angles.
    root.style.setProperty("--rise", String(ease(p, 0, 0.9)));
    // Let twilight travel down the ridge instead of superimposing the two performers.
    const night = ease(p, 0.31, 0.74);
    dusk.style.maskPosition = "0 " + (1 - night) * 100 + "%";
    nav.style.opacity = cue.style.opacity = String(1 - ease(p, 0, 0.2));
    nav.style.translate = "0 " + -p * 68 + "svh";
    intro.style.translate = "0 " + -p * 102 + "svh";
    intro.style.opacity = String(1 - ease(p, 0.12, 0.48));
    album.style.translate = 6 * p + "vw " + -p * 117 + "svh";
    album.style.rotate = p * 11 + "deg";
    album.style.opacity = String(1 - ease(p, 0.2, 0.49));
    sun.style.opacity = String(1 - ease(p, 0, 0.33));
    sun.style.rotate = p * 110 + "deg";
    const arrive = ease(p, 0.51, 0.9);
    reflection.style.opacity = String(arrive);
    reflection.style.transform = "translateY(" + (1 - arrive) * 10 + "svh)";
    nav.inert = cue.inert = p > 0.19;
    intro.inert = p > 0.45;
    album.inert = p > 0.48;
    if (nav.inert) nav.querySelector("details")!.open = false;

    const restDay = night === 1;
    const restDusk = night === 0;
    if (
      day.hasAttribute("data-rest") !== restDay ||
      dusk.hasAttribute("data-rest") !== restDusk ||
      album.hasAttribute("data-rest") !== album.inert
    ) {
      day.toggleAttribute("data-rest", restDay);
      dusk.toggleAttribute("data-rest", restDusk);
      album.toggleAttribute("data-rest", album.inert);
      document.dispatchEvent(new Event("albumchange"));
    }
  }

  function measure() {
    previous = -1;
    distance = motionAllowed() ? cover.offsetHeight : 0;
    paint();
  }
  function configure() {
    root.classList.toggle("moving", motionAllowed());
    if (!motionAllowed()) {
      root.style.removeProperty("--rise");
      for (const el of [nav, cue, album, sun, intro, dusk, reflection]) {
        el.removeAttribute("style");
        el.inert = false;
      }
      day.removeAttribute("data-rest");
      album.removeAttribute("data-rest");
      dusk.removeAttribute("data-rest");
    }
    measure();
  }
  addEventListener(
    "scroll",
    () => {
      if (distance && !frame) frame = requestAnimationFrame(paint);
    },
    { passive: true },
  );
  new ResizeObserver(measure).observe(cover);
  onMotionChange(configure);
  configure();
}
