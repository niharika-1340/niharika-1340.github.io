# Niharika Pant — portfolio

One scrolling page (`index.html`) with a sticky top nav:
**Home · Research · Projects · Experience · Contact · Resume**.

```
index.html        main page
resume.html       resume viewer + download (uses resume.pdf)
404.html          GitHub Pages "not found" page
resume.pdf        your resume (replace any time; links update automatically)
assets/style.css  all styling (colours/fonts are variables at the top)
assets/main.js    nav highlight, mobile menu, typed role line, research carousel, contact form
assets/img/       drop your photos here (see below)
projects/         one page per project (e.g. projects/edf-rocket-subsystems.html)
```

## Adding photos
Every image slot shows a line illustration until a photo with the matching
name exists in `assets/img/`. Just add the file and it appears:

| File | Where it shows |
|---|---|
| `headshot.jpg` | Hero circle (square crop works best) |
| `assistive-arm.jpg` | Research slide 1 |
| `paper.jpg` | Research slide 2 (publication) |
| `vlm-benchmark.jpg` | Research slide 3 |
| `humanoid-face.jpg` | Project: expressive humanoid faces |
| `lunabotics.jpg` | Project: Lunabotics track mobility |
| `camera-module.jpg` | Project: chest camera / skulls |
| `harmonic-drive.jpg` | Project: Aarhus harmonic drives |
| `head-production.jpg` | Project: head production workflow |
| `rocket.jpg` | Project: EDF rocket |

Keep images under ~400 KB each (1200 px wide is plenty).

## Project pages
Every card on the home page opens its own page in `projects/`. Each page has:
Overview, The problem, My role, What I built, Results, What I learned, an
"At a glance" box, a gallery, and Previous/Next links.

- Replace each dashed "To write" box with real paragraphs (`<p>...</p>`).
- Cover image: `assets/img/<name>.jpg` (the file name is in a comment above the cover).
- Gallery: `assets/img/<page-name>-1.jpg`, `-2.jpg`, `-3.jpg`. The gallery stays
  hidden until at least one exists; add a caption inside `<figcaption>`.
- Not every section has to stay: delete any that don't fit the project.

## Editing content
- Rotating role words in the hero: the `roles` list near the top of `assets/main.js`.
- Add a research slide: copy one `<article class="slide">` block in `#research`.
- Add a project: copy one `<article class="proj">` block in `#projects`.
- Paper link: once the paper is public, wrap its title in `<a href="...">`.

## Contact form
GitHub Pages can't receive form submissions, so the form opens the visitor's
email app with the message pre-filled. To receive messages directly instead,
create a free form at formspree.io and set
`<form ... action="https://formspree.io/f/XXXX" method="POST">`, then delete the
"contact form → email draft" block at the bottom of `main.js`.

## Deploy
Commit and push to the `main` branch of `niharika-1340.github.io`; GitHub Pages
republishes in a minute or two. Preview locally with `python3 -m http.server`.
