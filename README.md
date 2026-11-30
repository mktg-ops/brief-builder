# Brief Builder

Creative brief training guide for H-E-B Marketing: the rules, tools and examples from the two-day LPA creative brief and creative feedback training, with studio timelines.

Site: https://mktg-ops.github.io/brief-builder/

## Where it lives

- The site: https://brief.mktgops.co, hosted on Netlify (site `heb-brief-builder`, in Steven's Netlify team). DNS is a CNAME in Cloudflare pointing `brief` at `heb-brief-builder.netlify.app`.
- This GitHub repo is the master copy. GitHub Pages is off.
- To publish a change: on the Mac, in `~/Desktop/Desktop/Brief Builder/brief-builder`, run `./deploy.sh`. It pulls, rebuilds `index.html` and deploys.
- Feedback lives at `/feedback/`. Notes, votes and screenshots are saved by `netlify/functions/api.mjs` in Netlify Blobs. To reply to notes or change their status, open `/feedback/?admin` and paste the admin key from `.admin-key.txt` in the Mac folder (it's not in this repo).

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

## How it's built

The live page is `index.html`, built from the files in `src/`. Don't edit `index.html` by hand.

- `src/fields_S.js`: the template's fields, prompts, examples, check names and tips. Start here to change wording.
- `src/main.js`: the checks (`grade()`), the reasons shown when a check fails (`WHY`), and how the page works.
- `src/rules.js`: the Reference tab.
- `src/dates.js`: work types, channel minimums, studio lead times and holidays.
- `src/overrides.css`, `src/base.css`: the look. `fonts/` holds the bundled typefaces.
- `template-2027.pdf`: the blank template the download fills, and where the field limits come from.

To rebuild after a change: `pip install pypdf` once, then `python3 src/build.py`, then commit and push. The build warns if a field in `fields_S.js` isn't in the template PDF.

When a new template comes out: replace `template-2027.pdf`, run the build, and fix any field names it warns about.

What the checks can and can't do: they read structure (is each field filled in, does each objective have a number and a timeframe, does the tension turn on a "but"). They can't judge whether the thinking is good. A field with nothing to check automatically shows as "Filled in."

Drafts are saved in the browser on the computer where they were written (localStorage). Nothing is sent anywhere. "Start a new brief" clears it.

## Versions

- `/` is the current Brief Builder (built on the 2027 template).
- `/v2/` is the old role-and-stage guide. Tag `v2-role-guide`.
- `/v1/` is the original training guide. Tag `v1-training-guide`.

To roll back the root to v2: `git checkout v2-role-guide -- index.html`, commit, push. To roll back to the version before this one, use `git log` and check out `index.html` from that commit.
