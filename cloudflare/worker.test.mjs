import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import test, { after, before } from "node:test";
import { unstable_dev } from "wrangler";

const protocolVersion = "2025-11-25";
let server;
let nextId = 1;

before(async () => {
  server = await unstable_dev("cloudflare/worker.ts", {
    local: true,
    ip: "127.0.0.1",
    port: 0,
    inspectorPort: 0,
    logLevel: "error",
    experimental: { disableExperimentalWarning: true, watch: false },
  });
});

after(async () => server?.stop());

function post(message) {
  return fetch(`http://${server.address}:${server.port}/mcp`, {
    method: "POST",
    signal: AbortSignal.timeout(5000),
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": protocolVersion,
    },
    body: JSON.stringify({ jsonrpc: "2.0", ...message }),
  });
}

async function rpc(method, params = {}) {
  const id = nextId++;
  const response = await post({ id, method, params });
  assert.equal(response.status, 200);
  const reply = await response.json();
  assert.equal(reply.id, id);
  return reply;
}

test("completes the MCP handshake and advertises tools", async () => {
  const { result } = await rpc("initialize", {
    protocolVersion,
    clientInfo: { name: "dotfiles-test", version: "1" },
    capabilities: {},
  });
  assert.equal(result.protocolVersion, protocolVersion);
  assert.ok(result.capabilities.tools);
  const response = await post({ method: "notifications/initialized" });
  assert.equal(response.status, 202);
});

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
  for (const path of globSync("skills/*/SKILL.md")) {
    const name = basename(dirname(path));
    const { result } = await rpc("tools/call", { name, arguments: {} });
    const source = readFileSync(path, "utf8");
    const instructions = source.split(/^---\r?$/m).slice(2).join("---").trim();
    assert.deepEqual(result.content, [{ type: "text", text: `${instructions}\n\n${principles}` }]);
  }
});

test("rejects unknown tools instead of returning a workflow", async () => {
  const reply = await rpc("tools/call", { name: "unknown", arguments: {} });
  assert.ok(reply.error || reply.result.isError);
});
