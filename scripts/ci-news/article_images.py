"""仅装配本篇终稿对应的局部译图，保留框架原始成稿以便复核和恢复。"""

import json
import re
from hashlib import sha256

from eve_translator.blocks import render_blocks


GUIDE = """宿主支持本地译图和发布。按技能逐个判断标签，图表上能安全替换的标签请实际制作译图，
不动数据、图例色块和复杂背景。save 后用 python /opt/image_labels.py jobs/<JOB> b003 原图路径 布局JSON路径，
两个文件都放本任务 work/ 内。布局按该图已保存的图中文字块后缀填写，例如
{"t01":{"box":[40,20,640,80],"size":36,"align":"left","bg":"#101010","color":"white"}}。
box 为原图像素左、上、右、下，默认居中、白字、取左上角底色，可加 breaks:[5] 在第5字后换行。
工具使用 Pillow 和 Noto Sans CJK 简体中文，自动写 work/images/ 下同名 PNG 与标签记录。检查生成效果，修订标签后重跑。
不合适的标签略过，宿主保留对应图注。不需改 translation.md，不新增复核轮次。"""


def originals_requested(task):
    """以末轮独立复核为准。仅译图有问题时直接采用带图注的原图。"""
    for name in ("report-2.json", "report.json"):
        report = task.file(name)
        if report.is_file():
            summary = json.loads(report.read_text("utf-8")).get("summary")
            return set(re.findall(r"保留原图[（(](b\d+)[）)]", str(summary)))
    return set()


def read_chart(task, block, rows, draft):
    key = block["id"]
    png = task.file(f"work/images/{key}.png")
    meta = png.with_suffix(".json")
    if not re.fullmatch(r"b\d+", key) or any(
            p.is_symlink() or not p.is_file() or not p.resolve().is_relative_to(task.path.resolve())
            for p in (png, meta)):
        raise ValueError("无配套译图")
    info = json.loads(meta.read_text("utf-8"))
    labels = info["labels"]
    current = {r["id"]: [r["source"], draft[r["id"]]] for r in rows if r["translatable"]}
    if (info["url"] != block["url"] or not isinstance(labels, dict) or not labels
            or any(k not in current or current[k] != v for k, v in labels.items())):
        raise ValueError("译图标签与终稿不符")
    data = png.read_bytes()
    fingerprint = sha256(data).hexdigest()
    if (not data.startswith(b"\x89PNG\r\n\x1a\n\0\0\0\rIHDR") or not data.endswith(b"\0\0\0\0IEND\xaeB\x60\x82")
            or fingerprint != info["sha256"]):
        raise ValueError("译图文件不完整或已改变")
    return data, f"{key}-{fingerprint[:12]}.png", labels


class ArticleImages:
    def __init__(self, news, slug):
        self.directory = news.parent / "assets" / "news" / slug
        self.files = {}
        self.created = {}

    def assemble(self, task, text):
        blocks = task.blocks
        if not any(b["kind"] == "image_text" for b in blocks):
            return text
        draft = task.draft()
        originals = originals_requested(task)
        # 同一地址可在正文出现多次，按块顺序定位，不全局替换 URL。
        cursor = 0
        parts = []
        for i, block in enumerate(blocks):
            if block["kind"] != "image":
                continue
            rows = []
            for row in blocks[i + 1:]:
                if row["kind"] != "image_text":
                    break
                rows.append(row)
            original = render_blocks([block, *rows], draft).strip()
            pos = text.find(original, cursor)
            if pos < 0:
                print(f"{task.id} 图片与排版不符，后续图片沿用原稿", flush=True)
                break
            parts.append(text[cursor:pos])
            cursor = pos + len(original)
            if not any(r["translatable"] for r in rows):
                parts.append(original)
                continue
            try:
                if block["id"] in originals:
                    raise ValueError("复核建议保留原图")
                data, filename, labels = read_chart(task, block, rows, draft)
            except (OSError, ValueError, KeyError, TypeError) as error:
                print(f"{task.id}/{block['id']} 保留原图及图注：{error}", flush=True)
                parts.append(original)
                continue
            self.files[self.directory / filename] = data
            url = f"../../assets/news/{self.directory.name}/{filename}"
            parts.append(f"![{block['source']}]({url})\n\n[查看英文原图]({block['url']})")
            remaining = [r for r in rows if r["translatable"] and r["id"] not in labels]
            if remaining:
                caption = render_blocks(remaining, draft).strip()
                if len(remaining) >= 15:
                    caption = f"::: 折叠 图中未译文字\n\n{caption}\n\n:::"
                parts.append("\n\n" + caption)
            print(f"{task.id}/{block['id']} 采用译图，覆盖 {len(labels)} 项，保留 {len(remaining)} 项", flush=True)
        return "".join(parts) + text[cursor:]

    def write(self, page):
        if not self.files:
            return
        article = page.read_text("utf-8")
        if self.directory.resolve() != self.directory.absolute():
            raise ValueError(f"译图目录含符号链接：{self.directory}")
        self.directory.mkdir(parents=True, exist_ok=True)
        for path, data in self.files.items():
            if f"../../assets/news/{self.directory.name}/{path.name}" not in article:
                raise ValueError(f"{page} 未引用译图 {path.name}")
            if path.is_symlink():
                raise ValueError(f"译图路径含符号链接：{path}")
            if path.exists():
                if path.read_bytes() != data:
                    raise ValueError(f"已有同名异内容的译图：{path}")
                continue
            with path.open("xb") as out:
                out.write(data)
            self.created[path] = data

    def rollback(self):
        for path, data in self.created.items():
            if path.is_file() and not path.is_symlink() and path.read_bytes() == data:
                path.unlink()
