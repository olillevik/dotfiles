# Dotfiles

Starter `AGENTS.md` + `docs/coding-principles.md` for other repos.

## Development skills over MCP

Connect a Streamable HTTP MCP client to `https://dotfiles.olillevik.workers.dev/mcp`.
Clients that support the [MCP Skills extension](https://modelcontextprotocol.io/extensions/skills/overview)
can discover both skills with `skills/list` and load their instructions and the shared
coding principles when needed. Other clients can call the same workflows as MCP tools.
Each tool takes no arguments and returns the instructions and principles together.
The agent runs the workflow in your checkout with your permissions. The public Worker
has no GitHub credentials.

| Skill / fallback tool | Example request |
| --- | --- |
| [`solve`](skills/solve/SKILL.md) | Use solve to plan and implement a fix for the duplicate emails, then open a PR. |
| [`approval-loop`](skills/approval-loop/SKILL.md) | Use approval-loop on PR #42. Review it, verify fixes and approve when clear. |

`solve` follows the PR and fixes verified, in-scope findings. For anything it
skips, it asks before posting a reply. Automatic merging is opt-in during planning.

`approval-loop` automatically approves the reviewed commit when no blockers remain
and required checks pass, even on the first review. It never merges the PR.
Monitoring needs a running agent with a watch or scheduling feature.

If your Copilot CLI doesn't discover MCP skills, register a local clone with
`copilot skill add /path/to/dotfiles/skills` to see them in `/skills list`.
That loads the local files, not the live MCP catalog.

### Server and hosting

[`mcp/server.ts`](mcp/server.ts) serves the skills at `/mcp` using standard Web
`Request` and `Response` objects. `wrangler.jsonc` points directly to its `fetch`
handler. The server has no Cloudflare dependency.

### Run locally

Use Node.js 24.4 or later. Run `npm ci`, then `npm run dev` and connect to
`http://localhost:8787/mcp`.

`npm test` starts a temporary local Worker, verifies skill discovery and file
manifests, and checks that legacy tool calls still work. No separate dev server is needed.
`npm run typecheck` checks types. `npm run deploy -- --dry-run` checks the bundle
without uploading it.

To enable the pre-commit hook once per clone, run `git config --local core.hooksPath .githooks`.
It runs the tests and typecheck against the staged files using the installed
dependencies. Either failure blocks the commit.

### Publish and update

Connect this repo to [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/).
Use the repo root, production branch `main`, build command `npm test && npm run typecheck`
and deploy command `npm run deploy`. For a manual deploy, run `npx wrangler login`
and `npm run deploy`.

Add a self-contained `skills/<name>/SKILL.md` with YAML `name` (matching the folder)
and `description` (when to use it), followed by the instructions. No registry edits
are needed. Only these Markdown files and `docs/coding-principles.md` are bundled
as skill content. Keep them public and free of secrets.

After deployment, refresh the client's skill catalog or tool list to pick up
new entries or changed descriptions. The next tool call returns the updated instructions.

## Install skills

```bash
# From Agent Marketplace
npx @ai-backbone/toolbox@latest install sopra-steria-brand--sopra-steria-brand
npx @ai-backbone/toolbox@latest install sopra-steria-html-presentations

# Useful external skills
npx skills add mattpocock/skills --skill wizard
npx skills add mattpocock/skills --skill grill-me
```

- [Sopra Steria Brand](https://agentmarketplace.dpservices.app/asset/skill/sopra-steria-brand--sopra-steria-brand)
- [Sopra Steria HTML Presentations](https://agentmarketplace.dpservices.app/asset/skill/sopra-steria-html-presentations)
- [wizard](https://www.skills.sh/mattpocock/skills/wizard)
- [grill-me](https://www.skills.sh/mattpocock/skills/grill-me)
