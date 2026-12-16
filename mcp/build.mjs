import { globSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import { parse } from "yaml";

const principles = readFileSync("docs/coding-principles.md", "utf8");
const skills = globSync("skills/*/SKILL.md").sort().map((path) => {
  const source = readFileSync(path, "utf8");
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]+)$/.exec(source.replaceAll("\r\n", "\n"));
  if (!match || !match[2].trim()) throw new Error(`Missing frontmatter or instructions: ${path}`);

  const { name, description } = parse(match[1]);
  if (name !== basename(dirname(path)) || name.length > 64 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
    throw new Error(`Invalid or mismatched skill name: ${path}`);
  }
  if (typeof description !== "string" || !description.trim()) {
    throw new Error(`Missing skill description: ${path}`);
  }
  return { name, description, instructions: match[2].trim(), source };
});

if (!skills.length) throw new Error("No skills found in skills/*/SKILL.md");
writeFileSync("mcp/skills.json", JSON.stringify({ skills, principles }));
