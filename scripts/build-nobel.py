#!/usr/bin/env python3
"""Build the local Nobel index from fetch-nobel.py's cache. Requires beautifulsoup4.

Run: python3 scripts/build-nobel.py /path/to/cache
A motivation is used only from a matching award year, category and person (or an
identical official English citation). Source revision and translation licence are
retained with each reused Chinese translation.
"""
import collections
from datetime import date
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote

from bs4 import BeautifulSoup

cache = Path(sys.argv[1])
output = Path(__file__).resolve().parent.parent / "dist" / "nobel-records.js"
categories = {
    "Physics": ("physics", "科学", "诺贝尔物理学奖"),
    "Chemistry": ("chemistry", "科学", "诺贝尔化学奖"),
    "Physiology or Medicine": ("medicine", "科学", "诺贝尔生理学或医学奖"),
    "Literature": ("literature", "文学", "诺贝尔文学奖"),
    "Peace": ("peace", "社会", "诺贝尔和平奖"),
    "Economic Sciences": ("economics", "经济", "瑞典央行纪念诺贝尔经济学奖"),
}
# These people already have individual, sourced milestones in records.js.
curated = {"1", "6", "339", "670", "783", "918"}
# Short editorial descriptions for the opening age. Each describes the award, not
# the date the underlying discovery or work happened.
opening = {
    "13": ("古列尔莫·马可尼", "凭无线电报研究首次获诺贝尔奖",
           "他与卡尔·费迪南德·布劳恩分享物理学奖。获奖工作让电报信号可以通过无线电波传递。"),
    "33": ("阿瑟·康普顿", "凭康普顿效应首次获诺贝尔奖",
           "他研究 X 射线与电子碰撞后的波长变化，这种现象后来被称为康普顿效应。1927 年，他因这项发现获得诺贝尔物理学奖。"),
    "193": ("弗雷德里克·约里奥-居里", "因合成新的放射性元素获诺贝尔奖",
            "他与伊雷娜·约里奥-居里共同获得化学奖。他们的实验表明，人们可以在实验室中用原本稳定的元素制成新的放射性核素。"),
    "68": ("杨振宁", "因研究宇称守恒问题首次获诺贝尔奖",
           "杨振宁和李政道提出，在基本粒子的弱相互作用中，镜像对称性可能失效。实验检验了他们的设想，两人在 1957 年共同获得物理学奖。"),
    "524": ("马丁·路德·金", "因推动美国民权运动获诺贝尔和平奖",
            "美国民权运动中，他以非暴力方式争取非裔美国人的公民权利。这项工作让他在 1964 年获得诺贝尔和平奖。"),
}
# Short translations of the official citation when a Chinese table is missing a
# reliable match, or describes several researchers using ambiguous pronouns.
own_translations = {
    "479": "揭示并试图改善国际关系中缺乏共同规则的问题，他将其视为战争的主要原因。",
    "4": "发现了天然放射性现象。",
    "465": "在各国议会联盟的实际组织和管理工作中作出贡献。",
    "1008": "改进了从观测数据中分析因果关系的方法。",
    "650": "以能捕捉露珠之细微、映照宇宙之辽阔的作品获得肯定。",
    "640": "她以诗歌和戏剧书写犹太民族的命运。",
    "649": "以跨越地域和时代的叙事艺术书写自由。",
    "1060": "用创造性破坏理论解释经济为何能够持续增长。",
    "717": "提出衡量衍生金融工具价值的新方法。",
    "718": "提出衡量衍生金融工具价值的新方法。",
    "715": "研究当各方掌握的信息不同时，激励机制如何发挥作用。",
    "716": "研究当各方掌握的信息不同时，激励机制如何发挥作用。",
    "686": "为资源如何实现最优分配建立理论。",
    "687": "为资源如何实现最优分配建立理论。",
    "709": "把经济理论与定量方法用于经济史研究，解释经济和制度的变迁。",
    "710": "把经济理论与定量方法用于经济史研究，解释经济和制度的变迁。",
}
han = re.compile(r"[\u3400-\u9fff]")
stats = collections.Counter()


def formatted(day):
    return f"{day.year}年{day.month}月{day.day}日"


def read(file):
    return json.loads(file.read_text())


def comparable(value):
    return re.sub(r"[^a-z\d]", "", value.lower())


