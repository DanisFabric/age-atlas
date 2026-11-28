"""Rebuild the bilingual recognition index from reviewed, cited event facts.

Each approved biography explicitly identifies the person's first recognition.
Year-only reporting carries the full possible birthday interval. A film credit
before the breakthrough is context and never the evidence of recognition.
"""
from calendar import monthrange
from datetime import date
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def event_window(value):
    digits = list(map(int, value.split("-")))
    year = digits[0]
    if len(digits) == 1:
        return date(year, 1, 1), date(year, 12, 31)
    month = digits[1]
    if len(digits) == 2:
        return date(year, month, 1), date(year, month, monthrange(year, month)[1])
    day = date(*digits)
    return day, day


def completed_years(birth, event):
    return event.year - birth.year - ((event.month, event.day) < (birth.month, birth.day))


def zh_date(value):
    return "".join(str(int(v)) + suffix for v, suffix in zip(value.split("-"), "年月日"))


def build(row):
    start, end = event_window(row["when"])
    if "until" in row:
        _, end = event_window(row["until"])
    born = date.fromisoformat(row["dob"])
    low, high = (completed_years(born, value) for value in (start, end))
    assert 0 < low <= high < 100 and high - low <= 2
    result = {"id": "screen-" + row["qid"], "name": row["name"], "en": row["en"],
              "qid": row["qid"], "portraitKey": row["en"], "field": "娱乐",
              "age": low, "year": start.year, "birth": zh_date(row["dob"]),
              "date": zh_date(row["when"]), "sources": row["sources"]}
    if start.year != end.year:
        result["year"] = f"{start.year}–{end.year}"
        result["date"] = result["year"] + "年"
    if high != low:
        result["ageMax"] = high
    if row.get("commonsFile"):
        result["commonsFile"] = row["commonsFile"]
    if "age" in row["copy"]:
        result.pop("ageMax", None)
    result.update(row["copy"])
    return result


if __name__ == "__main__":
    verified = json.loads((ROOT / "scripts" / "screen-recognition-evidence.json").read_text())
    records = [build(row) for row in verified if not row.get("withdrawn")]
    assert len({r["qid"] for r in records}) == len(records)
    assert all(r["before"] and r["breakthroughEvidence"] and r["sources"] for r in records)
    path = ROOT / "dist" / "breakthrough-screen.js"
    path.write_text("window.screenBreakthroughs = [\n" + ",\n".join(
        json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in records) + "\n];\n")
    print(f"{len(records)} distinct, source-linked recognition events")
