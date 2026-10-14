# Cela

<p align="center">
  <a href="https://edwardzcn-decade.github.io/cela"><img src="https://img.shields.io/badge/Cela-f8f8f8?style=for-the-badge"></a>
  <a href="https://www.getzola.org"><img src="https://img.shields.io/badge/Zola-f8f8f8?style=for-the-badge&logo=zola&logoColor=black"></a>
</p>

*Cela* is a simple, lightweight Zola theme, inspired by [Hugo PaperMod](https://github.com/adityatelange/hugo-PaperMod).

The UI follows [Material Design 3](https://m3.material.io/) with light and dark schemes.
If you like it, please give it a 🌟 on GitHub. Thanks!

![screenshot](screenshot.png)

---

## Theme Features

+ [x] Material Design 3 light/dark theme
+ [x] Material 3 dynamic color from the device accent, with automatic light/dark when the accent is unavailable
+ [x] Light/Dark mode toggle
+ [x] Math rendering (KaTeX, opt-in per page)
+ [x] Blog RSS feeds
+ [x] Full-text search
+ [x] Robot tools
+ [x] Home page archive grouping (group by year)
+ [x] Homepage pagination (5 per page) and Archive pagination (10 per page)
+ [ ] Internationalization (i18n)

### Tags, Categories, and Taxonomies

Cela provides Hexo/Hugo-like `tags` and `categories`, compatible with Zola `taxonomies`. In front matter:

```toml
[taxonomies]
tags = ["Rust", "Zola"]
categories = ["Programming"]
```

or in YAML style:

```yaml
taxonomies:
  tags: ["Rust", "Zola"]
  categories: ["Programming"]
```

Zola `taxonomies` as recommended are more powerful for structuring your contents. See [zola taxonomies](https://www.getzola.org/documentation/content/taxonomies/) for more information.

### Math rendering (KaTeX)

Cela ships self-hosted [KaTeX](https://katex.org/). Math assets load only when both gates are open, so most pages stay light.

1. **Site-wide gate** — in your site `config.toml` / `zola.toml`:

```toml
[extra]
enable_mathjax = true
```

2. **Per-page opt-in** — in the post front matter:

```toml
[extra]
mathjax = true
```

or YAML:

```yaml
extra:
  mathjax: true
```

Supported delimiters: `$...$` / `\(...\)` (inline) and `$$...$$` / `\[...\]` (display). The front-matter key remains `mathjax` for compatibility; the runtime renderer is KaTeX.

The renderer is stored in `vendor/katex` so a normal `zola build` does not upload it. After building a site that actually enables math, copy it into the output:

```bash
mkdir -p public/js/vendor
cp -a themes/cela/vendor/katex public/js/vendor/katex
```

Inside this theme repository the source directory is `vendor/katex` (there is no `themes/cela/` prefix).

Reading time counts Han characters (about 400 per minute) plus whitespace-delimited Latin words, because Zola's `word_count` treats an entire Chinese paragraph as one word. Set `extra.cela.html_lang` to a `zh` tag to switch the chrome (navigation still comes from your config) into Chinese. `default_language` stays an elasticlunr language such as `en`; search matches the stored title and body as substrings, so Chinese queries still work.

## Quick Start

If you only need installation of the theme, skip to [Theme Installation](#theme-installation). Here lists the detail procedures from installing Zola to building a site locally according to [Zola Documentation](https://www.getzola.org/documentation/getting-started/installation/).

### Zola Installation

Cela is developed and validated against `Zola 0.23.4`.

For syntax highlighting, use the nested `[markdown.highlighting]` table
instead of the older flat `highlight_code` setting. See the official
configuration docs:
https://www.getzola.org/documentation/getting-started/configuration/

```bash
# macOS
brew install zola
# Alpine Linux
apk add zola
# Arch Linux
pacman -S zola
# Docker
docker pull ghcr.io/getzola/zola:v0.23.4
```

### Create a Zola site

Creates your first Zola site.

If `myblog` already exists but only contains hidden files (like `.git`), Zola will alswo populate the site.

```bash
zola init myblog
# or
# populate the current directory
zola init
```

Any choices you make during the initialization can be changed later in the `config.toml` file.


### Theme Installation

#### By Git submodule

```bash
git submodule add https://github.com/edwardzcn-decade/cela themes/cela
git submodule update --init --force --recursive
git submodule sync
```

Then set the `theme` in your `config.toml` file.

```toml
theme = "cela"
```

#### By Download Releases

1. Download the latest release archive from the Cela releases.
2. Unzip to themes/cela in your Zola project.
3. Set `theme` in config.toml.
4. (Optional) Delete unused example content under content/ if you start fresh.

## 👐 Development

> [!NOTE]
>
> If you find this project helpful and would like to support its development, see our [CONTRIBUTING](CONTRIBUTING.md) and [CODE_OF_CONDUCT](CODE_OF_CONDUCT.md) guidelines.

### Static Runtime Model

Cela stays a pure static Zola theme:

- No backend
- No frontend framework runtime
- No Node.js requirement for theme users

Node.js is used only for **theme development** to generate static CSS (Tailwind CSS v4 via `@tailwindcss/cli`) and to typecheck the browser scripts. Tooling is tested on the current Node.js 26 release.

Browser behavior is authored in `scripts/*.ts`. `npm run build:js` writes classic scripts to `static/js/` (committed) and the blocking first-paint snippet to `templates/partials/generated/early-theme.html`, so theme users still only need Zola. KaTeX itself stays vendored JavaScript; only its loader is authored here.

`npm run build:css` writes a **minified** `static/css/theme.css` (committed). Site configs set `minify_html = true`.

Optional math pages load self-hosted **KaTeX** after idle (not on every page). Robot tools use Web Crypto / `btoa` — no crypto-js bundle.

### CSS Layers

The final CSS stack is split into two layers:

1. `static/css/theme-runtime.css`: a thin runtime theme layer for light/dark semantic color variables
2. `styles/tailwind.css` -> `static/css/theme.css`: the generated Tailwind-controlled main stylesheet (design tokens live in the `@theme inline` block)

The generated CSS file is committed so downstream theme users still only need Zola. Legacy files are no longer part of the runtime load path.

### Local Theme Development

Install the development dependencies:

```bash
npm install
```

Build the generated CSS once (minified, production default):

```bash
npm run build:css
```

Unminified CSS for local debugging:

```bash
npm run build:css:dev
```

Watch CSS changes during theme development:

```bash
npm run watch:css
```

Typecheck, test, and rebuild the browser scripts:

```bash
npm run typecheck
npm test
npm run build:js
```

Validate and build the site:

```bash
npm run build:js
npm run build:css
zola check --skip-external-links
zola build
```

### Smoke Checklist

See [docs/smoke-checklist.md](docs/smoke-checklist.md) for the baseline routes and interactions to verify after template or CSS changes.

The homepage and archive lists paint their first page immediately. Later pages
stay in the DOM for readers without JavaScript, and are hidden before first
paint when JavaScript is available. Entrance fades are not used on those lists.

## Pagination

- Homepage (`/`): with `home_list_style = "default"`, the index template uses Zola's paginator when `content/_index.md` sets `paginate_by`. Set `transparent = true` on the blog section so those posts join the index. Keep non-post pages, such as About, as their own sections so they are not listed as posts. `extra.cela.home_paginate_by` is only the client-side fallback used when the index section does not paginate.
- Archive (`/archive/`): add `content/archive/_index.md` with `template = "archive.html"`. Page size defaults to 10 via `extra.cela.archive_paginate_by`. The archive list is paginated in the browser.
- Point the nav item at `/archive`, for example `{path = "/archive", title = "Archive"}`.

## CSS Class Reference

Mapping between semantic template class names and their Tailwind token equivalents.

| Class | File | Role | Key Tailwind tokens used |
|-------|------|------|--------------------------|
| `.post-single` | `page.html` | Article page container | `max-w-main`, `px-gap` |
| `.search-page` | `search.html` | Search page container | `max-w-main`, `px-gap` |
| `.search-box` | `search.html` | Search input wrapper | — |
| `.post-entry` | `post_card.html` | Post card | `bg-surface`, `border`, `shadow-card` |
| `.post-header` | `page.html`, `search.html` | Page/post header block | — |
| `.post-title` | multiple | Page `<h1>` title | — |
| `.entry-header` | `post_card.html` | Card title area | — |
| `.entry-content` | `post_card.html` | Card summary area | `text-content` |
| `.entry-footer` | `post_card.html` | Card meta area | `text-muted` |
| `.entry-link` | `post_card.html` | Full-card click overlay | — |
| `.breadcrumbs` | `page.html`, `search.html`, `robot.html`, `section_post.html` | `<nav>` breadcrumb trail | `text-muted` |
| `.pagination` | `section_post.html` | Prev/next page nav | — |
| `.pagination .previous` | `section_post.html` | Previous page link | `bg-text`, `text-theme` |
| `.pagination .next` | `section_post.html` | Next page link | `bg-text`, `text-theme` |
| `.footer-credits` | `home_footer.html` | Copyright + powered-by row | `text-muted` |

> Tailwind token names correspond to keys in `styles/tailwind.css` → `@theme inline`.

## TODO

- [x] **Tailwind Path B migration**: Semantic layout/card classes (`.post-single`, `.post-entry`, `.footer`, `.main`, `.nav`, etc.) in `styles/tailwind.css` use `@apply` with design tokens. Remaining one-off MD3 component styles still use CSS variables directly where `@apply` would not improve clarity.
- [ ] **Tailwind Path A (future)**: Replace semantic classes in templates with inline Tailwind utility classes.
- [x] **Tailwind v4 migration**: CSS-first `@theme` config, `@tailwindcss/cli`, no `tailwind.config.js` / PostCSS. Preflight remains disabled; custom `@layer base` is kept.

## LICENSE

MIT
exit