def chinese_key(value):
    return re.sub(r"[^\u3400-\u9fff\w]", "", value).lower()


def table_rows(table):
    """Expand real rowspans so joint recipients inherit exactly their shared citation."""
    spans = {}
    for row in table.select("tr"):
        columns = {i: element for i, (_, element) in spans.items()}
        spans = {i: (n - 1, elt) for i, (n, elt) in spans.items() if n > 1}
        i = 0
        for cell in row.find_all(["th", "td"], recursive=False):
            while i in columns:
                i += 1
            for j in range(i, i + int(cell.get("colspan", 1))):
                columns[j] = cell
                remaining = int(cell.get("rowspan", 1)) - 1
                if remaining:
                    spans[j] = (remaining, cell)
            i += int(cell.get("colspan", 1))
        if columns:
            yield [columns.get(i) for i in range(max(columns) + 1)]


def chinese_translation(cell):
    # Remove inline language aids and citations before extracting the Chinese clause.
    for extra in cell.select("sup, .noprint, .reference, style, ruby rt"):
        extra.decompose()
    text = cell.get_text("", strip=True)
    quoted = re.search(r"^[「“](.*?)[”」]", text)
    if quoted:
        text = quoted.group(1)
    else:
        text = re.split(r'"?\[?(?:for |in recognition |who |as |For |In recognition |whose )', text, 1)[0]
        text = re.split(r'[“"](?:[A-Za-z]|\[)', text, 1)[0]
    text = text.strip(' 　“”「」"。.:：,，；;')
    if not han.search(text) or len(text) < 3 or len(text) > 400:
        return ""
    if re.search(r"\b[a-zA-Z]+(?:\s+[a-zA-Z]+){5}", text) or "{{" in text:
        return ""
    return text


def indexed_translations():
    by_award = collections.defaultdict(list)
    for category, (file, _, _) in categories.items():
        source_file = cache / ("awards-" + file + ".json")
        if not source_file.exists():
            continue
        doc = read(source_file)["parse"]
        soup = BeautifulSoup(doc["text"]["*"], "html.parser")
        for table in soup.select("table.wikitable"):
            rows = table_rows(table)
            columns = next(rows)
            headings = [c.get_text("", strip=True) if c else "" for c in columns]
            reasons = [i for i, h in enumerate(headings) if re.search(r"理由|贡献|原因|获奖事由|获奖成就|獲獎原因|获奖说明|授奖词|授奖辞|颁奖词|評語|评语", h)]
            if not reasons:
                continue
            for cells in rows:
                if not cells[0] or len(cells) <= reasons[0] or not cells[reasons[0]]:
                    continue
                year_match = re.search(r"\b(19\d\d|20\d\d)", cells[0].get_text(strip=True))
                if not year_match:
                    continue
                reason_cell = cells[reasons[0]]
                raw = reason_cell.get_text(" ", strip=True)
                translation = chinese_translation(reason_cell)
                if not translation:
                    continue
                all_names = set()
                for i, c in enumerate(cells):
                    if i == reasons[0] or c is None:
                        continue
                    for link in c.select("a[href*='/wiki/']"):
                        text = link.get_text("", strip=True)
                        if not text or "File:" in link.get("href", ""):
                            continue
                        all_names.update(chinese_key(s) for s in (text, link.get("title", ""), unquote(link["href"].split("/wiki/", 1)[-1]).replace("_", " ")))
                if not all_names:
                    continue
                by_award[(category, year_match.group(1))].append({
                    "names": all_names - {""}, "zh": translation, "raw": comparable(raw),
                    "url": "https://zh.wikipedia.org/w/index.php?oldid=" + str(doc["revid"])
                })
    return by_award


def find_translation(prize, aliases, index, official_reasons):
    rows = index[(prize["category"]["en"], prize["awardYear"])]
    official = comparable(prize["motivation"]["en"])
    names = {chinese_key(label) for label in aliases if label}
    for row in rows:
        if names & row["names"]:
            return row
    for row in rows:
        if official in row["raw"] and len(official) > 15:
            return row
    # Many awards have a single official motivation for everyone in that year.
    # Both sources must agree that there was only one reason before using it.
    key = (prize["category"]["en"], prize["awardYear"])
    if rows and len(official_reasons[key]) == 1 and len({row["zh"] for row in rows}) == 1:
        return rows[0]
    return None


