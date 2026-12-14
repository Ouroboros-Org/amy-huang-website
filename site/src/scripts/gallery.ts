import { motionAllowed, onMotionChange } from "./motion";

export function initGallery() {
  const section = document.querySelector<HTMLElement>(".gallery")!;
  const collage = section.querySelector<HTMLElement>(".collage")!;
  let frame = 0;
  let previous = -1;

  function paint() {
    frame = 0;
    if (!motionAllowed()) return;
    const { top } = section.getBoundingClientRect();
    const height = collage.offsetHeight;
    // The pile starts to open as it enters and stays open as the biography arrives.
    const p = Math.min(1, Math.max(0, (0.42 - top / height) / 0.86));
    if (previous === p) return;
    previous = p;
    const open = p * p * (3 - 2 * p);
    collage.style.setProperty("--open", String(open));
    collage.style.setProperty(
      "--reveal",
      String(Math.max(0, (open - 0.62) / 0.38)),
    );
  }

  function configure() {
    const { top, bottom } = section.getBoundingClientRect();
    section.classList.toggle("spreading", motionAllowed());
    previous = -1;
    // Switching to a normal grid must not move the message form out from under the reader.
    if (bottom <= 0) {
      window.scrollBy({
        top: section.getBoundingClientRect().bottom - bottom,
        behavior: "instant",
      });
    } else if (top < 0 && !motionAllowed()) {
      section.scrollIntoView({ behavior: "instant" });
    }
    paint();
  }

  addEventListener(
    "scroll",
    () => {
      if (motionAllowed() && !frame) frame = requestAnimationFrame(paint);
    },
    { passive: true },
  );
  new ResizeObserver(paint).observe(collage);
  onMotionChange(configure);
  configure();
}
