# Helix Network — source code

The complete source for **Helix Network v3**: a single-page Google Apps Script app that runs a curated browser
game library, an in-page browser and Void AI from one HTML file and one server file.

> This is the source repository, not the live app. Helix is deployed to Google Apps Script, so it runs from
> these two files rather than being served by GitHub Pages.

**Docs site:** https://njjjjjhij.github.io/helix-network/

---

## The two files

| File | Side | What it is |
| --- | --- | --- |
| `index.html` | client | The entire interface in one document — library grid, player, relay browser, Void AI, style and icons. Roughly 2.2 MB, mostly the inlined tunnel module. |
| `code.gs` | server | The Apps Script backend — catalog, generated game bundles, search/page proxy, Void AI requests, web-app entry point. Roughly 139 KB. |

There is no build step, no dependency tree and no bundler. Editing either file and redeploying is the whole
workflow.

## Repository layout

```
index.html        client — the single page served by doGet
code.gs           server — Apps Script project source
docs/             the GitHub Pages site (project documentation)
```

## Run it yourself

1. Create a project at [script.google.com](https://script.google.com/home).
2. Replace the contents of `Code.gs` with `code.gs`.
3. Add an HTML file named `index` and paste `index.html` into it.
4. **Deploy → New deployment → Web app**, execute as yourself, access to anyone. Open the URL.

Void AI reads an OpenRouter key from script properties (`OPENROUTER_API_KEY`); everything else runs without
configuration. Covers and game bundles are fetched from public mirrors (jsDelivr, raw.githubusercontent.com,
archive.org), so the deployment needs outbound network access to those hosts.

## How a game is loaded

Catalog rows are `[id, name, author, tags, featured, path]` with an optional seventh column for a cover URL.
Most paths are files on the gn-math mirror. Bundles that Helix builds itself use the `hx:` prefix — the server
generates a small Ruffle page per Flash title and returns it from `getGameHtml`, so nothing is written to
anyone else's repository.

## Notes

- Games and cover art belong to their authors. Helix is an independent project and is not affiliated with the
  publishers of the titles in its catalog.
- The catalog is a living list; counts quoted in the docs site (882 titles at v3.0) move as entries are added.
- No analytics, no accounts, no tracking. Preferences are stored in the visitor's browser only.