def build():
    source = read(cache / "laureates.json")
    entities = {}
    for file in cache.glob("people-*.json"):
        entities.update(read(file)["entities"])
    translations = indexed_translations()
    official_reasons = collections.defaultdict(set)
    for person in source["laureates"]:
        for award in person["nobelPrizes"]:
            official_reasons[(award["category"]["en"], award["awardYear"])].add(award["motivation"]["en"])
    records = []
    for person in source["laureates"]:
        if "knownName" not in person:
            stats["organisations"] += 1
            continue
        if person["id"] in curated:
            stats["curated"] += 1
            continue
        try:
            born = date.fromisoformat(person["birth"]["date"])
        except (KeyError, ValueError):
            stats["partialBirthDate"] += 1
            continue
        # dateAwarded is the official decision date, including a delayed award.
        first = min(person["nobelPrizes"], key=lambda award: award["dateAwarded"])
        awarded = date.fromisoformat(first["dateAwarded"])
        death = person.get("death", {}).get("date")
        if death and death < first["dateAwarded"]:
            stats["posthumous"] += 1
            continue
        if first.get("prizeStatus") != "received":
            stats["notReceived"] += 1
            continue
        cat = first["category"]["en"]
        _, field, prize_name = categories[cat]
        age = awarded.year - born.year - ((awarded.month, awarded.day) < (born.month, born.day))
        qid = person["wikidata"]["id"]
        entity = entities.get(qid, {})
        labels = [entity.get("labels", {}).get(k, {}).get("value", "") for k in ("zh-cn", "zh-hans", "zh")]
        labels.append(entity.get("sitelinks", {}).get("zhwiki", {}).get("title", ""))
        en = person["knownName"]["en"].strip()
        name = next((lab for lab in labels if lab and han.search(lab)), en)
        if person["id"] == "832":
            # The source points to a disambiguation item. Confirmed by the 2008
            # literary biography and https://www.wikidata.org/wiki/Q42037.
            qid = "Q42037"
            name = "让-马里·古斯塔夫·勒克莱齐奥"
        original = BeautifulSoup(first["motivation"]["en"], "html.parser").get_text()
        official_page = next(link["href"] for link in first["links"] if "laureate facts" in link.get("class", []))
        sources = [{"label": "诺贝尔奖官网 · 获奖者档案", "url": official_page}]
        translation = find_translation(first, labels, translations, official_reasons)
        title = "首次获" + prize_name
        story = f'{name}获得{first["awardYear"]}年度{prize_name}。'
        summary = ""
        if person["id"] in own_translations:
            summary = own_translations[person["id"]]
            story += summary
            stats["editorialTranslations"] += 1
        elif translation:
            summary = translation["zh"]
            story += "相关工作的中文记载为「" + translation["zh"] + "」。"
            sources.append({"label": "中文维基百科贡献者 · 获奖工作（CC BY-SA 4.0）", "url": translation["url"]})
            stats["translated"] += 1
        else:
            story += "官方获奖理由见英文原文。"
        if person["id"] in opening:
            name, title, story = opening[person["id"]]
            sources = sources[:1]
            summary = story
        if name != en:
            stats["chineseNames"] += 1
        records.append({
            "id": "nobel-" + person["id"], "wikidata": qid, "name": name, "en": en,
            "field": field, "officialCategory": prize_name, "age": age, "year": awarded.year,
            "title": title, "story": story, "birth": formatted(born), "date": formatted(awarded),
            "sourceLabel": "Nobel Prize Outreach", "summary": summary, "motivation": original, "sources": sources
        })
    records.sort(key=lambda record: (record["age"], record["year"], record["id"]))
    assert len({p["wikidata"] for p in records}) == len(records)
    assert len({p["id"] for p in records}) == len(records)
    assert 900 <= len(records) <= source["meta"]["count"]
    assert all(5 < p["age"] < 125 and p["sources"] and p["motivation"] for p in records)
    header = "// Generated by scripts/build-nobel.py from Nobel Prize Outreach and Wikidata.\n"
    output.write_text(header + "window.nobelRecords = [\n" + ",\n".join("  " + json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in records) + "\n];\n")
    print("Records:", len(records), "Input:", source["meta"]["count"], "Counts:", dict(stats))
    print("Awards:", dict(collections.Counter(p["officialCategory"] for p in records)))


if __name__ == "__main__":
    build()
