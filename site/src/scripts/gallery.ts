import { motionAllowed, onMotionChange } from "./motion";

// Centres relative to the cover, followed by each print's final tilt.
// The first three are the actual clips in the flip-through stack.
const wide = [
  [-0.365, -0.06, -14],
  [0.351, -0.071, 16],
  [-0.08, 0.385, -3],
  [-0.236, -0.38, 8],
  [0.033, -0.373, -6],
  [0.18, 0.36, -9],
  [-0.347, 0.36, 7],
  [0.421, 0.36, 13],
  [0.313, -0.423, 10],
];
const upright = [
  [-0.32, -0.255, -16],
  [0.308, -0.26, 14],
  [-0.018, 0.294, -22],
  [-0.08, -0.424, 8],
  [-0.341, 0.22, 7],
  [0.323, 0.22, -11],
  [-0.293, 0.385, -8],
  [0.277, 0.399, 12],
  [0.016, -0.218, -4],
];
const clamp = (n: number) => Math.min(1, Math.max(0, n));
function ease(p: number, start: number, end: number) {
  const x = clamp((p - start) / (end - start));
  return x * x * (3 - 2 * x);
}

export function initGallery() {
  const root = document.querySelector<HTMLElement>(".journey")!;
  const get = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const cover = get(".cover"),
    land = get(".land"),
    album = get(".album");
  const ridge = land.querySelector("video")!;
  const pile = album.querySelector("button")!;
  const clips = [...pile.querySelectorAll<HTMLElement>(".print")];
  const photos = [...root.querySelectorAll<HTMLElement>(".snapshot")];
  const prints = [...clips, ...photos];
  const title = get("#gallery-title"),
    me = get(".me"),
    also = get(".metoo");
  const leaving = [
    ".masthead",
    ".intro",
    ".sun",
    ".flip",
    ".sparkles",
    ".down",
  ].map(get);
  const refresh = () => document.dispatchEvent(new Event("albumchange"));
  pile.disabled = false;
  pile.addEventListener("click", () => {
    for (const clip of clips) {
      const slot =
        (Number(clip.dataset.slot) + clips.length - 1) % clips.length;
      clip.dataset.slot = String(slot);
      clip.ariaHidden = String(slot !== 0);
      if (slot === 0)
        get("#notice").textContent = clip.querySelector("img")!.alt;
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
    refresh();
  });

  function measure() {
    const w = cover.clientWidth,
      h = cover.clientHeight;
    const portrait = w / h <= 0.8;
    const dx = w / 2 - album.offsetLeft,
      dy = h / 2 - album.offsetTop;
    const shrink = Math.min(
      1,
      Math.min(w * (portrait ? 0.24 : 0.156), h * (portrait ? 0.19 : 0.245)) /
        album.offsetWidth,
    );
    const ly = land.offsetTop,
      lh = land.offsetHeight;
    const sourceWidth =
      ridge.videoWidth || land.querySelector("img")!.naturalWidth;
    const maxZoom = Math.min(
      portrait ? 1.51 : 1.115,
      Math.max(1, sourceWidth / land.clientWidth),
    );
    const endY = Math.max(
      h * 0.435 - lh * 0.32,
      h - lh * (0.3 + 0.7 * maxZoom) + 2,
    );
    const distance = root.offsetHeight - h;
    const positions = portrait ? upright : wide;
    let previous = -1;
    return () => {
      const p = clamp(-root.getBoundingClientRect().top / distance);
      if (p === previous) return;
      previous = p;
      const travel = ease(p, 0, 0.24);
      const exit = ease(p, 0.56, 0.815);
      const focus = ease(p, 0.735, 0.99);
      const scattered = p > 0.12;
      if (scattered !== root.classList.contains("scattered")) {
        root.classList.toggle("scattered", scattered);
        pile.inert = scattered;
        leaving.forEach((el) => (el.inert = scattered));
        if (scattered) get(".quick-menu").removeAttribute("open");
      }
      const resting = p > 0.21;
      if (album.hasAttribute("data-rest") !== resting) {
        album.toggleAttribute("data-rest", resting);
        refresh();
      }
      leaving.forEach((el, i) => {
        el.style.opacity = String(1 - ease(p, 0, i === 1 ? 0.18 : 0.12));
        el.style.translate = "0 " + -travel * (i === 1 ? 32 : 16) + "svh";
      });
      album.style.translate = dx * travel + "px " + dy * travel + "px";
      prints.forEach((el, i) => {
        const [x, y, angle] = positions[i];
        const open = ease(p, 0.172 + (i % 4) * 0.016, 0.434 + (i % 4) * 0.018);
        const radius = open * (1 + exit * 1.85);
        const scale = i < 3 ? 1 - (1 - shrink) * travel : 0.6 + 0.4 * open;
        // Independent transform properties keep the slight offsets of the stack intact.
        el.style.scale = String(scale * (1 + exit * 0.65));
        el.style.rotate = angle * open + "deg";
        if (i < 3)
          el.style.translate = w * x * radius + "px " + h * y * radius + "px";
        else {
          el.style.translate =
            "calc(-50% + " +
            w * x * radius +
            "px) calc(-50% + " +
            h * y * radius +
            "px)";
          el.style.opacity = String(
            ease(p, 0.205, 0.28) * (1 - ease(p, 0.7, 0.815)),
          );
        }
      });
      const appear = ease(p, 0.34, 0.49);
      title.style.opacity = String(appear * (1 - ease(p, 0.605, 0.765)));
      title.style.scale = String(0.82 + 0.18 * appear + 0.12 * exit);
      const zoom = 1 + (maxZoom - 1) * focus;
      const rise = Math.min(0, endY - ly) * focus;
      land.style.transform =
        "translate(-50%," + rise + "px) scale(" + zoom + ")";
      land.style.opacity = String(1 - 0.87 * travel * (1 - exit));
      const horizon = ly + rise + 0.3 * lh;
      me.style.bottom = h - horizon + lh * zoom * 0.1 + "px";
      also.style.top = horizon + lh * zoom * (portrait ? 0.392 : 0.365) + "px";
      me.style.opacity = String(ease(p, 0.8, 0.93));
      also.style.opacity = String(ease(p, 0.87, 0.99));
    };
  }

  let draw: (() => void) | undefined;
  let frame = 0;
  const resize = () => {
    if (root.classList.contains("moving")) {
      draw = measure();
      draw();
    }
  };
  const configure = () => {
    const bottom = root.getBoundingClientRect().bottom;
    const wasAbove = bottom <= 0;
    const atPhotos =
      root.classList.contains("scattered") ||
      (!root.classList.contains("moving") &&
        get(".gallery").getBoundingClientRect().top <= cover.clientHeight / 2);
    root.classList.toggle("moving", motionAllowed());
    if (motionAllowed()) resize();
    else {
      draw = undefined;
      root.classList.remove("scattered");
      for (const el of [
        album,
        pile,
        ...leaving,
        ...clips,
        ...photos,
        land,
        title,
        me,
        also,
      ]) {
        el.removeAttribute("style");
        el.inert = false;
      }
      album.removeAttribute("data-rest");

      refresh();
    }
    // Keep the text under the reader when the pin becomes a static photo grid.
    if (wasAbove)
      window.scrollBy({
        top: root.getBoundingClientRect().bottom - bottom,
        behavior: "instant",
      });
    else if (atPhotos) {
      get("#gallery").scrollIntoView({ behavior: "instant" });
      draw?.();
    }
  };
  window.addEventListener(
    "scroll",
    () => {
      if (draw && !frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          draw?.();
        });
    },
    { passive: true },
  );
  new ResizeObserver(resize).observe(cover);
  ridge.addEventListener("loadedmetadata", resize);
  land.querySelector("img")!.addEventListener("load", resize);
  onMotionChange(configure);
  configure();
}
