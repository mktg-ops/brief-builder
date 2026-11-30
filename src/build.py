#!/usr/bin/env python3
"""Builds ../index.html from the pieces in this folder.

    python3 src/build.py

When the brief template changes: replace template-2027.pdf in the repo root, run
this script, and check that the field names in fields_S.js still match the PDF
(the script prints any that don't).
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

def read(name):
    with open(os.path.join(HERE, name), encoding="utf-8") as f:
        return f.read()

def template_fields(pdf):
    """Each text field's limit, roughly how many characters show, and its blank value."""
    try:
        from pypdf import PdfReader
    except ImportError:
        print("pypdf not installed; using fields.json as is")
        return json.loads(read("fields.json"))
    out = {}
    for page in PdfReader(pdf).pages:
        for a in page.get("/Annots", []) or []:
            o = a.get_object()
            if o.get("/Subtype") != "/Widget":
                continue
            p = o if "/T" in o else o["/Parent"].get_object()
            r = [float(x) for x in o["/Rect"]]
            w, h = r[2] - r[0], r[3] - r[1]
            m = re.search(r"([\d.]+)\s+Tf", str(o.get("/DA") or p.get("/DA") or ""))
            fs = float(m.group(1)) if m and float(m.group(1)) > 0 else 7.0
            multiline = bool(int(p.get("/Ff", 0)) & 4096)
            out[str(p["/T"])] = {"max": int(p.get("/MaxLen", 0)), "w": round(w), "h": round(h),
                                 "fs": fs, "ml": multiline, "v": str(p.get("/V") or "")}
    with open(os.path.join(HERE, "fields.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1)
    return out

def main():
    fields = template_fields(os.path.join(ROOT, "template-2027.pdf"))
    meta = {}
    for name, f in fields.items():
        per_line = max(1, int((f["w"] - 4) / (0.5 * f["fs"])))      # Helvetica averages about half an em per character
        lines = max(1, int((f["h"] - 2) / (f["fs"] * 1.15))) if f["ml"] else 1
        show = per_line * lines
        if f["max"]:
            show = min(show, f["max"])
        meta[name] = {"max": f["max"], "show": show, "v": f["v"]}

    s_js = read("fields_S.js")
    used = set(re.findall(r'(?:\[\[|\],\[)"([^"]+)","', s_js))
    missing = sorted(u for u in used if u not in meta)
    if missing:
        print("WARNING: these fields are in fields_S.js but not in the template PDF:", missing)

    main_js = (read("main.js")
               .replace("/*DATES*/", read("dates.js"))
               .replace("/*FIELDS_S*/", s_js)
               .replace("/*FMETA*/", json.dumps(meta, ensure_ascii=False))
               .replace("/*RULES*/", read("rules.js")))
    css = read("base.css") + "\n" + read("overrides.css")
    html = (read("head.html").replace("/*CSS*/\n/*OVERRIDES*/", css)
            + read("body.html")
            + '<script src="pdf-lib.min.js"></script>\n<script>\n' + main_js + "\n</script>\n</body>\n</html>\n")
    html = html.replace("LOGO_SRC", read("logo.txt").strip())
    for leftover in ("/*DATES*/", "/*FIELDS_S*/", "/*FMETA*/", "/*RULES*/", "/*CSS*/", "LOGO_SRC"):
        if leftover in html:
            sys.exit("Build failed: " + leftover + " was not replaced")
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    print("Wrote index.html,", len(html), "bytes")

if __name__ == "__main__":
    main()
