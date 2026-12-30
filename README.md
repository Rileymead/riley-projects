# Riley Mead — Workbench

A quiet home base for the things I'm working on: a 3D ring carousel that loops all the way round with a muted, console-style UI.

## Run it

Open `index.html` in a browser. It needs no build step and no dependencies.

## Add a project

Edit `projects.js`. Each entry takes a title, status, year, summary, and tags, plus optional `logo`, `image`, `tone`, `link`, and `source` fields. Put logo and image files in `assets/`.

## Contact details

Edit `contact.js`. Any field left empty is hidden on the contact page.

## Controls

- ← / → (or A / D): browse
- Scroll, drag, or swipe: browse
- Enter, or click the focused card: open
- C: contact page (Esc to come back)
- V, or the Tilted / Level switch: change the ring's shape (add `?ring=level` to the URL to start in level mode)
