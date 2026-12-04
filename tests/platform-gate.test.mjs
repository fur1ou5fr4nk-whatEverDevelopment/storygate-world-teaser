import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const script = readFileSync(new URL("../docs/gate/open.js", import.meta.url), "utf8");
function target(path) {
  const frame = {};
  const document = { body: {}, querySelector: () => frame };
  runInNewContext(script, { location: new URL(path, "https://storygate.world"), document, URL, URLSearchParams });
  return frame.src;
}
test("Gates open only the dedicated StoryGate hosting origin", () => {
  const origin = "https://storygate-world-pilot.web.app/gate/";
  assert.equal(target("/gate/rice-paddy/"), origin + "rice-paddy");
  assert.equal(target("/gate/?story=new-story#moment/example"), origin + "new-story#moment/example");
  assert.equal(target("/gate/?story=https://example.com"), undefined);
});
