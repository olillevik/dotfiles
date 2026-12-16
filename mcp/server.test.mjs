import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import test, { after, before } from "node:test";
import { unstable_dev } from "wrangler";
import { parse } from "yaml";

const protocolVersion = "2025-11-25";
const modernProtocolVersion = "2026-07-28";
const skillsExtension = "io.modelcontextprotocol/skills";
let server;
let nextId = 1;

before(async () => {
  server = await unstable_dev("mcp/server.ts", {
    local: true,
    ip: "127.0.0.1",
    port: 0,
    inspectorPort: 0,
    logLevel: "error",
    experimental: { disableExperimentalWarning: true, watch: false },
  });
});

after(async () => server?.stop());

function post(message, modern = false) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": modern ? modernProtocolVersion : protocolVersion,
  };
  if (modern) {
    headers["Mcp-Method"] = message.method;
    if (message.params.uri) headers["Mcp-Name"] = message.params.uri;
    message.params._meta = {
      "io.modelcontextprotocol/protocolVersion": modernProtocolVersion,
      "io.modelcontextprotocol/clientInfo": { name: "dotfiles-test", version: "1" },
      "io.modelcontextprotocol/clientCapabilities": { extensions: { [skillsExtension]: {} } },
    };
  }
  return fetch(`http://${server.address}:${server.port}/mcp`, {
    method: "POST",
    signal: AbortSignal.timeout(5000),
    headers,
    body: JSON.stringify({ jsonrpc: "2.0", ...message }),
  });
}

async function rpc(method, params = {}, modern = false) {
  const id = nextId++;
  const response = await post({ id, method, params }, modern);
  assert.equal(response.status, 200, method);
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

test("discovers and reads native skills with complete, verifiable manifests", async () => {
  const modernRpc = (method, params) => rpc(method, params, true);
  const { result: discovery } = await modernRpc("server/discover");
  assert.ok(discovery.capabilities.resources);
  assert.ok(discovery.capabilities.extensions[skillsExtension]);

  const { result: catalog } = await modernRpc("skills/list");
  assert.equal(catalog.resultType, "complete");
  const paths = globSync("skills/*/SKILL.md").sort();
  assert.deepEqual(
    catalog.skills.map(skill => skill.frontmatter.name).sort(),
    paths.map(path => basename(dirname(path))),
  );

  const principles = readFileSync("docs/coding-principles.md", "utf8");
  for (const path of paths) {
    const source = readFileSync(path, "utf8");
    const frontmatter = parse(source.split(/^---\r?$/m)[1]);
    const root = `skill://${frontmatter.name}`;
    const uri = `${root}/SKILL.md`;
    const reference = "references/coding-principles.md";
    const expectedFiles = {
      [uri]: `${source.trimEnd()}\n\nRead [the shared coding principles](${reference}) before changing or reviewing code.\n`,
      [`${root}/${reference}`]: principles,
    };
    const skill = catalog.skills.find(entry => entry.uri === uri);
    assert.deepEqual(skill.frontmatter, frontmatter);
    assert.deepEqual(skill.resources.map(file => file.uri).sort(), Object.keys(expectedFiles).sort());

    const { result: lookup } = await modernRpc("skills/get", { uri });
    assert.deepEqual(lookup.skill, skill);
    for (const file of skill.resources) {
      const { result: read } = await modernRpc("resources/read", { uri: file.uri });
      assert.deepEqual(read.contents, [{ uri: file.uri, mimeType: "text/markdown", text: expectedFiles[file.uri] }]);
      assert.equal(file.size, Buffer.byteLength(expectedFiles[file.uri]));
      assert.equal(file.digest, `sha256:${createHash("sha256").update(expectedFiles[file.uri]).digest("hex")}`);
    }
  }
});

test("rejects unknown native skills and files", async () => {
  const { error: unknownSkill } = await rpc("skills/get", { uri: "skill://unknown/SKILL.md" }, true);
  const { error: unknownFile } = await rpc("resources/read", { uri: "skill://solve/unknown.md" }, true);
  assert.equal(unknownSkill.code, -32602);
  assert.equal(unknownFile.code, -32602);
});
