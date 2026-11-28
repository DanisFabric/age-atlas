"""Build film milestones from indexed Academy records, ceremony dates and Wikidata.

Usage: python3 scripts/build-culture.py [--cache /path/to/reusable/cache]
The input indexes are pinned. The local JSON response cache pins the Wikidata
lookups for repeat builds; remove that cache to request newer biographies.
"""
import argparse
import csv
from collections import Counter, defaultdict
from datetime import date, datetime
import hashlib
from html import unescape
import io
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from urllib.parse import unquote, urlencode

ROOT = Path(__file__).resolve().parents[1]
AWARDS = "https://raw.githubusercontent.com/DLu/oscar_data/c5e9716b7e020e70205d6b95f5a5678526c1b45f/oscars.csv"
DATES = "https://raw.githubusercontent.com/dcetin/academy-awards/5642f21677e32b1b6409de7f3303ccdc848a5140/ceremonies.csv"
# DLu's index preserves early colour and black-and-white subdivisions.
CATEGORIES = {
    "ACTOR IN A LEADING ROLE": ("娱乐", "最佳男主角奖"),
    "ACTRESS IN A LEADING ROLE": ("娱乐", "最佳女主角奖"),
    "ACTOR IN A SUPPORTING ROLE": ("娱乐", "最佳男配角奖"),
    "ACTRESS IN A SUPPORTING ROLE": ("娱乐", "最佳女配角奖"),
    "DIRECTING": ("娱乐", "最佳导演奖"),
    "COSTUME DESIGN": ("潮流", "最佳服装设计奖"),
    "CINEMATOGRAPHY": ("艺术", "最佳摄影奖"),
    "WRITING (Original Screenplay)": ("娱乐", "最佳原创剧本奖"),
}
ENGLISH_AWARDS = {
    "ACTOR IN A LEADING ROLE": "Best Actor",
    "ACTRESS IN A LEADING ROLE": "Best Actress",
    "ACTOR IN A SUPPORTING ROLE": "Best Supporting Actor",
    "ACTRESS IN A SUPPORTING ROLE": "Best Supporting Actress",
    "DIRECTING": "Best Director",
    "COSTUME DESIGN": "Best Costume Design",
    "CINEMATOGRAPHY": "Best Cinematography",
    "WRITING (Original Screenplay)": "Best Original Screenplay",
}
USER_AGENT = "AgeAtlas/1.0 (educational biographical index; offline dataset build)"


def fetch(cache, url, filename=None):
    path = cache / (filename or hashlib.sha256(url.encode()).hexdigest())
    if not path.exists():
        result = subprocess.run(
            ["curl", "--compressed", "-fsSL", "--max-time", "90", "--retry", "3",
             "--retry-delay", "2", "--user-agent", USER_AGENT, url],
            check=True, capture_output=True)
        parsed = result.stdout.decode("utf-8-sig")
        if not filename:
            json.loads(parsed)  # Never cache a transient HTML error page.
        path.write_text(parsed)
    return path.read_text()


def table(cache, url, **options):
    return list(csv.DictReader(io.StringIO(fetch(cache, url, url.rsplit("/", 1)[1])), **options))


def category_group(category):
    return re.sub(r" \((Black-and-White|Color|Comedy Picture|Dramatic Picture)\)$", "", category)


def find_first_wins(rows):
    first = {}
    for row in sorted(rows, key=lambda row: int(row["Ceremony"])):
        category = row["CanonicalCategory"]
        base = category_group(category)
        if row["Winner"] != "True" or base not in CATEGORIES or not row["Film"]:
            continue
        names = row["Nominees"].split("|")
        ids = row["NomineeIds"].split("|")
        if len(names) != len(ids):
            continue
        for person_id, name in zip(ids, names):
            if re.fullmatch(r"nm\d+", person_id):
                first.setdefault(person_id, (row, base, name))
    return first


