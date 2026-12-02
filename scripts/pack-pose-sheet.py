"""Cut an eight-pose model drawing into an indexed, transparent PNG atlas."""

import argparse
import json
from pathlib import Path

from imagequant import quantize_pil_image
from PIL import Image


# Match the on-stage proportions and foot anchors of the existing characters.
CANVAS = {
    "xiaojing": (160, 182, 454 / 480),
    "rem": (144, 192, 439 / 480),
}


def pack(source, pet, output, holds, loop):
    image = Image.open(source).convert("RGBA")
    if abs(image.width / image.height - 2) > 0.08:
        raise ValueError("生图需要 4 列 × 2 行的正方形格子")
    if image.getchannel("A").getextrema() != (0, 255):
        raise ValueError("生图需要透明背景和不透明的角色细节")

    cells = []
    boxes = []
    for index in range(8):
        col, row = index % 4, index // 4
        x, y = round(col * image.width / 4), round(row * image.height / 2)
        cell = image.crop((x, y, round((col + 1) * image.width / 4), round((row + 1) * image.height / 2)))
        alpha = cell.getchannel("A")
        box = alpha.point(lambda value: 255 if value >= 64 else 0).getbbox()
        if not box or (box[2] - box[0]) < cell.width * 0.18 or (box[3] - box[1]) < cell.height * 0.25:
            raise ValueError(f"第 {index + 1} 格缺少完整角色")
        if box[0] < 2 or box[1] < 2 or box[2] > cell.width - 2 or box[3] > cell.height - 2:
            raise ValueError(f"第 {index + 1} 格的角色或道具触碰切片边界")
        cells.append(cell)
        boxes.append(box)

    left = min(box[0] for box in boxes) - 2
    top = min(box[1] for box in boxes) - 2
    right = max(box[2] for box in boxes) + 2
    bottom = max(box[3] for box in boxes) + 2
    w, h, anchor = CANVAS[pet]
    foot = round(h * anchor)
    scale = min((w - 6) / (right - left), (foot - 3) / (bottom - top), h / (image.height / 2))
    fitted = round((right - left) * scale), round((bottom - top) * scale)
    atlas = Image.new("RGBA", (4 * w, 2 * h))
    for index, cell in enumerate(cells):
        frame = cell.crop((left, top, right, bottom)).resize(fitted, Image.Resampling.LANCZOS)
        atlas.paste(frame, (index % 4 * w + (w - fitted[0]) // 2, index // 4 * h + foot - fitted[1] + 1))

    png = quantize_pil_image(atlas, dithering_level=0, max_colors=128)
    rgba = png.getpalette("RGBA")
    rgba[3::4] = [0 if alpha <= 1 else 255 if alpha >= 253 else alpha for alpha in rgba[3::4]]
    png.putpalette(rgba, rawmode="RGBA")
    if png.convert("RGBA").getchannel("A").getextrema() != (0, 255):
        raise ValueError("打包后图集透明度异常")

    seconds = sum(holds) / 1000
    metadata = dict(w=w, h=h, columns=4, rows=2, frames=8, fps=8 / seconds, loop=loop, duration=seconds,
                    frameStarts=[sum(holds[:i]) / 1000 for i in range(8)])
    png.save(output, optimize=True)
    output.with_suffix(".json").write_text(json.dumps(metadata, indent=2) + "\n")
    return metadata


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--pet", required=True, choices=CANVAS)
    parser.add_argument("--holds", type=int, nargs=8, default=[250, 150, 150, 150, 150, 150, 350, 450],
                        metavar="MS", help="从左到右、从上到下的 8 帧停留时间，单位毫秒")
    parser.add_argument("--loop", action="store_true")
    args = parser.parse_args()
    if min(args.holds) <= 0:
        parser.error("停留时间须大于零")
    if args.output.exists() or args.output.with_suffix(".json").exists():
        parser.error("请选用未占用的输出路径")
    pack(args.input, args.pet, args.output, args.holds, args.loop)


if __name__ == "__main__":
    main()
