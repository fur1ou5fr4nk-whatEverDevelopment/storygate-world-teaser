const gatePath = location.pathname.match(/^\/gate\/([A-Za-z0-9_-]{2,80})\/?$/);
const slug = gatePath?.[1] || new URLSearchParams(location.search).get("story") || "rice-paddy";
if (/^[A-Za-z0-9_-]{2,80}$/.test(slug)) {
  const destination = new URL("/gate/" + slug, "https://storygate-world-pilot.web.app");
  destination.hash = location.hash;
  const frame = document.querySelector("iframe");
  window.addEventListener("message", event => {
    if (event.source !== frame.contentWindow || event.origin !== destination.origin) return;
    const data = event.data;
    if (data?.type !== "storygate:published-title" || data.gate !== slug || typeof data.title !== "string") return;
    const title = data.title.trim();
    if (title) document.title = frame.title = title;
  });
  frame.src = destination.href;
} else {
  document.body.textContent = "Story unavailable.";
}
