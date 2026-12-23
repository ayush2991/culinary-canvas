# Culinary Canvas

A static, zero-build recipe gallery built with vanilla HTML, CSS, and JavaScript. Works over both `file://` and HTTP hosting.

## Features

- **Curated Collections**: Browse recipes grouped into collapsible sections.
- **Search & Dietary Filters**: Combine live search with `dairy-free`, `gluten-free`, and `caffeine-free` filters.
- **Responsive Recipe Modal**: Two-pane layout on desktop and bottom sheet on mobile, with ingredient scaling, share links, and URL hash deep-linking (`#<slug>`).
- **Keyboard Shortcuts & Themes**: Navigate with `/` (search), `↑`/`↓`, `Enter`, `T` (toggle theme), `?` (help), and `Esc`, with flash-free light/dark mode.

## Quick Start

Open `index.html` directly in your browser, or serve it locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

For architecture, validation/test commands, and instructions on adding recipes or images, see [AGENTS.md](AGENTS.md).
