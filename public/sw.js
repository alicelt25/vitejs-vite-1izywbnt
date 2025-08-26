const CACHE = "allowance-v1";
const ASSETS = ["/", "/index.html", "/manifest.webmanifest"];

// 최초 설치: 핵심 파일 캐시
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

// 이전 캐시 정리
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
});

// 캐시 우선 + 네트워크 폴백
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
const CACHE = "allowance-v2"; // 캐시 버전 업!