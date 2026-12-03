"""Cut a grid of model-generated poses into an indexed, transparent PNG atlas."""

import argparse
import json
from pathlib import Path

from imagequant import quantize_pil_image
from PIL import Image


# Match the on-stage proportions and foot anchors of the existing characters.
CANVAS = {
    "xiaojing-original": (288, 384, 376 / 384),
    "xiaojing": (160, 182, 454 / 480),
    "xiaojing-dada": (377, 512, 495 / 512),
    "rem": (144, 192, 439 / 480),
    "white-dragon": (352, 416, 397 / 416),
    "white-dragon-original": (396, 540, 519 / 540),
    "claude": (320, 384, 369 / 384),
    "claude-original": (342, 540, 519 / 540),
}


def pack(source, pet, output, holds, loop, grid=(4, 2)):
    columns, rows = grid
    if min(grid) < 1 or len(holds) != columns * rows or min(holds) <= 0:
        raise ValueError("格数需与停留时间一一对应，且所有时间须大于零")
    w, h, anchor = CANVAS[pet]
    if max(w * columns, h * rows) > 4096:
        raise ValueError("运行图集最长边不得超过 4096 像素")

    image = Image.open(source).convert("RGBA")
    cell_w, cell_h = image.width / columns, image.height / rows
    if abs(cell_w / cell_h - 1) > 0.04:
        raise ValueError(f"生图需要 {columns} 列 × {rows} 行的正方形格子")
    if image.getchannel("A").getextrema() != (0, 255):
        raise ValueError("生图需要透明背景和不透明的角色细节")

    cells = []
    boxes = []
    for index in range(columns * rows):
        col, row = index % columns, index // columns
        cell = image.crop((round(col * cell_w), round(row * cell_h),
                           round((col + 1) * cell_w), round((row + 1) * cell_h)))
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
    foot = round(h * anchor)
    scale = min((w - 6) / (right - left), (foot - 3) / (bottom - top))
    if pet != "xiaojing-original":
        scale = min(scale, h / cell_h)
    fitted = round((right - left) * scale), round((bottom - top) * scale)
    atlas = Image.new("RGBA", (columns * w, rows * h))
    for index, cell in enumerate(cells):
        frame = cell.crop((left, top, right, bottom)).resize(fitted, Image.Resampling.LANCZOS)
        atlas.paste(frame, (index % columns * w + (w - fitted[0]) // 2,
                            index // columns * h + foot - fitted[1] + 1))

    png = quantize_pil_image(atlas, dithering_level=0, max_colors=128)
    rgba = png.getpalette("RGBA")
    rgba[3::4] = [0 if alpha <= 1 else 255 if alpha >= 253 else alpha for alpha in rgba[3::4]]
    png.putpalette(rgba, rawmode="RGBA")
    if png.convert("RGBA").getchannel("A").getextrema() != (0, 255):
        raise ValueError("打包后图集透明度异常")

    seconds = sum(holds) / 1000
    frames = len(holds)
    metadata = dict(w=w, h=h, columns=columns, rows=rows, frames=frames, fps=frames / seconds,
                    loop=loop, duration=seconds, frameStarts=[sum(holds[:i]) / 1000 for i in range(frames)])
    if pet == "xiaojing-original":
        metadata["anchor"] = {"x": 0.5, "y": anchor}
    png.save(output, optimize=True)
    output.with_suffix(".json").write_text(json.dumps(metadata, indent=2) + "\n")
    return metadata


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--pet", required=True, choices=CANVAS)
    parser.add_argument("--grid", type=int, nargs=2, default=(4, 2), metavar=("COLUMNS", "ROWS"))
    parser.add_argument("--holds", type=int, nargs="+", metavar="MS",
                        help="从左到右、从上到下每一格的停留时间，单位毫秒")
    parser.add_argument("--loop", action="store_true")
    args = parser.parse_args()
    if min(args.grid) < 1:
        parser.error("图集行列数必须大于零")
    if args.output.exists() or args.output.with_suffix(".json").exists():
        parser.error("请选用未占用的输出路径")
    frames = args.grid[0] * args.grid[1]
    holds = args.holds
    if holds is None:
        holds = [250, 150, 150, 150, 150, 150, 350, 450] if frames == 8 else [
            round((i + 1) * 1800 / frames) - round(i * 1800 / frames) for i in range(frames)
        ]
    try:
        pack(args.input, args.pet, args.output, holds, args.loop, args.grid)
    except ValueError as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
