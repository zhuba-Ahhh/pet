# /// script
# requires-python = ">=3.10"
# dependencies = ["pyoxipng==9.1.1"]
# ///
"""Validate the small-site product and preserve its host subpackage loader."""

import argparse
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile
from zlib import compress


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="目标 ZIP 路径")
    output = parser.parse_args().output.resolve()
    product = Path(__file__).resolve().parents[1] / "douyin-interact-content"
    if output.is_relative_to(product):
        parser.error("ZIP 需输出到运行包目录之外")
    try:
        from oxipng import optimize_from_memory
    except ModuleNotFoundError:
        parser.error("缺少 pyoxipng，请用 uv run --script scripts/pack-pet.py <输出 ZIP> 打包")

    output.parent.mkdir(parents=True, exist_ok=True)
    files = sorted(file for file in product.rglob("*") if file.is_file()
                   and file.name != ".DS_Store"
                   and ".douyin-interact-bridge-cli" not in file.relative_to(product).parts)
    large_pngs = set(sorted(
        (file for file in files if file.suffix.lower() == ".png"),
        key=lambda file: file.stat().st_size, reverse=True,
    )[:20])
    with TemporaryDirectory(dir=output.parent) as temporary:
        work = Path(temporary)
        source, checked, final = (work / name for name in ("source.zip", "checked.zip", "final.zip"))
        with ZipFile(source, "w", ZIP_DEFLATED) as archive:
            for file in files:
                path = file.relative_to(product)
                if file.suffix.lower() in {".webm", ".mp4", ".mov", ".m4v"}:
                    raise SystemExit(f"运行包使用 PNG 动作图集，请移出视频资源：{path}")
                if file.suffix.lower() == ".png":
                    original = file.read_bytes()
                    optimized = optimize_from_memory(original, level=2, optimize_alpha=False)
                    best = min((original, optimized), key=len)
                    if file in large_pngs:
                        stronger = optimize_from_memory(best, level=4, optimize_alpha=False)
                        best = min((original, optimized, stronger), key=lambda data: len(compress(data, 9)))
                    archive.writestr(path.as_posix(), best)
                    continue
                archive.write(file, path.as_posix())

        check = subprocess.run(
            ["douyin-interact-bridge-cli", "pack", str(source), "--out", str(checked), "--json"],
            capture_output=True, text=True,
        )
        if check.returncode:
            raise SystemExit(check.stdout.strip() or check.stderr.strip())
        report = json.loads(check.stdout)
        bootstrap = (product / "game.js").read_bytes()
        # CLI pack replaces H5 game.js with a bootstrap that loads only the detail package.
        with ZipFile(checked) as validated, ZipFile(final, "w", ZIP_DEFLATED) as archive:
            for item in validated.infolist():
                data = bootstrap if item.filename == "game.js" else validated.read(item)
                archive.writestr(item, data, compress_type=ZIP_DEFLATED, compresslevel=9)

        size = final.stat().st_size
        if size > 50_000_000:
            raise SystemExit(f"ZIP 超过 50 MB：{size} 字节")
        with ZipFile(final) as archive:
            invalid = archive.testzip()
            if invalid:
                raise SystemExit(f"ZIP 校验失败：{invalid}")
            sizes = {"main": 0, **dict.fromkeys(
                (entry["name"] for entry in json.loads(archive.read("game.json"))["subPackages"]), 0
            )}
            for item in archive.infolist():
                name = item.filename.split("/", 1)[0]
                sizes[name if name in sizes else "main"] += item.compress_size
        final.replace(output)
    print(json.dumps({"zip": str(output), "bytes": size, "packages": sizes, "warnings": report["warnings"]}))


if __name__ == "__main__":
    main()
