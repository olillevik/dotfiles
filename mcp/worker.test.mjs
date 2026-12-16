import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import test from "node:test";
import worker from "./worker.ts";

async function rpc(method, params = {}) {
  const response = await worker.fetch(new Request("https://example.com/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  }));
  assert.equal(response.status, 200);
  return response.json();
}

test("discovers every skill without loading its instructions into the tool list", async () => {
  const { result } = await rpc("tools/list");
  const names = globSync("skills/*/SKILL.md").map(path => basename(dirname(path)));
  assert.deepEqual(result.tools.map(tool => tool.name).sort(), names.sort());
  for (const tool of result.tools) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.ok(tool.description);
    assert.doesNotMatch(tool.description, /# Coding & Testing Principles/);
  }
});

test("returns only the chosen workflow and the shared coding principles", async () => {
  const principles = readFileSync("docs/coding-principles.md", "utf8").trim();
  for (const name of ["solve", "approval-loop"]) {
    const { result } = await rpc("tools/call", { name, arguments: {} });
    const source = readFileSync(`skills/${name}/SKILL.md`, "utf8");
    const instructions = source.split(/^---\r?$/m).slice(2).join("---").trim();
    assert.deepEqual(result.content, [{ type: "text", text: `${instructions}\n\n${principles}` }]);
  }
});

test("rejects unknown tools instead of returning a workflow", async () => {
  const reply = await rpc("tools/call", { name: "unknown", arguments: {} });
  assert.ok(reply.error || reply.result.isError);
});
