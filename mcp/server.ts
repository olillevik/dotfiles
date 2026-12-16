import { McpServer, WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/server";
import catalog from "./skills.json" with { type: "json" };

export async function handleMcpRequest(request: Request): Promise<Response> {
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
}
