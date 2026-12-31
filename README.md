# Khushi Vijay, portfolio 2026

Khushi Vijay's interior design portfolio, built as an interactive magazine. Drag a corner, swipe, use the arrow keys, or jump from the contents page.

Open `index.html` through any web server, for example `python3 -m http.server`, then visit `http://localhost:8000`.

## Files

- `pages.js`: every page of the magazine, in reading order. Text, project order and résumé all live here.
- `magazine.css`: the look. Sizes are in `cqw` (1% of the page width), so a page looks the same on any screen.
- `magazine.js`: page turning, the drawing viewer, and the interactive pages.
- `sizes.js`: picture proportions, written by `sizes.py`.
- `assets/img`: drawings, renders and photographs, as WebP.
- `vendor/page-flip.browser.js`: [StPageFlip](https://github.com/Nodlik/StPageFlip) 2.0.7, MIT licence.

## Adding a project

1. Put the images in `assets/img` as `.webp`.
2. In `pages.js`, add the new pages with `add('class', 'html')`. Always add an even number, so spreads stay together.
3. Run `python3 sizes.py` (needs Pillow), so drawings keep their true proportions.
4. Update the page numbers in `SECTIONS` and the contents list, and the `data-go` numbers in `index.html` if the résumé moves.

## Credits

Youth Centre is by Khushi Vijay and Vidya Gadhvi. Internship drawings belong to a client and are not included.
