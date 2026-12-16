import { McpServer, WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/server";
import catalog from "./skills.json" with { type: "json" };

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/mcp") return new Response("Not found", { status: 404 });
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return new Response("Forbidden", { status: 403 });
    if (request.method !== "POST") {
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    }

    const server = new McpServer({ name: "dotfiles-skills", version: "1.0.0" });
    for (const skill of catalog.skills) {
      server.registerTool(
        skill.name,
        {
          description: `${skill.description} Returns instructions for the local agent; performs no actions.`,
          annotations: { readOnlyHint: true, openWorldHint: false },
        },
        () => ({
          content: [{ type: "text", text: `${skill.instructions}\n\n${catalog.principles}` }],
        }),
      );
    }

    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    await server.connect(transport);
    return transport.handleRequest(request);
  },
};
