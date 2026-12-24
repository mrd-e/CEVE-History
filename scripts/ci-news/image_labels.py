"""容器内从任务已保存的译文绘制标签。只在命令行执行时加载绘图库。"""

import json
import re
import sys
from hashlib import sha256
from pathlib import Path

FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"


def draw_label(image, text, spec, font_path):
    from PIL import ImageDraw, ImageFont

    x, y, right, bottom = spec["box"]
    if not (0 <= x < right <= image.width and 0 <= y < bottom <= image.height):
        raise ValueError(f"标签超出原图：{text}")
    font = ImageFont.truetype(font_path, spec["size"], index=2 if font_path == FONT else 0)
    for pos in sorted(spec.get("breaks", []), reverse=True):
        text = text[:pos] + "\n" + text[pos:]
    draw = ImageDraw.Draw(image)
    align = spec.get("align", "center")
    left, top, r, b = draw.multiline_textbbox((0, 0), text, font=font, align=align)
    dx, dy = right - x - (r - left), bottom - y - (b - top)
    if dx < 0 or dy < 0:
        raise ValueError(f"标签放不下，请调整范围、换行或保留英文：{text}")
    offset = {"left": 0, "center": dx // 2, "right": dx}[align]
    image.paste(spec.get("bg", image.getpixel((x, y))), (x, y, right, bottom))
    draw.multiline_text((x + offset - left, y + dy // 2 - top), text, font=font,
                        fill=spec.get("color", "white"), align=align)


def draw_chart(job, block, source, plan, font_path=FONT):
    from PIL import Image

    if not re.fullmatch(r"b\d+", block) or not plan:
        raise ValueError("需要图片块 ID 和至少一个标签")
    task = job.block_map()
    draft = job.draft()
    labels = {}
    with Image.open(source) as original:
        image = original.convert("RGBA" if original.has_transparency_data else "RGB")
    for key, spec in plan.items():
        row = task[f"{block}.{key}"]
        zh = draft[row["id"]]
        if row["placeholders"]:
            raise ValueError(f"{key} 有内联标记，保留图下译文")
        draw_label(image, zh, spec, font_path)
        labels[row["id"]] = [row["source"], zh]
    output = job.file("work/images")
    output.mkdir(parents=True, exist_ok=True)
    png = output / f"{block}.png"
    image.save(png)
    info = {"url": task[block]["url"], "labels": labels, "sha256": sha256(png.read_bytes()).hexdigest()}
    png.with_suffix(".json").write_text(json.dumps(info, ensure_ascii=False), "utf-8")
    print(f"{block} 已生成 {png}，替换 {len(labels)} 个标签")


if __name__ == "__main__":
    sys.path.insert(0, str(Path.cwd()))
    from eve_translator.jobs import Job

    directory, block_id, original_file, layout = sys.argv[1:]
    draw_chart(Job(Path(directory)), block_id, original_file, json.loads(Path(layout).read_text("utf-8")))
