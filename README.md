# Garv Agarwal · Portfolio

Personal portfolio of Garv Agarwal, Data & AI Engineer and Forward Deployed Engineer.

**Live site:** https://garv999.github.io/Portfolio/

![Portfolio homepage in dark mode](docs/preview-dark.webp)

## Features

- **Minimalist design**: serif headline, a short first-person intro, portrait, a skills strip, and section labels in a left column
- **Dark and light themes** with a toggle in the top-right corner. It remembers the visitor's choice and otherwise follows their device setting, with no flash on load.
- **A page for every project**: summary, facts, screenshot, Problem / Approach / Result and key numbers
- **Featured projects as image cards**, the rest as a compact list
- **Experience timeline** and a one-click **Copy email** button
- **Gentle fade-in** as sections scroll into view
- **Data-themed effects**, all hand-written with no extra libraries: a soft aurora glow behind the intro,
  3D tilt with glare on the photo and project cards, real-data
  mini charts on the featured cards, and a rotating 3D network sphere
- **⌘K / Ctrl+K command menu** to jump to any section or project, copy the email, download the resume or switch theme (on phones it opens from the **Menu** button)
- **Fully responsive**, keyboard accessible, and respects reduced-motion settings (animations become still frames)
- **Fast**: Lighthouse 100 on desktop and 95+ on mobile; self-hosted fonts, about 60 KB of JavaScript (gzipped),
  WebP images with smaller copies for the cards, and project pages loaded only when opened
- **Search-engine ready**: profile details (schema.org), sitemap, page descriptions
- **Link previews** for LinkedIn, WhatsApp, Slack and X (photo, name and title on a 1200×630 card)

| Dark | Light |
|---|---|
| ![Dark theme](docs/preview-dark.webp) | ![Light theme](docs/preview-light.webp) |

## Tech stack

React 18 · TypeScript · Vite · plain CSS (theme via CSS variables) · GitHub Actions · GitHub Pages

## Project structure

```text
src/
├── data.ts                  # all site content: profile, skills, projects, experience, about
├── App.tsx                  # theme toggle + page switch (home or project)
├── hooks.ts                 # useTheme (dark/light) and useRoute (hash routing)
├── index.css                # all styles, both colour themes
├── components/
│   ├── Home.tsx             # intro, skills, work, experience, education, contact
│   ├── ProjectPage.tsx      # one page per project
│   ├── ThemeToggle.tsx      # corner sun/moon button
│   └── Rich.tsx             # **bold** highlights in project text
├── effects/
│   ├── NetworkSphere.tsx    # rotating 3D point-cloud sphere (plain canvas)
│   ├── CommandMenu.tsx      # ⌘K menu
│   ├── widgets.tsx          # mini charts on the featured cards
│   └── motion.ts            # shared helpers: reduced motion, 3D tilt, canvas loop
└── assets/                  # portrait, project screenshots (WebP) and the header font
public/
├── Garv_Agarwal_Resume.pdf  # resume served by the Resume buttons
├── og-image.jpg             # link-preview image
├── sitemap.xml              # page list for search engines
└── favicon.svg
```

## Editing content

Everything shown on the site lives in [`src/data.ts`](src/data.ts). To add a project, add an entry to the
`projects` list (its `slug` is the GitHub repository name) and drop a screenshot in `src/assets/`.
Set `featured: true` to show it as an image card. The portrait is `src/assets/garv.webp`.
To update the resume, replace `public/Garv_Agarwal_Resume.pdf`.

## Run locally

```bash
npm install
npm run dev        # development server
npm run build      # production build into dist/
npm run preview    # serve the production build
npm run lint       # ESLint
npm run typecheck  # TypeScript
```

## Deployment

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the site and
publishes it to GitHub Pages. Project pages use hash URLs (for example `#/work/ai-flashcard-generator`) so they work
on GitHub Pages without server configuration.

## Contact

agarwalgarv494@gmail.com · [LinkedIn](https://www.linkedin.com/in/garv-agarwal-0273161b9/) · [GitHub](https://github.com/garv999)
