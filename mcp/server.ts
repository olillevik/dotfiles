import {
  createMcpHandler, isLegacyRequest, McpServer, WebStandardStreamableHTTPServerTransport,
} from "@modelcontextprotocol/server";
import { memorySkillFiles, SkillsExtension } from "@modelcontextprotocol/server/ext/skills";
import catalog from "./skills.json" with { type: "json" };

const reference = "references/coding-principles.md";
const skillFiles = memorySkillFiles(Object.fromEntries(catalog.skills.flatMap(({ name, source }) => [
  [`${name}/SKILL.md`, `${source.trimEnd()}\n\nRead [the shared coding principles](${reference}) before changing or reviewing code.\n`],
  [`${name}/${reference}`, catalog.principles],
])));
let skills: Awaited<ReturnType<typeof SkillsExtension.load>> | undefined;

async function createServer() {
  skills ??= await SkillsExtension.load(skillFiles, { strict: true });
  const server = new McpServer({ name: "dotfiles-skills", version: "1.0.0" });
  skills.attach(server);
  for (const skill of catalog.skills) {
    server.registerTool(
      skill.name,
      {
        description: `${skill.description} Returns instructions for the local agent; performs no actions.`,
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      () => ({
        content: [{ type: "text", text: `${skill.instructions}\n\n${catalog.principles.trim()}` }],
      }),
    );
  }
  return server;
}

const modern = createMcpHandler(createServer, { legacy: "reject", responseMode: "json" });

export async function handleMcpRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname !== "/mcp") return new Response("Not found", { status: 404 });
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return new Response("Forbidden", { status: 403 });
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }
  if (!await isLegacyRequest(request)) return modern.fetch(request);

  const server = await createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  return transport.handleRequest(request);
}

export default { fetch: handleMcpRequest };
