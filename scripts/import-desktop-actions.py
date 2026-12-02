"""Export the desktop pets' WebM actions as indexed PNG atlases for the detail subpackage."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import re
import subprocess

from imagequant import quantize_pil_image
from PIL import Image


RUNTIME = Path(__file__).resolve().parents[1] / "douyin-interact-content"
FPS = 5
COLUMNS = 8


def read_jsonc(path):
    tokens = r'"(?:[^"\\]|\\.)*"|//[^\r\n]*|/\*[\s\S]*?\*/|,(?=\s*[}\]])'
    return json.loads(re.sub(tokens, lambda match: match[0] if match[0].startswith('"') else "", path.read_text()))


def whale_catalog(assets):
    animations = read_jsonc(assets / "config.jsonc")["animations"]
    names = {"小动作": "日常", "玩耍": "玩耍", "吃什么": "吃喝", "时节": "节日", "文字": "桌面"}
    categories = {}
    for category in animations["categories"]:
        categories.update(dict.fromkeys(category["actions"], names[category["id"]]))
    for actions in animations["events"].values():
        categories.update(dict.fromkeys(actions, "桌面"))
    return categories


def jobs_for(desktop, out):
    whale_assets = desktop / "dsh-pet/assets"
    rem_assets = desktop / "output/rem-bridal-final"
    rem_jobs = json.loads((rem_assets / "generation-manifest.json").read_text())["jobs"]
    rem_titles = {item["id"]: item for item in rem_jobs if item.get("id")}
    rem_groups = {
        "daily": "日常", "expression": "日常", "food": "吃喝", "play": "玩耍",
        "fun": "玩耍", "season": "节日", "chat": "桌面", "work": "桌面",
    }
    whale_groups = whale_catalog(whale_assets)
    sources = {
        "xiaojing": whale_assets / "webm",
        "rem": rem_assets / "pet/rem-bridal-animation",
    }
    for actor, folder in sources.items():
        linked = {}
        for path in (RUNTIME / "detail/assets/anim" / actor).glob("*.json"):
            data = json.loads(path.read_text(encoding="utf-8-sig"))
            if data.get("source"):
                linked[data["source"]] = (path.stem, bool(data.get("sourceFrame")))
        for source in sorted(folder.glob("*.webm")):
            previous = linked.get(source.name)
            if previous and not previous[1]:
                continue
            featured = bool(previous)
            slot = previous[0] if previous else "desktop-" + hashlib.sha256(source.name.encode()).hexdigest()[:12]
            if actor == "xiaojing":
                name = source.stem
                group = whale_groups.get(name, "吃喝" if name.startswith(("吃", "期待开饭")) else "日常")
            else:
                item = rem_titles.get(source.stem, {})
                name = item.get("title", source.stem)
                group = rem_groups.get(item.get("group"), "日常")
            yield actor, slot, source, name, group, featured, out


def convert(job):
    actor, slot, source, name, group, featured, out = job
    w, h = (288, 162) if featured else (256, 144)
    video_filter = ",".join([
        f"fps={FPS}:start_time=0", "format=gbrap", "premultiply=inplace=1",
        f"scale={w}:{h}:flags=lanczos", "unpremultiply=inplace=1", "format=rgba",
    ])
    pixels = subprocess.check_output([
        "ffmpeg", "-v", "error", "-threads", "2", "-filter_threads", "1", "-c:v", "libvpx-vp9",
        "-i", str(source), "-an", "-vf", video_filter, "-pix_fmt", "rgba", "-f", "rawvideo", "-",
    ])
    frame_bytes = w * h * 4
    frames, remainder = divmod(len(pixels), frame_bytes)
    rows = (frames + COLUMNS - 1) // COLUMNS
    if remainder or not frames or max(COLUMNS * w, rows * h) > 4096:
        raise ValueError(f"图集尺寸或帧数异常：{source}")
    sheet = Image.new("RGBA", (COLUMNS * w, rows * h))
    alpha_range = [255, 0]
    for i in range(frames):
        frame = Image.frombytes("RGBA", (w, h), pixels[i * frame_bytes:(i + 1) * frame_bytes])
        lo, hi = frame.getchannel("A").getextrema()
        alpha_range = [min(lo, alpha_range[0]), max(hi, alpha_range[1])]
        sheet.paste(frame, (i % COLUMNS * w, i // COLUMNS * h))
    if alpha_range != [0, 255]:
        raise ValueError(f"需要检查透明通道：{source}")
    png = out / "anim" / actor / f"{slot}.png"
    palette = quantize_pil_image(sheet, dithering_level=0, max_colors=144)
    palette.save(png, optimize=True)
    if palette.convert("RGBA").getchannel("A").getextrema() != (0, 255):
        raise ValueError(f"PNG 的透明通道异常：{source}")
    if featured:
        metadata = dict(
            frames=frames, w=w, h=h, columns=COLUMNS, rows=rows, fps=FPS, loop=False,
            source=source.name, sourceFrame=[640, 360],
        )
        png.with_suffix(".json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n")
    return actor, featured, [slot, name, group, frames, source.name], png.stat().st_size


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--desktop", required=True, type=Path, help="桌面版 dsh-pet 仓库根目录")
    parser.add_argument("--out", required=True, type=Path, help="新建输出目录")
    args = parser.parse_args()
    args.out.mkdir(parents=True)
    catalog = {"xiaojing": [], "rem": []}
    for actor in catalog:
        (args.out / "anim" / actor).mkdir(parents=True)
    size = 0
    with ThreadPoolExecutor(max_workers=4) as pool:
        for actor, featured, entry, length in pool.map(convert, jobs_for(args.desktop, args.out)):
            if not featured:
                catalog[actor].append(entry)
            size += length
    data = json.dumps(catalog, ensure_ascii=False, indent=2)
    (args.out / "desktop-shows.js").write_text(
        "// Generated by scripts/import-desktop-actions.py.\nmodule.exports = " + data + ";\n"
    )
    print(json.dumps({"added": {id: len(rows) for id, rows in catalog.items()}, "atlasBytes": size}))


if __name__ == "__main__":
    main()
