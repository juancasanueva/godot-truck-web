# Runaway Rind, the web page

One page for [Runaway Rind](https://github.com/juancasanueva/godot-truck), a game about a tired dairy truck in the
Alps. Built with [Astro](https://astro.build), without a UI framework.

## Run

Needs Node 22.23.4 or later and pnpm.

```
pnpm install
pnpm dev
```

`pnpm check` checks the types. `pnpm build` writes the finished page to `dist/`, and `pnpm preview` shows it.

There are no tests: what can go wrong here is how the page looks, and that takes a look in a browser.

## Publish

`dist/` is plain files for any web server. Share links need absolute addresses, so name the domain when you build:

```
SITE_URL=https://example.com pnpm build
```

Without it the page works, but its share picture has no full address. On Vercel there is nothing to set: the build uses the project's production domain.

## Offer a new release

Change `VERSION` in `src/data/game.ts`, then check the file names and sizes next to it against the release.

The App Store updates by itself. `APP_STORE`, in the same file, holds the link, the size and the oldest devices of its listing.

## Where things are

| Path | What is there |
|---|---|
| `src/data/game.ts` | The words and facts, taken from the README of the game |
| `src/data/hauls.json` | The twenty-one roads, exported from the game |
| `src/assets/shots/`, `public/media/` | Pictures and video, captured from the game |
| `src/pages/privacy.astro` | The privacy policy. The App Store links to `/privacy`, so keep the address |
| `src/lib/profile.ts` | How a road becomes a drawing |
| `src/lib/pins.ts`, `src/components/WarningSymbols.astro` | Badges and warning signs, redrawn after the game's own |

The captures and `hauls.json` come from the game itself. When the game changes, make them again. The scripts are in `tools/capture/`; the top of each one says how to run it from a copy of the game.
