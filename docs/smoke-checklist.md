# Cela Smoke Checklist

Use this checklist after CSS or template changes to confirm the static theme
still matches the current baseline.

## Baseline Pages

- Home: `/` (5 posts per page; `/page/2/` when there are more)
- Archive: `/archive/` (10 posts per page)
- Single post: `/blog/example/`
- Taxonomy list: `/tags/`
- Taxonomy single: `/tags/rust/`
- Search: `/search/`
- Robot: `/robot/`

## Interaction Checks

- Search overlay opens from the header and closes on outside click or `Escape`.
- Search page loads the search index and renders result cards for a query. Matching words in those cards are highlighted.
- The table of contents marks the heading currently in view, and its disclosure animates open and closed when motion is allowed.
- Theme toggle switches between light and dark and persists that choice. With no saved choice, the scheme follows the device light/dark setting. A real device accent recolours the Material 3 palette. Checkboxes and text selection use that primary. Forced colors stay with the system palette.
- The first image in an article loads eagerly. Later images stay lazy, and a page that uses `img.ffgan.com` preconnects to that host.
- Home page collapsible lists open and close without layout breakage.
- Homepage and archive lists show the first page immediately, with no entrance fade before the list settles.
- Code block copy buttons still appear and copy content.
- Navigation links still resolve correctly on home, post, taxonomy, search, and robot pages.
- On a narrow viewport, the header shows the menu button immediately. About, Archive, Tags, and Categories do not paint as their own row before collapsing into that button. Without JavaScript, those links stay visible.
- With `prefers-reduced-motion`, home animations are suppressed while the layout remains intact. Same-origin navigations do not run a view transition.
- Same-origin navigations keep the header in place and cross-fade the page when motion is allowed.
- Article pages show a thin reading progress bar that grows with scroll. It is absent when reduced motion is requested.
- Breadcrumb trails are an ordered list. The current page is a link with `aria-current="page"`, and separators are not readable text.
- In-page heading links clear the sticky header. Back to top still reaches the start of the page.
- When the header navigation overflows, the clipped edge fades instead of cutting the last link off hard.

## Build Checks

- `npm run typecheck`
- `npm test`
- `npm run build:js` (committed `static/js/*.js` must match)
- `npm run build:css` (minified production CSS)
- `zola check --skip-external-links`
- `zola build`
