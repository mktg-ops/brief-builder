# Brief Builder

Creative brief training guide for H-E-B Marketing: the rules, tools and examples from the two-day LPA creative brief and creative feedback training, with studio timelines.

Site: https://mktg-ops.github.io/brief-builder/

## How it works

- `index.html` is the whole site: one self-contained file (HTML, CSS and the tools).
- `v1/index.html` is the previous chapter-based training guide, kept live at /v1/.
- GitHub is the master copy. Edits are made here and go live on push.
- Do not push to this repository from Figma Make. Make's push overwrites the repository.

## What's inside

- **My turn:** pick your role and the stage. One card: your job, what to bring, up to 3 steps, done when, and the mistake to avoid.
- **Write the brief:** the MSM fills out the brief one field at a time, with an example and checks for each. The timing field works out the dates.
- **Reference:** the rules, Brief Coach links and terms, out of the main path.

## Reverting

The previous version is tagged `v1-training-guide`. To put it back as the home page:

```
git checkout v1-training-guide -- index.html
git commit -m "Revert to the v1 training guide"
git push
```

It is also still live at /v1/.

## Versions

- `/` is v4, built on the 2027 Communications Creative Brief template. Write (fields in template order, coach beside them, downloads the filled template PDF), Check (drop in a filled brief PDF or paste text; grade and top 3 fixes), Reference.
  - `template-2027.pdf` is the blank template the download fills. Replace it when a new template comes out; field names must match the `S` array in `index.html`.
  - `pdf-lib.min.js` (pdf-lib 1.17.1, MIT) reads and fills the PDF in the browser. Nothing is uploaded.
- `/v2/` is the role-and-stage guide. Tag `v2-role-guide`.
- `/v1/` is the original training guide. Tag `v1-training-guide`.

To put v2 back at the root: `git checkout v2-role-guide -- index.html`, commit, push.
