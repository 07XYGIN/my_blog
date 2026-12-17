import assert from "node:assert/strict";
import test from "node:test";
import { parseContentVisibility } from "../src/lib/content-visibility.ts";

test("frontmatter IS_SHOW FALSE hides a document and removes no body content", () => {
  const result = parseContentVisibility("title: hidden\nIS_SHOW: FALSE", "\n## Private note");
  assert.equal(result.isShown, false);
  assert.equal(result.source, "## Private note");
});

test("body visibility syntax remains supported", () => {
  const result = parseContentVisibility("title: hidden", "IS_SHOW = FALSE\n\n## Private note");
  assert.equal(result.isShown, false);
  assert.equal(result.source, "## Private note");
});

test("visibility defaults to shown and accepts case-insensitive TRUE", () => {
  assert.equal(parseContentVisibility("title: visible", "## Public note").isShown, true);
  assert.equal(parseContentVisibility("IS_SHOW: FALSE", "## Public note").isShown, true);
});
