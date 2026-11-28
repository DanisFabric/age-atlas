#!/usr/bin/env python3
"""Cache the public source documents for build-nobel.py. Usage: fetch-nobel.py CACHE_DIR."""
import json
from pathlib import Path
import sys
from time import sleep
from urllib.parse import urlencode
from urllib.request import Request, urlopen

cache = Path(sys.argv[1])
cache.mkdir(parents=True, exist_ok=True)


def fetch(name, endpoint, params):
    destination = cache / (name + ".json")
    if destination.exists():
        return json.loads(destination.read_text())
    url = endpoint + "?" + urlencode(params)
    request = Request(url, headers={"User-Agent": "AgeAtlas/1.0 (educational biographical index; static site build)"})
    for attempt in range(4):
        try:
            with urlopen(request, timeout=50) as response:
                data = json.load(response)
            if "error" in data:
                raise ValueError(data["error"])
            destination.write_text(json.dumps(data, ensure_ascii=False))
            return data
        except OSError:
            if attempt == 3:
                raise
            sleep(max(15, 2 ** (attempt + 3)))


people = fetch("laureates", "https://api.nobelprize.org/2.1/laureates", {"limit": 2000})
assert people["meta"]["count"] == len(people["laureates"]), "Paginate before using an incomplete snapshot"
qids = sorted({p["wikidata"]["id"] for p in people["laureates"] if "knownName" in p})
pages = {
    "physics": "诺贝尔物理学奖得主列表",
    "chemistry": "诺贝尔化学奖得主列表",
    "medicine": "诺贝尔生理学或医学奖得主列表",
    "literature": "诺贝尔文学奖得主列表",
    "peace": "諾貝爾和平獎得主列表",
    "economics": "诺贝尔经济学奖得主列表",
}
for category, title in pages.items():
    fetch("awards-" + category, "https://zh.wikipedia.org/w/api.php", {
        "action": "parse", "page": title, "prop": "text|revid", "format": "json",
        "variant": "zh-cn", "redirects": "1"
    })
    sleep(1.5)
for start in range(0, len(qids), 50):
    fetch("people-" + str(start), "https://www.wikidata.org/w/api.php", {
        "action": "wbgetentities", "ids": "|".join(qids[start:start+50]),
        "props": "labels|sitelinks", "sitefilter": "zhwiki", "languages": "zh-cn|zh-hans|zh",
        "format": "json"
    })
    sleep(1.5)

print(f'{len(people["laureates"])} laureates and {len(qids)} label records cached in {cache}')
