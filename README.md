<div align="center">

<img src="docs/readme/banner.jpg" alt="Namish Oberoi portfolio: the projects section on desktop with the home screen on a phone" width="100%">

<h1>Namish Oberoi · Portfolio</h1>

<p>A personal site built like a product. Projects are trading cards, there is a terminal behind the <kbd>/</kbd> key, and the whole thing reads in English or 日本語.</p>

<p>
  <a href="https://namish-portfolio-lake.vercel.app"><b>Visit the live site →</b></a>
</p>

<p>
  <img alt="Next.js 15" src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Motion" src="https://img.shields.io/badge/Motion-animations-ff0088?style=flat-square">
  <img alt="Static export" src="https://img.shields.io/badge/output-static%20export-0f766e?style=flat-square">
  <img alt="Deployed on Vercel" src="https://img.shields.io/badge/deployed%20on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white">
</p>

</div>

---

## Contents

- [At a glance](#at-a-glance)
- [Screens](#screens)
- [Features](#features)
- [Terminal commands](#terminal-commands)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Editing the content](#editing-the-content)
- [Writing a post](#writing-a-post)
- [Japanese](#japanese)
- [Project structure](#project-structure)
- [Deploying](#deploying)

## At a glance

| | |
| --- | --- |
| **Who** | Namish Oberoi, Global BBA in Finance at NUCB, Nagoya |
| **What** | A portfolio of research, builds and writing, plus experience and an About page |
| **How** | Next.js 15 app router, exported to plain static files, hosted on Vercel |
| **Languages** | English and Japanese, switched live with a soft crossfade |
| **Themes** | Light and dark, with optional sound effects |

## Screens

<table>
  <tr>
    <td width="50%"><img src="docs/readme/hero.jpg" alt="Home hero in dark mode"><br><sub><b>Home.</b> Full-bleed hero with floating skill cursors.</sub></td>
    <td width="50%"><img src="docs/readme/projects.jpg" alt="Projects shown as a fan of trading cards"><br><sub><b>Projects.</b> Each project is a card with its own rarity and art.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/readme/preview.jpg" alt="A project card opened full screen with the guide cursor"><br><sub><b>Card preview.</b> Flip through with the arrows or <kbd>←</kbd> <kbd>→</kbd>.</sub></td>
    <td><img src="docs/readme/terminal.jpg" alt="The terminal open in light mode showing the help list"><br><sub><b>Terminal.</b> Press <kbd>/</kbd> anywhere to get around by typing.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/readme/experience.jpg" alt="Experience page in light mode"><br><sub><b>Experience.</b> A timeline, newest first.</sub></td>
    <td><img src="docs/readme/about.jpg" alt="About page in light mode"><br><sub><b>About.</b> The story, plus a live “Right now” board.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/readme/japanese.jpg" alt="About page in Japanese"><br><sub><b>日本語.</b> Every page, the dock and the terminal translate.</sub></td>
    <td><img src="docs/readme/loader.jpg" alt="Start-lights loader"><br><sub><b>Start lights.</b> A short intro you can skip with <kbd>Esc</kbd>.</sub></td>
  </tr>
</table>

### On a phone

<img src="docs/readme/mobile.jpg" alt="Home, Projects, Experience and About on a phone" width="100%">

## Features

**Projects as trading cards.** Six projects fanned out like a hand of cards. Hover tilts them, click opens a full-screen preview, and every project also has its own page at `/projects/<id>/`.

**A terminal for getting around.** Press <kbd>/</kbd> (or the terminal button) to jump to any page, change the theme, turn sound on, switch language or play the trading game.

**English and 日本語.** The language switch blurs the old page out and the new one in using the View Transitions API, with a plain fade for browsers without it. A first-time visitor whose browser is set to Japanese gets Japanese straight away.

**A guide cursor.** A small hand that points at the next useful thing: the projects if you stay on the hero, the arrows the first time you open a card, the contact link when you reach the bottom. Each hint shows once per visit.

**Writing.** Posts are Markdown files in `content/writing`. Drop a file in, push, and it has its own page.

**Small details.** Start-lights loader with your best reaction time saved, a 30 second trading game, a floating dock, light and dark themes, sound effects that are off by default, and reduced-motion support throughout.

**Fast and simple to host.** The site is exported to static HTML, so there is no server to run.

## Terminal commands

| Command | What it does |
| --- | --- |
| `help` | Lists every command |
| `projects` | Opens the projects |
| `experience` | Where I have been so far |
| `about` | Who I am |
| `writing` | My posts |
| `contact` | Ways to get in touch |
| `trade` | A 30 second trading game |
| `lights` | Replays the start lights |
| `theme` | Light or dark |
| `sound` | Sound effects on or off |
| `language` | English or 日本語 (`language ja`, `language en`, `/language`) |
| `clear` | Clears the screen |
| `exit` | Closes the terminal |

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org) (app router, `output: 'export'`), [React 19](https://react.dev) |
| Language | TypeScript |
| Styling | CSS Modules with design tokens, Tailwind CSS v4, `clsx`, `tailwind-merge` |
| Motion | [Motion](https://motion.dev), GSAP, Lenis smooth scrolling, View Transitions API |
| Icons | [Lucide](https://lucide.dev) |
| Type | SF Pro for text, SF Mono for data, Hiragino Sans and Noto Sans JP for Japanese |
| Hosting | [Vercel](https://vercel.com) |

## Getting started

You need Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Builds the static site into `out/` |
| `npm run preview` | Serves `out/` locally, the same files Vercel serves |
| `npm run typecheck` | Type checks the whole project |

## Editing the content

Everything you see on the site comes from plain TypeScript files in `content/`. Change a file, save, and the site updates.

| File | What it holds |
| --- | --- |
| `content/site.ts` | Name, role, tagline, email, social links, CV link |
| `content/projects.ts` | The project cards and their detail pages |
| `content/experience.ts` | The experience timeline |
| `content/about.ts` | The About page story and facts |
| `content/now.ts` | The “Right now” board on the About page |
| `content/ticker.ts` | The ticker tape under the hero |
| `content/ja.ts` | Japanese translations |
| `content/writing/` | Blog posts in Markdown |

## Writing a post

1. Copy `content/writing/_template.md`.
2. Rename the copy. The file name becomes the address, so `emi-costs.md` lives at `/writing/emi-costs/`.
3. Fill in the title, date and one-line summary at the top, write the post, and delete the `draft: true` line when it is ready.

Files that start with an underscore never show on the site.

## Japanese

The site is written in English. `content/ja.ts` maps each English sentence to its Japanese version, and components wrap their text in `t('...')`. Anything without a Japanese line simply stays in English, so adding a new sentence never breaks the page.

```ts
// content/ja.ts
export const ja: Record<string, string> = {
  'See my work': '作品を見る',
  // ...
};
```

The visitor's choice is saved in their browser. They can switch with the button in the footer or by typing `language` in the terminal.

## Project structure

```text
app/                 Pages: home, projects, experience, about, writing
components/
  cards/             Trading cards and the full-screen preview
  experience/        Timeline and the home page strip
  projects/          Project index and detail pages
  about/             About page and the “Right now” board
  writing/           Post list and post layout
  game/              The 30 second trading game
  Terminal.tsx       The / terminal
  GuideCursor.tsx    The pointing guide
  Dock.tsx           The floating navigation dock
  Loader.tsx         The start lights
content/             Everything you can edit (see above)
lib/                 Language, storage, sound, navigation and helpers
public/              Images and icons
docs/readme/         Screenshots used in this README
```

## Deploying

Vercel builds the site on every push to `main` and serves the static files in `out/`. To host it anywhere else, run `npm run build` and upload the `out/` folder to any static host.

---

<div align="center">
<sub>Built in Nagoya, fuelled by ramen. © 2026 Namish Oberoi.</sub>
</div>