def query_entities(cache, ids, person):
    rows = defaultdict(list)
    for start in range(0, len(ids), 45):
        batch = ids[start:start + 45]
        values = " ".join('"' + item + '"' for item in batch)
        if person:
            clauses = """
                ?item wdt:P31 wd:Q5; p:P569 ?statement .
                ?statement a wikibase:BestRank; psv:P569 ?value .
                ?value wikibase:timeValue ?birth; wikibase:timePrecision 11 .
                OPTIONAL { ?item wdt:P570 ?death } OPTIONAL { ?item wdt:P18 ?pic }
            """
        else:
            clauses = ""
        query = ('SELECT ?id ?item ?itemLabel ?birth ?death ?pic WHERE { '
                 f'VALUES ?id {{ {values} }} ?item wdt:P345 ?id . {clauses} '
                 'SERVICE wikibase:label { bd:serviceParam wikibase:language "zh-cn,zh-hans,zh,en". } }')
        url = "https://query.wikidata.org/sparql?" + urlencode({"format": "json", "query": query})
        bindings = json.loads(fetch(cache, url))["results"]["bindings"]
        for binding in bindings:
            row = {key: meta["value"] for key, meta in binding.items()}
            rows[row["id"]].append(row)
        print(f"{'People' if person else 'Films'} {min(start + len(batch), len(ids))}/{len(ids)}", flush=True)
    return rows


def format_date(value):
    return f"{value.year}年{value.month}月{value.day}日"


def english_list(items):
    if len(items) <= 2:
        return " and ".join(items)
    return ", ".join(items[:-1]) + ", and " + items[-1]


def english_record(row, category, name, when, age, earlier, dates):
    award = ENGLISH_AWARDS[category]
    films = english_list([unescape(film) for film in row["Film"].split("|")])
    number = int(row["Ceremony"])
    suffix = "th" if 11 <= number % 100 <= 13 else {1: "st", 2: "nd", 3: "rd"}.get(number % 10, "th")
    ceremony = f"{number}{suffix} Academy Awards"
    date_text = f"{when:%B} {when.day}, {when.year}"
    role = unescape(row["Detail"] or "")
    if category.startswith(("ACTOR ", "ACTRESS ")) and role and "|" not in role:
        story = f"At the {ceremony} on {date_text}, {name}, {age}, won for playing {role} in {films}."
    else:
        story = f"At the {ceremony} on {date_text}, {name}, {age}, won the {award} award for {films}."
    distinction = re.search(r"\((Black-and-White|Color|Comedy Picture|Dramatic Picture)\)$", row["Category"])
    if distinction:
        section = {"Black-and-White": "black-and-white films", "Color": "color films",
                   "Comedy Picture": "comedy films", "Dramatic Picture": "dramatic films"}[distinction[1]]
        story += f" The category that year had a separate award for {section}."
    others = [person for person in row["Nominees"].split("|") if person != name]
    if others:
        story += f" The award was shared with {english_list(others)}."
    if earlier:
        story += f" The first nomination in this category came in {dates[earlier[0]].year}."
    return {
        "title": f"First {award} Oscar for {films}",
        "story": story,
        "sourceLabels": [f"Academy of Motion Picture Arts and Sciences · {ceremony}",
                         "Wikidata · Birth date and biographical sources"],
    }


