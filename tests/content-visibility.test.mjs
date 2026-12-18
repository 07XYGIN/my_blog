import assert from "node:assert/strict";
import test from "node:test";
import { parseContentVisibility } from "../src/lib/content-visibility.ts";

for (const [flag, expected] of [["TRUE", true], ["tRuE", true], ["FALSE", false], ["FaLsE", false]]) {
  test(`visibility flag ${flag} works in frontmatter and on the first body line`, () => {
    const body = "## Example";
    const result = { isShown: expected, source: body };
    assert.deepEqual(parseContentVisibility(`title: example\nIS_SHOW: ${flag}`, "\n" + body), result);
    assert.deepEqual(parseContentVisibility("title: example", `IS_SHOW = ${flag}\n\n${body}`), result);
  });
}

test("visibility defaults to shown", () => {
  assert.equal(parseContentVisibility("title: visible", "## Public note").isShown, true);
});
