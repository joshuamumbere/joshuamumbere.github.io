# joshuamumbere.me

Personal portfolio for Joshua Mumbere, full-stack software engineer in Kampala, Uganda. The site is plain HTML, CSS, and vanilla JavaScript, served directly from this repository by GitHub Pages with no build step.

## Structure

```
.
├── index.html              Main page
├── 404.html                Not-found page
├── assets/
│   ├── css/styles.css      Design tokens, layout, themes, motion
│   ├── js/main.js          Theme, menu, work tabs, reveals, copy button
│   ├── fonts/              Self-hosted WOFF2 files
│   ├── icons.svg           SVG sprite (Phosphor UI icons, Simple Icons tech marks)
│   └── img/                WebP photography, favicons, social card
├── site.webmanifest        Name, theme colors, and app icons
├── robots.txt
├── sitemap.xml
├── CNAME                   Custom domain: joshuamumbere.me
└── .nojekyll               Serve files as-is on GitHub Pages
```

## Local preview

No dependencies are needed. Serve the folder over HTTP so the external SVG sprite and fonts load correctly:

```sh
python3 -m http.server 4173
```

Then open <http://127.0.0.1:4173/>. Opening `index.html` directly from disk will block `<use href="assets/icons.svg#...">` in most browsers.

## How it works

- **Themes.** `:root` holds the light palette and `[data-theme="dark"]` holds the dark palette. An inline script in `<head>` reads the saved `theme` key from `localStorage` before first paint, falling back to `prefers-color-scheme`. The header toggle writes the choice back.
- **Work tabs.** A WAI-ARIA tablist with roving `tabindex`. Clicking, arrow keys, Home, and End switch panels. Below 940px the tabs become a horizontal scroll strip. All five preview images load with the page so switching panels never shows an empty frame.
- **Navigation.** The header border appears via an IntersectionObserver on a sentinel at the top of the page. The active nav link is tracked with an IntersectionObserver over the section anchors. No scroll listeners are used.
- **Mobile menu.** A native `<dialog>` with links, social profiles, and the email CTA. Escape, the close button, and tapping a link dismiss it, and focus returns to the menu button.
- **Motion.** One short entrance sequence in the hero, staggered scroll reveals for sections, and a crossfade on tab panels. All of it is disabled or shortened under `prefers-reduced-motion: reduce`. Content stays visible when JavaScript is unavailable.
- **Email.** The address is a `mailto:` link in the header, hero, menu, and contact block. The contact block also has a copy button with a polite live region for its status.

## Editing content

- Project copy lives in the five `<article class="work-panel">` blocks in `index.html`. Each tab's `aria-controls` points at its panel id.
- The tech stack bands are the four `.stack-row` blocks in `#stack`. When adding a tool, add or reuse a symbol in `assets/icons.svg` first.
- Design tokens (colors, fonts, spacing, radii) are at the top of `assets/css/styles.css`.
- The footer year is written directly in the HTML; update it when the year changes.

## Deployment

The `main` branch root is the site. Commit changes and push to `main`; GitHub Pages serves `index.html` at <https://joshuamumbere.me>. `CNAME` must stay in the repository root for the custom domain.

## Content sources

Project descriptions reflect the public repositories and package listings as of December 2026:

- [lecc-daemon](https://github.com/joshuamumbere/lecc-daemon)
- [sabbath_school_lessons](https://pub.dev/packages/sabbath_school_lessons), [sda_hymnal](https://pub.dev/packages/sda_hymnal), [repository](https://github.com/joshuamumbere/sabbath_school_lessons)
- [ai_todo_tasks](https://github.com/joshuamumbere/ai_todo_tasks)
- [lexConnect](https://github.com/joshuamumbere/lexConnect)
- [International Mathematics Competition System](https://github.com/joshuamumbere/International-Mathematics-Competition-System)

The Mathematics Competition System is described as a Laravel platform covering the features laid out in its README. The repository itself holds the Laravel scaffold, so the copy avoids claiming a deployed product.

## Credits

- **Photography.** Unsplash photos under the [Unsplash License](https://unsplash.com/license), cropped and duotoned. Hero: Joel Filipe (`photo-1518005020951-eccb494ad742`). Project previews: `photo-1550439062-609e1531270e` (LECC), `photo-1505664194779-8beaceb93744` (Sabbath School), `photo-1517694712202-14dd9538aa97` (Task Manager), `photo-1589829545856-d10d557cf95f` (LexConnect), `photo-1509228468518-180dd4864904` (Maths Competition). Source files are served from `images.unsplash.com/photo-...`.
- **Portrait.** Joshua Mumbere's GitHub avatar (u/102600607), cropped.
- **Fonts.** Bricolage Grotesque, Instrument Sans, and JetBrains Mono, self-hosted under the SIL Open Font License.
- **Icons.** UI icons from [Phosphor Icons](https://phosphoricons.com) (MIT). Technology marks from [Simple Icons](https://simpleicons.org) (CC0); product names and logos belong to their respective owners.
