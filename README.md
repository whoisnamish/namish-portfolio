# $NAMISH.T

Namish Oberoi's portfolio: a CV turned into an F1 pit wall crossed with a trading terminal.

Next.js (App Router) + TypeScript, plain CSS Modules with custom properties for theming, no UI or animation libraries. It's a fully static export, so it runs on Vercel, GitHub Pages, or any static host.

## What's inside

- **Start lights loader.** Five red lights, then lights out. Hit LAUNCH (or Space) and get your reaction time. Jump the start and you get a 5s penalty. Returning visitors can skip with Esc.
- **$NAMISH.T hero.** A fake live stock price, sparkline and ticker tape.
- **Career candlestick chart.** One candle per milestone. Hover, tap or use the arrow keys to see details.
- **Projects** with race-status chips, a **Now** page and a **Pit wall** contact section.
- **Terminal.** Press `/` or `` ` ``. Try `help`, `buy namish`, `pitstop`, `drs`, `trade`, `lights`. On touch devices you get command buttons.
- **Sound.** Off by default. The sounds are made in the browser with WebAudio, so there are no audio files to download.
- **Hidden game.** A 30-second buy-low-sell-high game. Open it with the `trade` command, or click the hero chart three times quickly. Your best score is saved in the browser.
- Light and dark themes (it follows your system setting first), reduced-motion support, keyboard navigation everywhere.

## Run it locally

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

To build the static site and preview it:

```bash
npm run build
```

```bash
npm run preview
```

The build output goes into `out/`.

## Edit content (no component code needed)

Everything lives in `content/`:

| File | What it controls |
| --- | --- |
| `content/site.ts` | Name, hero intro, fake stock numbers, avatar, **email and socials**, optional Formspree id |
| `content/about.ts` | About paragraphs, spec sheet, count-up stats |
| `content/timeline.ts` | Candlestick chart milestones (`kind: 'win' \| 'lesson'`, size, volume, bullets) |
| `content/projects.ts` | Project cards and their status |
| `content/now.ts` | Now page items and the "last updated" date |
| `content/ticker.ts` | Ticker tape items |

Placeholders to fill in:

- `site.ts`: `contact.email` and the `socials` hrefs. Socials with an empty `href` show as "coming soon".
- `timeline.ts`: the dashed candles marked `placeholder: true` (certifications, an honest red "lesson" candle, internships or competitions). When you have real content, remove `placeholder: true` and fill in the text. Set `SHOW_PLACEHOLDERS = false` to hide all of them.
- **Avatar:** put an image in `public/` (e.g. `public/avatar.png`) and set `avatar: '/avatar.png'` in `site.ts`. If it's left `null`, the built-in illustrated SVG is used.
- **Contact form (optional):** make a free form at [formspree.io](https://formspree.io) and paste its id into `contact.formspreeId`. If it's empty, the site only uses mailto links.

House style: chill, honest copy and no em dashes.

## Project structure

```
app/            layout (fonts, theme boot script), page, global styles + tokens
components/     one component per section, each with its own .module.css
  game/         lazy-loaded trading mini-game
content/        all editable data (typed)
lib/            storage (safe localStorage), sound (lazy WebAudio synth), market store, hooks, nav
.github/        GitHub Pages deploy workflow
```

Theme colours are CSS custom properties at the top of `app/globals.css` (`:root` for dark, `[data-theme='light']` for light).

## Deploy

### Vercel (easiest)

1. Push the repo to GitHub.
2. On vercel.com, click **Add New Project** and import the repo. The defaults work as they are.
3. Leave `NEXT_PUBLIC_BASE_PATH` unset.

Vercel builds the static export automatically. You don't need the GitHub workflow for this.

### GitHub Pages

1. Run `npm install` once locally and commit the generated `package-lock.json` (the workflow uses `npm ci`, which needs it). Push to GitHub on the `main` branch.
2. Go to **Settings > Pages > Build and deployment** and set Source to **GitHub Actions**.
3. Push again, or run the "Deploy to GitHub Pages" workflow by hand from the Actions tab.

The workflow (`.github/workflows/deploy.yml`) sets `NEXT_PUBLIC_BASE_PATH` for you, so a project site at `https://<user>.github.io/<repo>/` gets its asset paths right. For a `<user>.github.io` repo or a custom domain, the base path is empty and that works too.

To build for a subpath by hand:

```bash
NEXT_PUBLIC_BASE_PATH=/my-repo npm run build
```

## Notes

- Static export only: no API routes, no server actions. Images are unoptimized (`next.config.ts`).
- The game and the sound synth are code-split and only load when they're used.
- Visitor data (theme, sound, visited flag, best reaction, best game score) stays in `localStorage`, and every access is wrapped in try/catch.
