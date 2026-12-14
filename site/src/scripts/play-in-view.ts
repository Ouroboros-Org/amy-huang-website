import { motionAllowed, onMotionChange } from "./motion";

// Some browsers play VP9 but discard its transparent layer. The top left
// of the ridge clip is empty sky. Keep the WebP if that pixel is opaque.
function hasTransparency(video: HTMLVideoElement) {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return false;
  ctx.drawImage(video, 0, 0, 4, 4, 0, 0, 1, 1);
  return ctx.getImageData(0, 0, 1, 1).data[3] < 128;
}

export function initPlayInView() {
  if (!("IntersectionObserver" in window)) return;
  const visible = new Set<Element>();
  const films = [...document.querySelectorAll<HTMLElement>("[data-media]")];
  if (document.querySelector("stacked-alpha-video"))
    void import("stacked-alpha-video");
  function sync(holder: HTMLElement) {
    const video = holder.querySelector("video");
    if (!video) return;
    const slot = holder.closest<HTMLElement>("[data-slot]")?.dataset.slot;
    const active =
      visible.has(holder) &&
      motionAllowed() &&
      !document.hidden &&
      (slot === undefined || slot === "0") &&
      !holder.closest("[data-rest]") &&
      holder.dataset.state !== "unsupported";
    if (!active) {
      video.pause();
      return;
    }
    if (video.paused)
      video.play().catch((err: DOMException) => {
        if (err.name !== "AbortError") holder.dataset.state = "refused";
      });
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
      sync(entry.target as HTMLElement);
    }
  });
  for (const film of films) {
    const video = film.querySelector("video");
    if (!video) continue;
    // A picture reselects its source after rotation. A loaded video needs an explicit reload.
    const media =
      video.querySelector<HTMLSourceElement>("source[media]")?.media;
    const portrait = media ? matchMedia(media) : undefined;
    portrait?.addEventListener("change", () => {
      film.dataset.state = "poster";
      video.load();
      sync(film);
    });
    video.addEventListener("playing", () => {
      const reveal = () => {
        if (video.paused) return;
        // The phone take is a full-frame MP4. Only the wide WebM needs alpha.
        if (
          film.hasAttribute("data-alpha") &&
          !portrait?.matches &&
          !hasTransparency(video)
        ) {
          film.dataset.state = "unsupported";
          video.pause();
        } else film.dataset.state = "playing";
      };
      if (video.requestVideoFrameCallback)
        video.requestVideoFrameCallback(reveal);
      else requestAnimationFrame(reveal);
    });
    video.addEventListener("error", () => (film.dataset.state = "unsupported"));
    observer.observe(film);
  }
  const refresh = () => films.forEach(sync);
  onMotionChange(refresh);
  document.addEventListener("visibilitychange", refresh);
  document.addEventListener("albumchange", refresh);
}
