import assert from "node:assert/strict";
import test from "node:test";
import { matchesFilters, readFilters } from "../src/lib/catalog-filters.ts";
import { postTypes, readContentType, readPreview, relatedPostSlugs, snippetTypes } from "../src/lib/content-catalog.ts";

test("technical topic, content type and tag narrow the same set of posts", () => {
  const posts = [
    { category: "Agent", type: "复盘", tags: ["MCP"] },
    { category: "Agent", type: "教程", tags: ["MCP"] },
    { category: "Agent", type: "复盘", tags: ["PostgreSQL"] },
    { category: "Python", type: "复盘", tags: ["MCP"] },
  ];
  const select = (query) => posts.filter((item) => matchesFilters(item, readFilters(new URLSearchParams(query))));
  assert.deepEqual(select("category=Agent&type=复盘&tag=MCP"), [posts[0]]);
  assert.deepEqual(select("category=Agent&type=复盘"), [posts[0], posts[2]]);
  assert.deepEqual(select("type=复盘"), [posts[0], posts[2], posts[3]]);
  assert.deepEqual(select("category=Python&type=教程"), []);
  assert.deepEqual(select(""), posts);
});

test("legacy links still select reviews and troubleshooting notes", () => {
  for (const type of ["复盘", "踩坑"]) {
    const filters = readFilters(new URLSearchParams({ category: type }));
    assert.equal(filters.type, type);
    assert.equal(filters.category, undefined);
  }
});

test("post and snippet types are distinct, including the two kinds of tutorial", () => {
  assert.equal(readContentType("教程", postTypes, "example"), "教程");
  assert.equal(readContentType("操作教程", snippetTypes, "example"), "操作教程");
  assert.throws(() => readContentType("教程", snippetTypes, "example"), /example/);
  assert.deepEqual(readPreview(" 初始化项目 | 运行脚本 | "), ["初始化项目", "运行脚本"]);
});

test("only local sources add backlinks and the same note is linked once", () => {
  assert.deepEqual(relatedPostSlugs("agent_02, agent_03,agent_02", "/blog/agent_02#example"), ["agent_02", "agent_03"]);
  assert.deepEqual(relatedPostSlugs(undefined, "/blog/mysql-postgresql/#延伸速查"), ["mysql-postgresql"]);
  assert.deepEqual(relatedPostSlugs(undefined, "https://example.com/blog/articles"), []);
  assert.deepEqual(relatedPostSlugs(), []);
});
