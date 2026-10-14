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
- Search page loads the search index and renders result cards for a query.
- Theme toggle switches between light and dark and persists that choice. With no saved choice, the scheme follows the device light/dark setting. A real device accent recolours the Material 3 palette.
- Home page collapsible lists open and close without layout breakage.
- Homepage and archive lists show the first page immediately, with no entrance fade before the list settles.
- Code block copy buttons still appear and copy content.
- Navigation links still resolve correctly on home, post, taxonomy, search, and robot pages.
- On a narrow viewport, the header shows the menu button immediately. About, Archive, Tags, and Categories do not paint as their own row before collapsing into that button. Without JavaScript, those links stay visible.
- With `prefers-reduced-motion`, home animations are suppressed while the layout remains intact.

## Build Checks

- `npm run typecheck`
- `npm test`
- `npm run build:js` (committed `static/js/*.js` must match)
- `npm run build:css` (minified production CSS)
- `zola check --skip-external-links`
- `zola build`
