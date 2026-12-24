"""真实翻译框架与离线代理验证图注、任务复用和页面提交边界。"""

import base64
import json
import os
import tempfile
import unittest
from hashlib import sha256
from pathlib import Path
from unittest.mock import patch

import sync

PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=")
URL = "https://images.ctfassets.net/example/chart.jpg"
SOURCE = f"# Flight test\n\n![Chart]({URL})\n\n![]({URL})\n"


class ArticleImageTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.news = Path(tmp.name) / "src/news"
        self.news.mkdir(parents=True)
        env = patch.dict(os.environ, EVE_TRANSLATOR_JOBS=str(Path(tmp.name) / "jobs"), PYTHONUTF8="1")
        env.start()
        self.addCleanup(env.stop)

    def agent(self, prompt, job):
        folder = sync.job_dir(job)
        png = folder / "work/images/b002.png"
        if "review-translation" in prompt:
            self.assertEqual(png.read_bytes(), PNG)
            packet = json.loads((folder / "review-packet.json").read_text("utf-8"))
            report = dict(packet["report_format"], verdict="pass", findings=[], reviewer_context="independent")
            sync.framework("review", job, "--file", "-", source=json.dumps(report))
            return ""
        self.assertIn("/opt/image_labels.py", prompt)
        sync.framework("next", job)
        sync.framework("transcribe", job, "--block", "b002", "--file", "-", source="Age\nDays\n10")
        sync.framework("transcribe", job, "--block", "b003", "--no-text")
        writer = json.loads((folder / "host.json").read_text("utf-8"))["writer"]
        draft = {"b001": "飞行测试", "b002.t01": "年龄", "b002.t02": "天数"}
        sync.framework("save", job, "--context", writer, "--file", "-",
                       source=sync.jsonl([{"id": key, "zh": zh} for key, zh in draft.items()]))
        png.parent.mkdir(parents=True, exist_ok=True)
        png.write_bytes(PNG)
        sync.runtime.atomic_json(png.with_suffix(".json"), {
            "url": URL, "labels": {"b002.t01": ["Age", "年龄"]}, "sha256": sha256(PNG).hexdigest()})
        self.folder = folder
        return ""

    def test_partial_full_stale_and_restored(self):
        images = sync.ArticleImages(self.news, "sample")
        with patch.object(sync, "claude", side_effect=self.agent) as calls:
            text = sync.translate(SOURCE, "sample", images=images)
            self.assertEqual(calls.call_count, 2)
            self.assertEqual(sync.translate(SOURCE, "sample", images=images), text)
            self.assertEqual(calls.call_count, 2)
        self.assertIn("![Chart](../../assets/news/sample/b002-", text)
        self.assertIn(f"[查看英文原图]({URL})", text)
        self.assertIn(f"![]({URL})", text)
        self.assertNotIn("年龄", text)
        self.assertIn("天数（Days）", text)
        original = (self.folder / "translation.md").read_text("utf-8")
        self.assertIn("年龄（Age）", original)
        task = sync.Job(self.folder)
        meta = task.file("work/images/b002.json")
        info = json.loads(meta.read_text("utf-8"))
        info["labels"]["b002.t02"] = ["Days", "天数"]
        sync.runtime.atomic_json(meta, info)
        self.assertNotIn("图中文字", images.assemble(task, original))
        sync.runtime.atomic_json(task.file("report.json"), {"summary": "保留原图(b002)，标题遮挡图例"})
        self.assertEqual(sync.ArticleImages(self.news, "sample").assemble(task, original), original)
        sync.runtime.atomic_json(task.file("report-2.json"), {"summary": "遮挡已修正"})
        self.assertNotIn("图中文字", images.assemble(task, original))
        for change in ({"labels": {"b002.t01": ["Age", "旧译"]}}, {"sha256": "bad"}, {"url": "wrong"}):
            sync.runtime.atomic_json(meta, dict(info, **change))
            candidate = sync.ArticleImages(self.news, "sample")
            self.assertEqual(candidate.assemble(task, original), original)
            self.assertFalse(candidate.files)

    def test_publish_and_rollback(self):
        page = self.news / "sample.md"
        calendar = self.news / "calendar.json"
        calendar.write_text("{}", "utf-8")
        asset = self.news.parent / "assets/news/sample/b002.png"

        def prepare(slug, state, target, images):
            images.files[asset] = PNG
            return "# 标题\n\n![](../../assets/news/sample/b002.png)", "site", {}

        def command(args, **kwargs):
            if args[2] == "add":
                page.write_bytes(Path(args[args.index("--file") + 1]).read_bytes())
                sync.write_state({"pending": [], "sections": {}, "deploy": False})
            if args[2] == "check":
                self.assertEqual(asset.read_bytes(), PNG)

        with patch.object(sync, "NEWS", self.news), patch.object(sync, "STATE", self.news / "state.json"), \
                patch.object(sync, "prepare_page", side_effect=prepare), patch.object(sync, "run", side_effect=command), \
                patch.object(sync, "register_deals", side_effect=[ValueError("清单失败"), False]), \
                patch.object(sync, "record_failure"), patch.object(sync, "save") as save:
            sync.write_state({"pending": ["sample"], "sections": {}, "deploy": False})
            with self.assertRaises(SystemExit):
                sync.publish()
            self.assertFalse(page.exists())
            self.assertFalse(asset.exists())
            self.assertEqual(sync.read_state()["pending"], ["sample"])
            self.assertEqual(save.call_args.args[0], [])
            sync.publish()
            self.assertCountEqual(save.call_args.args[0], [asset, page])
            self.assertTrue(sync.read_state()["deploy"])
            self.assertEqual(asset.read_bytes(), PNG)
