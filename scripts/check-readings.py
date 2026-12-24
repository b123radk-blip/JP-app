"""Checks written sentences before they go on cards: stdin {"id": "漢字[かんじ]を書[か]く。"} -> stdout {"id": {"ok", "segments", "why"}}.
A reading that only the dictionary backs (明日[あした]) is written with ! after it: 明日[あした]!  (jp_check.py, "dict")."""
import json, re, sys
from jp_check import check

DICT = {"明日", "鶏肉"}
def segments(s):
    out = []
    for m in re.finditer(r"([一-龯々〆ヶ]+)\[([^\]]+)\](!?)|([^一-龯々〆\[]+)|(.)", s):
        if m[1]: out.append({"text": m[1], "reading": m[2], **({"dict": True} if m[3] or m[1] in DICT else {})})
        elif m[4]: out.append({"text": m[4]})
        else: raise ValueError(f"no reading for {m[5]}")
    return out

result = {}
for i, s in json.load(sys.stdin).items():
    try:
        g = segments(s); r = check("".join(x["text"] for x in g), g)
        result[i] = {"ok": bool(r[0]), "segments": g, "why": "" if r[0] else f"written {r[1]}, SudachiPy {r[2]}, Open JTalk {r[3]}"}
    except ValueError as e: result[i] = {"ok": False, "segments": [], "why": str(e)}
json.dump(result, sys.stdout, ensure_ascii=False)
