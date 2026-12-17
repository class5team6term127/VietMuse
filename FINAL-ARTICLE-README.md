# VietMuse — Final Article / Beyond the Colour

This is an isolated, static editorial feature designed to sit alongside the existing VietMuse website. It does not overwrite the existing CMS, Supabase configuration, newsroom, or article routes.

## Files

- `final-article/index.html` — standalone article page and semantic content.
- `final-article/style.css` — responsive digital-magazine layout and visual system.
- `final-article/article.js` — VI/EN switch, reading progress, hair-lightening slider, pigment mixer, scratch-to-reveal canvas, hair-colour mini-game/export, hue personalization, and local preview poll.

## Public route

When deployed to the existing GitHub Pages project site, the page folder maps to:

`https://class5team6term127.github.io/VietMuse/final-article/`

Keep the folder name exactly `final-article`. The page uses `../assets/...` paths to reuse the existing VietMuse favicon and link back to the current site.

## Content and language

- Vietnamese is the default article language.
- The `VI / EN` control switches the article copy without navigating away.
- The English copy follows the English translation supplied for this build.
- The selected display title is **Beyond the Colour**. The hero deck is used as the sapo/standfirst.
- Interview quotes and the cited references are retained from the supplied draft. The article does not independently verify the scientific claims or the patent; verify the full bibliography and technical wording before publication.

## Media still needed

The ZIP supplied for this build did not contain the article's original interview photographs or footage. To avoid presenting fabricated documentary photos as real interview material, the page currently uses designed editorial placeholders/illustrations and labels the required media positions. Replace them with cleared, credited originals before publishing:

- `assets/images/final-article/hero-hair.mp4` — optional 5–8 second muted looping hero video.
- `assets/images/final-article/ngan-portrait.jpg` — chị Ngân's portrait at the salon.
- `assets/images/final-article/ngan-process.mp4` — 15–30 second interview clip; include the “30 phút là lên, 50 phút vẫn chưa lên” moment.
- `assets/images/final-article/palette-reference.jpg` — client's color palette.
- `assets/images/final-article/hair-result.jpg` — real layered hair result.
- `assets/images/final-article/hong-minh-look.jpg` — Hồng Minh lookbook portrait/hair photo.
- `assets/images/final-article/hong-minh-hair.mp4` — 10–20 second hair movement/light clip.
- Optional safety photos: `gloves.jpg`, `mask.jpg`, `ventilation.jpg` in the same folder.

If you add videos to the existing `news-videos` bucket, keep each file at or below 25 MB as specified in the project brief. Unlisted YouTube embeds are an alternative. The current media panels are intentionally placeholders and do not request nonexistent files.

## Interactive elements

- Hair lightening: slider from level 1 to 10 with illustrative color stages. It is an editorial explainer, not a salon formula or chemical instruction.
- Pigment mixer: interactive red/yellow/blue visual mixer.
- Scratch-to-reveal: canvas uses `destination-out` to reveal a two-tone illustrative layer.
- Hair-color mini-game: choose a preset/custom color, apply it to the SVG hair illustration, and export the result as PNG.
- Background hue: floating “Đổi màu bài báo” control.
- Reading progress: sticky gradient bar below the top edge.
- Reader poll: **preview-only local poll**. Votes are stored in the reader's browser via `localStorage`; they are not shared between visitors and do not use the existing Supabase crowd-poll RPC. For a true site-wide crowd poll, connect this page to a published VietMuse `translation_group` and the existing `news_crowd_get` / `news_crowd_vote` API, or provision a dedicated poll record and endpoint.

## Deploy

1. Keep a backup of the current repository.
2. Copy the `final-article/` folder and `FINAL-ARTICLE-README.md` into the repository root.
3. Commit and push to the same GitHub Pages branch as the existing site.
4. Open the public route above and test both language modes, keyboard focus, mobile layout, the sliders, scratch canvas, PNG export, and poll preview.
5. Add the original media and credits before treating the article as publication-ready.

No SQL migration or changes to existing VietMuse files are required for this standalone version.
