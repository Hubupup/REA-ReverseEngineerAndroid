import assert from "node:assert/strict";
import { parseEvidence } from "../../../dist/domain/evidence.js";
import { requireMcpOutput } from "../../lib/mcp-verifier-results.mjs";

/** Compare native selection with an explicit full-inventory oracle on one live session. */
export const verifyAndroidClassSearch = async ({ client, path, sha256 }) => {
  const searchPage = async (query, offset) => {
    const response = await client.callTool(
      {
        name: "search_android_classes",
        arguments: {
          path,
          query,
          ...(offset === undefined ? {} : { offset }),
        },
      },
      { timeout: 150_000 },
    );
    assert.notEqual(response.structuredContent, undefined);
    const evidence = parseEvidence(
      requireMcpOutput(response, "search_android_classes"),
    );
    const result = evidence.normalized_result;
    assert.equal(evidence.subject.identity.sha256, sha256);
    assert.equal(evidence.parameters.query, query);
    assert.equal(result.query, query);
    return result;
  };
  const search = async (query) => {
    let page = await searchPage(query, undefined);
    const totalClasses = page.total_classes;
    const matches = [...page.matches];
    let offset = page.next_offset;
    while (offset !== null) {
      assert.ok(offset > 0);
      const next = await searchPage(query, offset);
      assert.equal(next.total_classes, totalClasses);
      assert.ok(next.next_offset === null || next.next_offset > offset);
      matches.push(...next.matches);
      page = next;
      offset = next.next_offset;
    }
    return { totalClasses, matches };
  };
  const full = await search("");
  assert.equal(full.matches.length, full.totalClasses);
  for (const query of [
    "ApiDemos",
    "apidemos",
    "[.*]",
    "😀",
    "日本語",
    "\0",
    "\ud800",
    "\udc00",
  ]) {
    const selected = await search(query);
    assert.equal(selected.totalClasses, full.totalClasses);
    assert.deepEqual(
      selected.matches,
      full.matches.filter((name) => name.includes(query)),
    );
  }
  console.log(
    "PASS native class search matches full inventory, including literal and UTF-16 selectors",
  );
};
