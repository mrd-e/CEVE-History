// 头像、战徽先用本地存的，同时后台向服务器核对，有更新下一次打开生效。
// 宋体字体（读者选宋体时才下载）文件名带内容指纹，内容变了就换名字，存过就直接用，不再核对。
// GitHub Pages 只许浏览器缓存 10 分钟，过期后每张图都要等一次往返，且每次发布都会让核对结果变成“已更新”；这里免掉等待和重复下载。
// 只经手这几类同站图片与字体，网页、样式、脚本和外站请求一律不管。
// 要停用：把本文件换成只有 self.addEventListener("activate", () => self.registration.unregister()); 的一行，构建发布即可。
const CACHE = "static-v1";
const CACHED = /\/(portraits|assets\/emblems|assets\/fonts)\//;
const IMMUTABLE = /\/assets\/fonts\//;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !CACHED.test(url.pathname)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      if (hit && IMMUTABLE.test(url.pathname)) return hit;
      const fresh = fetch(req).then((res) => {
        if (res.ok) cache.put(req, res.clone());
        return res;
      });
      if (!hit) return fresh;
      event.waitUntil(fresh.catch(() => {}));
      return hit;
    })(),
  );
});
