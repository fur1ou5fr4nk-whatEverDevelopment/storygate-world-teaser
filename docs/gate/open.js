const gatePath = location.pathname.match(/^\/gate\/([A-Za-z0-9_-]{2,80})\/?$/);
const slug = gatePath?.[1] || new URLSearchParams(location.search).get("story") || "rice-paddy";
if (/^[A-Za-z0-9_-]{2,80}$/.test(slug)) {
  const destination = new URL("/gate/" + slug, "https://storygate-world-pilot.web.app");
  destination.hash = location.hash;
  document.querySelector("iframe").src = destination.href;
} else {
  document.body.textContent = "Story unavailable.";
}