def build(cache):
    prize_rows = table(cache, AWARDS, delimiter="\t", quoting=csv.QUOTE_NONE)
    dates = {int(r["Ceremony"]): datetime.strptime(r["Date"], "%B %d, %Y").date()
             for r in table(cache, DATES)}
    winners = find_first_wins(prize_rows)
    nominations = defaultdict(set)
    for row in prize_rows:
        period = int(row["Ceremony"])
        group = category_group(row["CanonicalCategory"])
        if group not in CATEGORIES:
            continue
        for person_id in (row["NomineeIds"] or "").split("|"):
            nominations[(person_id, group)].add(period)
    people = query_entities(cache, sorted(winners), True)
    films = sorted({fid for row, _, _ in winners.values() for fid in row["FilmId"].split("|")
                    if re.fullmatch(r"tt\d+", fid)})
    titles = query_entities(cache, films, False)
    records = []
    english = {}
    for imdb, (row, category, name_en) in winners.items():
        bios = people[imdb]
        if not bios or len({(p["item"], p["birth"]) for p in bios}) != 1:
            continue
        bio = bios[0]
        born = date.fromisoformat(bio["birth"][:10])
        ceremony = int(row["Ceremony"])
        when = dates[ceremony]
        if bio.get("death") and date.fromisoformat(bio["death"][:10]) < when:
            continue
        age = when.year - born.year - ((when.month, when.day) < (born.month, born.day))
        field, award = CATEGORIES[category]
        en_films = row["Film"].split("|")
        ids = row["FilmId"].split("|")
        works = []
        for film, film_id in zip(en_films, ids):
            localized = {r["itemLabel"] for r in titles[film_id] if not re.fullmatch(r"Q\d+", r["itemLabel"])}
            label = next(iter(localized)) if len(localized) == 1 else film
            works.append("《" + label + "》")
        films_text = "、".join(works)
        name = bio["itemLabel"]
        if re.fullmatch(r"Q\d+", name):
            name = name_en
        qid = bio["item"].rsplit("/", 1)[1]
        official = f"https://www.oscars.org/oscars/ceremonies/{1928 + ceremony}"
        title = f"凭{films_text}首获奥斯卡{award}"
        story = f"在第 {ceremony} 届奥斯卡颁奖典礼上，{name}凭{films_text}获得{award}。"
        if len(row["Nominees"].split("|")) > 1:
            story = story[:-1] + "，与同片的其他获奖者共享这项荣誉。"
        if category.startswith(("ACTOR ", "ACTRESS ")) and row["Detail"] and "|" not in row["Detail"]:
            story += f"在片中饰演的角色是 {unescape(row['Detail'])}。"
        earlier = sorted(n for n in nominations[imdb, category] if n < ceremony)
        if earlier:
            previous_year = dates[earlier[0]].year
            story += f"{previous_year} 年首次入围这一奖项，到这次获奖时，已经是第 {len(earlier) + 1} 届入围。"
        record = {
            "id": "cinema-" + qid, "qid": qid, "name": name, "en": name_en, "field": field,
            "age": age, "year": when.year, "title": title, "story": story,
            "birth": format_date(born), "date": format_date(when),
            "sources": [{"label": f"美国电影艺术与科学学院 · 第 {ceremony} 届获奖记录", "url": official},
                        {"label": "维基数据 · 出生日期与生平来源", "url": "https://www.wikidata.org/wiki/" + qid + "#P569"}],
        }
        if bio.get("pic"):
            record["commonsFile"] = unquote(bio["pic"].split("Special:FilePath/", 1)[-1]).replace("_", " ")
        records.append(record)
        english[record["id"]] = english_record(row, category, name_en, when, age, earlier, dates)
    assert len({r["id"] for r in records}) == len(records)
    assert all(0 < r["age"] < 110 for r in records)
    records.sort(key=lambda r: (r["age"], r["year"], r["id"]))
    target = ROOT / "dist" / "culture-records.js"
    # Prefer simplified glyphs when labels are available only in Traditional Chinese.
    # Never run transliteration over stable IDs, original spellings or file names.
    converter = shutil.which("uconv")
    if not converter and Path("/opt/homebrew/opt/icu4c/bin/uconv").exists():
        converter = "/opt/homebrew/opt/icu4c/bin/uconv"
    if converter:
        strings = [r[k] for r in records for k in ("name", "title", "story")]
        simplified = subprocess.run([converter, "-x", "Traditional-Simplified"],
                                    input="\n".join(strings), text=True, capture_output=True, check=True)
        translated = iter(simplified.stdout.splitlines())
        for r in records:
            for key in ("name", "title", "story"):
                r[key] = next(translated)
    target.write_text("window.cultureRecords = [\n" + ",\n".join(
        json.dumps(record, ensure_ascii=False, separators=(",", ":")) for record in records) + "\n];\n")
    english_target = ROOT / "dist" / "en-cinema.js"
    english_target.write_text("window.englishCinema = {\n" + ",\n".join(
        json.dumps(r["id"]) + ":" + json.dumps(english[r["id"]], ensure_ascii=False, separators=(",", ":"))
        for r in records) + "\n};\n")
    print(f"{len(records)} unique people; {dict(Counter(r['field'] for r in records))}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, default=Path(tempfile.gettempdir()) / "age-atlas-culture-cache")
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    build(args.cache)
