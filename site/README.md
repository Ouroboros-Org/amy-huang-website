# Site

Amy Huang’s site is a static [Astro](https://docs.astro.build) build. The home page connects her photos and clips to four pages for teaching, performing, hair and drone filming.

## Work on it

Use the Node version in `.node-version` (24.22.2), then from this folder:

| Command                   | Does                                                                                 |
| :------------------------ | :----------------------------------------------------------------------------------- |
| `npm ci`                  | Install the locked dependencies.                                                     |
| `npm run dev`             | Start the dev server at http://localhost:4321.                                       |
| `npm run verify`          | Type-check, check formatting, run the tests and build, as CI does.                   |
| `npm run format`          | Apply Prettier formatting.                                                           |
| `npm run build`           | Build the static site into `dist/`.                                                  |
| `npm test`                | Run the script tests (`scripts/*.test.mjs`).                                         |
| `npm run check:launch`    | After a build: list every placeholder left on public pages; fails until none remain. |
| `npm run media:test`      | Regenerate the synthetic test media in `public/media/test/`.                         |
| `npm run media:loop`      | Encode a full-screen video.                                                          |
| `npm run media:cut-intro` | Rebuild the archived city intro.                                                     |

## Deploy

The site deploys on [Vercel](https://vercel.com) from this folder (the project's Root
Directory is `site`). `vercel.json` sets the build to `npm run build:vercel`:

- **Preview deploys** (every branch and pull request) build normally, placeholders and all,
  so Amy can review work in progress.
- **Production deploys before launch**, while the production address is still a
  `*.vercel.app` one, also build with placeholders. Every page carries `noindex`, and the
  launch check lists what is left without failing.
- **Production deploys on the real domain** run the launch check after the build and fail
  while any placeholder remains (#13), so a draft can't be published. Attaching the
  domain in Vercel is what turns this on.

`vercel.json` also caches the hashed `/_astro/` files for a year and `/media/` for a day,
and sets baseline security headers. Node is pinned to 24.x in `package.json`, matching
`.node-version` and CI.

Vercel reports the production domain at build time (`VERCEL_PROJECT_PRODUCTION_URL`, set on
previews too), and `astro.config.mjs` makes it the site's address. The canonical URL and
the social card's address in link previews are built from it. A build outside Vercel
leaves those two out. Vercel serves the built `404.html` for unknown paths.

## Pages and content

- The home page in `src/pages/index.astro` links to all four offerings. The header, footer and next-page links follow the chapter order.
- `src/pages/[stop].astro` builds an offering page for each Markdown file with the default layout in `src/content/chapters/`. Its filename is the public route. Keep those names stable. The heading, lead, notes, enquiry prompts, draft message and optional clip live in the frontmatter.
- `src/content/settings.json` holds Amy’s location, the contact channels and optional `weddingsUrl`. Missing details stay marked for the launch check. The Canadian wedding link leads to the hair page until it has a destination.
- A draft stays in the browser. WhatsApp and email links use its current text when configured. Instagram opens the profile. Copy is available even when no destination is configured.
- Confirm the words, location, booking details, contact channels and media with Amy before clearing chapter drafts. Run `npm run check:launch` against a local build to see remaining launch work.

## Gallery and motion

The cover in `Hero.astro` contains three flippable prints. `gallery.ts` moves the same prints into the gallery, brings in six stills, then reveals the ridge and its reflection. The native scroll position drives the sequence. Without JavaScript, or with motion paused or reduced, the gallery is a normal grid. The motion control remembers the visitor’s choice across pages.

`play-in-view.ts` plays only visible media, leaving covered clips, hidden tabs and paused motion still. Posters stay visible until a video frame is available. If a browser decodes the ridge without transparency, the transparent still stays in place. The separate `AlphaVideo.astro` component supports stacked clips prepared with `scripts/encode-alpha.sh`.

## Media

Web versions live in `public/media/journal/`. Keep original footage outside the repository. Each loop has a WebP still with the same framing. Use a silent H.264 MP4 for ordinary clips. The ridge uses transparent VP9 WebM and a smaller phone cut. Its upper left corner must be transparent for the playback check.

| Placement      | Current material                                        | When more material arrives                                                                             |
| -------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Opening prints | `bend`, `mount`, `fan`                                  | Keep close vertical crops with room around the face.                                                   |
| Landscape      | `sky`, `lake`, `lake-small`                             | Keep both sizes and the matching transparent posters in sync.                                          |
| Classes        | `room`, `water`                                         | The courtyard shows Amy taking class. Use an actual teaching clip on the offering page when available. |
| Shows          | `bonfire`                                               | Add a separate LED example when available.                                                             |
| Hair and drone | Braid illustration and a sketched flight over the ridge | Use Amy’s own styling examples and an actual aerial clip.                                              |

The share image uses the same sky and ridge. The older city intro and full-screen cuts are unused. Their tools and third-party credits remain available.
