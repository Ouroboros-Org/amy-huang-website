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

## Set up WhatsApp

1. In the [Vercel project settings](https://vercel.com/marcpauls-projects/amy-huang-website/settings/environment-variables), add `PUBLIC_WHATSAPP_URL` for **Production**. Select **Preview** too if those deployments should open real chats.
2. Paste Amy’s public `https://wa.me/<number>` link. Use international digits including the country code, without a plus sign or spaces. A WhatsApp Business `https://wa.me/message/<code>` link also works.
3. Save and [redeploy](https://vercel.com/marcpauls-projects/amy-huang-website/deployments). Open the WhatsApp button and confirm the recipient before sharing the site. No code change is needed when the link changes.

Astro puts the destination in the generated HTML. Use a public booking link only. The site replaces pasted query parameters with the current page’s enquiry. The editable note opens a chat when the visitor submits it. They send it in WhatsApp. For Business short links, visitors can copy the note and paste it into the chat.

For local builds set the same variable in an untracked `.env` in this folder. If it’s empty the header leads to a copyable note, previews work and the custom-domain launch check flags the missing link. Malformed links fail the build.

## Deploy

The site deploys on [Vercel](https://vercel.com) from this folder (the project's Root
Directory is `site`). `vercel.json` runs `npm run build:vercel`, which checks the built pages before the launch check.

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

- The home page in `src/pages/index.astro` links to all four offerings. The header puts classes and shows first. Hair and drone filming share a smaller section, Beyond the practice. The footer and next-page links include all four offerings.
- `src/pages/[stop].astro` builds an offering page for each Markdown file with the default layout in `src/content/chapters/`. Its filename is the public route. Keep those names stable. The heading, lead, notes, enquiry prompts, draft message and optional clip live in the frontmatter.
- `src/content/settings.json` holds the opening words and optional email, Instagram and wedding site links. Without a separate `weddingsUrl`, Canadian wedding enquiries go through the hair page to WhatsApp.
- The contact chapter supplies the general message. Each offering has its own `cta.message`. Keep new chapters in draft until reviewed. Run `npm run check:launch` after a local build to see what’s left.

## Gallery and motion

The opening in `Hero.astro` pairs Amy’s mission with three flippable images. The brush lettering in `Name.astro` has a text equivalent in the heading. Newsreader sets the main headings and mission. Kalam carries Amy’s greeting, asides, captions and the editable note. Figtree sets the navigation and body text.

The full name links home. The yin-yang sun appears once, above “More within, more without” at the lake. Keep the four disciplines in two pairs so each row centres independently on a phone.

The teaching page mentions retreats in development. Add details and a separate route when Amy has a programme to share.

`cover.ts` moves the foreground away as daylight gives way to fire on the same ridge. The two scenes take up the same amount of space with or without motion. The arrow goes to `#lake`.

After classes and shows, `gallery.ts` spreads eight prints around Amy’s words as the reader scrolls. The gallery stays open on the way into About. With JavaScript disabled or motion off, the two lake scenes appear in sequence and the prints form a grid. The motion control remembers the visitor’s choice across pages.

`play-in-view.ts` plays visible clips and pauses covered prints, hidden scenes and background tabs. Posters stay visible until a video frame is available. If a browser decodes the wide ridge without transparency, its transparent poster stays in place. The separate `AlphaVideo.astro` component supports stacked clips prepared with `scripts/encode-alpha.sh`.

## Media

Keep camera originals outside the repository. Web versions live in `public/media/journal/`. Pair each silent H.264 loop with a WebP poster in the same framing. Use the original playback speed. The daylight ridge has two sources, selected by aspect ratio in `BackgroundMedia.astro` and `cover.css`.

| Placement      | Current material                               | When replacing it                                                                                                                                        |
| -------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opening prints | `embers`, `partners`, `reflection`             | Keep space for the face in the upright crop.                                                                                                             |
| Daylight       | `sky`, `lake` and `daylight`                   | Keep the top left of the wide VP9 WebM transparent. The portrait MP4 fills the width on phones.                                                          |
| Dusk           | `fire-lake` and `fire-pan`                     | The 20.1 second loop plays at 50 fps. Match the central crop to the panorama and the mask in `cover.css`. Check the reflection and both seams in motion. |
| Classes        | `courtyard` and `willows`                      | Both show Amy training. Add footage of her leading a class when available.                                                                               |
| Shows          | `flames`, `after-dark` and `stage`             | The last clip shows coloured stage lighting. A clear example of the LED act would help visitors choose.                                                  |
| Hair and drone | Woven braid illustration and a lake photograph | Use Amy’s own styling examples and an aerial clip.                                                                                                       |

The share image uses the daylight sky and ridge. The older city intro and full-screen cuts are unused. Their tools and third-party credits remain available.
