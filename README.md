# Khushi Vijay, portfolio 2026

Khushi Vijay's interior design portfolio, built as an interactive magazine. Click the right or left side to turn the page, swipe on a phone, or jump from the contents page. Press and hold a drawing to look through a magnifying glass.

Open `index.html` through any web server, for example `python3 -m http.server`, then visit `http://localhost:8000`.

## Files

- `pages.js`: every page of the magazine, in reading order. Text, project order and résumé all live here.
- `magazine.css`: the look. Sizes are in `cqw` (1% of the page width), so a page looks the same on any screen.
- `magazine.js`: page turning, the magnifying glass, and the interactive pages.
- `sizes.js`: picture proportions, written by `sizes.py`.
- `assets/img`: drawings, renders and photographs, as WebP.
- `vendor/page-flip.browser.js`: [StPageFlip](https://github.com/Nodlik/StPageFlip) 2.0.7, MIT licence.

## Adding a project

1. Put the images in `assets/img` as `.webp`.
2. In `pages.js`, add the new pages with `add('class', 'html')`. Always add an even number, so spreads stay together.
3. Run `python3 sizes.py` (needs Pillow), so drawings keep their true proportions.
4. Update the page numbers in `SECTIONS` and the contents list.

## Credits

Youth Centre is by Khushi Vijay and Vidya Gadhvi. The internship pages show private projects, so `internship.js`, `assets/img/in-*.webp` and `phone.js` are kept out of this repository. Without them those pages have no pictures and the résumé shows no phone number.

Fonts: Marcellus and Work Sans, SIL Open Font License 1.1.

Material samples on the restaurant page use CC0 scans from Poly Haven and ambientCG.
