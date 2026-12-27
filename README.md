# Nanher Hew — Portfolio

Static portfolio for Nanher Hew, with an editorial graphite-and-paper visual system, a three-second entry sequence, parallax details, project filters, and an 18+ gallery gate.

## Main files

- `index.html`: entry, navigation, cover, profile spread, work index, commissions, contact, and information.
- `archive.css`: page layouts, responsive styling, grids, typography, dividers, and motion.
- `script.js`: entry sequence, monitor, parallax, artwork discovery, category filters, and full-screen project presentation.
- `legal.html`: privacy notice and site terms in English.
- `arts/retro-desk-collage.png`: transparent retro-device collage for the cover.
- `arts/branding-divider.gif`: animated divider supplied for the portfolio.
- `arts/sfx/entry-click.mp3` and `arts/sfx/entry-authorize.mp3`: ElevenLabs-generated entry effects.
- `arts/ambient.mp3`: existing optional ambient track. It plays only when a visitor turns sound on.
- `favicon.png`: the red kanji mark.

## Add work

Add one image per project under a category folder:

- `arts/drawing/`
- `arts/ui-ux/`
- `arts/graphics/`
- `arts/mockups/`

The gallery discovers JPG, JPEG, PNG, WebP, GIF, and AVIF files automatically. The filename becomes the project title unless it has a built-in title mapping. Each card opens a full-screen project presentation with previous and next navigation. If a thumbnail is available, place it under the category's `thumbs/` folder with the same filename.

Use `arts/adult/` or `arts/nsfw/` for restricted work, or begin a filename with `adult-` or `nsfw-`. Adult pieces appear only after the 18+ confirmation. The site is static, so direct image URLs are not access controlled.

The profile spread uses the existing character image at `arts/hero.PNG` and fills its small artwork strip from the first three public works.

## Privacy

The site has no accounts, forms, payment processing, analytics, or advertising pixels. Its privacy notice describes GitHub Pages, Google Fonts, session storage, and the commission process.
