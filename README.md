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

- `/` is v3: Start (dates and who to involve, plus a field coach), Check (paste a brief, get a grade and the top 3 fixes), Reference.
- `/v2/` is the role-and-stage guide. Tag `v2-role-guide`.
- `/v1/` is the original training guide. Tag `v1-training-guide`.

To put v2 back at the root: `git checkout v2-role-guide -- index.html`, commit, push.
