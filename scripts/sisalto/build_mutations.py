"""Muuntaa moduulien tiiviin merkintäkielen Sanityn mutaatioiksi.

Merkintä (rivi kerrallaan):
  ## Otsikko           -> h2
  ### Otsikko          -> h3
  - teksti             -> bullet-lista
  > teksti             -> blockquote
  [video] Otsikko
  [image] Paikanvaraajan kuvaus
  [download] Otsikko | kuvaus
  [callout tip|good|info|task|example] Otsikko   ... [/callout]
  [table header? footer? num=1,2] Otsikko        rivit "a | b | c" ... [/table]
  [cta] Otsikko | Napin teksti | huomautus        ... [/cta]
  muu rivi             -> kappale. **lihavointi** tuettu.
"""
import json
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")

_k = 0


def key(prefix="k"):
    global _k
    _k += 1
    return f"{prefix}{_k}"


def spans(text):
    out = []
    for i, part in enumerate(re.split(r"(\*\*.+?\*\*)", text)):
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            out.append({"_type": "span", "_key": key("s"), "text": part[2:-2], "marks": ["strong"]})
        else:
            out.append({"_type": "span", "_key": key("s"), "text": part, "marks": []})
    return out


def block(text, style="normal", list_item=None):
    b = {"_type": "block", "_key": key("b"), "style": style, "markDefs": [], "children": spans(text)}
    if list_item:
        b["listItem"] = list_item
        b["level"] = 1
    return b


def parse(lines):
    out = []
    i = 0
    while i < len(lines):
        line = lines[i].rstrip()
        i += 1
        if not line.strip():
            continue
        if line.startswith("### "):
            out.append(block(line[4:], "h3"))
        elif line.startswith("## "):
            out.append(block(line[3:], "h2"))
        elif line.startswith("- "):
            out.append(block(line[2:], list_item="bullet"))
        elif line.startswith("> "):
            out.append(block(line[2:], "blockquote"))
        elif line.startswith("[video] "):
            out.append({"_type": "videoBlock", "_key": key("v"), "title": line[8:]})
        elif line.startswith("[image] "):
            out.append({"_type": "imageBlock", "_key": key("i"), "placeholderNote": line[8:]})
        elif line.startswith("[download] "):
            title, desc = [p.strip() for p in line[11:].split("|")]
            out.append({"_type": "downloadBlock", "_key": key("d"), "title": title, "description": desc})
        elif line.startswith("[callout "):
            m = re.match(r"\[callout (\w+)\]\s*(.*)", line)
            body = []
            while lines[i].strip() != "[/callout]":
                body.append(lines[i])
                i += 1
            i += 1
            c = {"_type": "calloutBlock", "_key": key("c"), "style": m.group(1), "body": parse(body)}
            if m.group(2):
                c["title"] = m.group(2)
            out.append(c)
        elif line.startswith("[table"):
            m = re.match(r"\[table([^\]]*)\]\s*(.*)", line)
            flags = m.group(1)
            rows = []
            while lines[i].strip() != "[/table]":
                rows.append({"_key": key("r"), "cells": [c.strip() for c in lines[i].split("|")]})
                i += 1
            i += 1
            t = {"_type": "tableBlock", "_key": key("t"), "hasHeader": "header" in flags,
                 "hasFooter": "footer" in flags, "rows": rows}
            nm = re.search(r"num=([\d,]+)", flags)
            if nm:
                t["numericColumns"] = [int(x) for x in nm.group(1).split(",")]
            if m.group(2):
                t["title"] = m.group(2)
            out.append(t)
        elif line.startswith("[cta] "):
            parts = [p.strip() for p in line[6:].split("|")]
            body = []
            while lines[i].strip() != "[/cta]":
                body.append(lines[i])
                i += 1
            i += 1
            c = {"_type": "ctaBlock", "_key": key("cta"), "title": parts[0], "buttonLabel": parts[1], "body": parse(body)}
            if len(parts) > 2 and parts[2]:
                c["note"] = parts[2]
            out.append(c)
        else:
            out.append(block(line))
    return out


def quiz(text):
    """Q: kysymys / *vastaus (oikea) / vastaus"""
    qs = []
    q = None
    for line in text.strip().splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith("Q: "):
            n = len(qs) + 1
            q = {"_key": f"q{n}", "question": line[3:], "options": []}
            qs.append(q)
        else:
            correct = line.startswith("*")
            opt = {"_key": f"{q['_key']}{'abcde'[len(q['options'])]}", "text": line.lstrip("*").strip()}
            if correct:
                opt["correct"] = True
            q["options"].append(opt)
    return qs


def sections(path):
    """Tiedosto jaetaan osioihin rivillä '=== nimi'."""
    out, cur = {}, None
    for line in open(path, encoding="utf-8").read().splitlines():
        if line.startswith("=== "):
            cur = line[4:].strip()
            out[cur] = []
        elif cur:
            out[cur].append(line)
    return out


def main(src, dst):
    s = sections(src)
    muts = []
    for mod in ("module-4", "module-5"):
        meta = dict(l.split(": ", 1) for l in s[f"{mod} meta"] if l.strip())
        setv = {
            "summary": meta["summary"],
            "intro": meta["intro"],
            "content": parse(s[f"{mod} content"]),
            "quiz": {
                "intro": meta["quizIntro"],
                "outro": meta["quizOutro"],
                "questions": quiz("\n".join(s[f"{mod} quiz"])),
            },
        }
        if f"{mod} outro" in s:
            setv["outroContent"] = parse(s[f"{mod} outro"])
        muts.append({"patch": {"id": mod, "set": setv}})
    json.dump({"mutations": muts}, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for m in muts:
        st = m["patch"]["set"]
        print(m["patch"]["id"], "blocks:", len(st["content"]), "quiz:", len(st["quiz"]["questions"]),
              "outro:", len(st.get("outroContent", [])))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
