"""Mirror the published Geovoyant skill after checking the discovery index."""

import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

BASE = "https://geovoyant.com/.well-known/agent-skills/"
NAME = "use-geovoyant"
URL = BASE + NAME + "/SKILL.md"


def fetch(url):
    with urlopen(url, timeout=20) as response:
        return response.read()


def published_skill():
    index = json.loads(fetch(BASE + "index.json"))
    entry, = (item for item in index["skills"] if item["name"] == NAME)
    if entry["type"] != "skill-md" or entry["url"] != URL:
        raise ValueError("Unexpected skill type or URL")

    content = fetch(URL)
    if entry["digest"] != "sha256:" + hashlib.sha256(content).hexdigest():
        raise ValueError("Skill digest differs from the published index")

    lines = content.decode().splitlines()
    if not lines or lines[0] != "---":
        raise ValueError("Missing skill frontmatter")
    end = lines.index("---", 1)
    for key in ("name", "description"):
        values = [line.split(":", 1)[1].strip() for line in lines[1:end]
                  if line.startswith(key + ":")]
        if not entry[key] or values != [entry[key]]:
            raise ValueError(f"Invalid skill {key}")
    if not any(line.strip() for line in lines[end + 1:]):
        raise ValueError("Empty skill body")
    return content


if __name__ == "__main__":
    Path("skills", NAME, "SKILL.md").write_bytes(published_skill())
