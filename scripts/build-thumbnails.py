"""Create small local previews for the portrait strip and the search index."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess

dist = Path(__file__).resolve().parents[1] / "dist"
portraits = dist / "portraits"
thumbs = dist / "thumbs"

def render(source):
    target = thumbs / source.relative_to(portraits)
    if target.exists() and target.stat().st_mtime >= source.stat().st_mtime:
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", str(source),
                    "-map_metadata", "-1", "-vf", "scale=160:200:force_original_aspect_ratio=increase,crop=160:200:0:(ih-oh)*0.25",
                    "-frames:v", "1", "-q:v", "7", str(target)], check=True)

if __name__ == "__main__":
    files = list(portraits.rglob("*.jpg"))
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(render, files))
    print(f"{len(files)} portrait previews ready")
