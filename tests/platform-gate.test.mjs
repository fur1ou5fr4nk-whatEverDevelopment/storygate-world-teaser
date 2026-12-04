import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const script = readFileSync(new URL("../docs/gate/open.js", import.meta.url), "utf8");
function entry(path) {
  const frame = { contentWindow: {} };
  let message;
  const window = { addEventListener: (type, listener) => { if (type === "message") message = listener; } };
  const document = { body: {}, querySelector: () => frame };
  runInNewContext(script, { location: new URL(path, "https://storygate.world"), document, window, URL, URLSearchParams });
  return { frame, document, message };
}
const target = path => entry(path).frame.src;

test("Gates open only the dedicated StoryGate hosting origin", () => {
  const origin = "https://storygate-world-pilot.web.app/gate/";
  assert.equal(target("/gate/rice-paddy/"), origin + "rice-paddy");
  assert.equal(target("/gate/?story=new-story#moment/example"), origin + "new-story#moment/example");
  assert.equal(target("/gate/?story=https://example.com"), undefined);
});

test("Only the selected guest frame can set the published browser title", () => {
  const { frame, document, message } = entry("/gate/rice-paddy/");
  const source = frame.contentWindow;
  const origin = "https://storygate-world-pilot.web.app";
  const data = { type: "storygate:published-title", gate: "rice-paddy", title: "Rice Paddy" };
  message({ source: {}, origin, data });
  message({ source, origin: "https://example.com", data });
  message({ source, origin, data: { ...data, gate: "other" } });
  assert.equal(document.title, undefined);
  message({ source, origin, data });
  assert.equal(document.title, "Rice Paddy");
  assert.equal(frame.title, "Rice Paddy");
});
