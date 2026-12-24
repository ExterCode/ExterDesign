import { readFile } from "node:fs/promises";
import path from "node:path";
import { exists, parseFrontmatter } from "./utils.mjs";

const REQUIRED = ["id", "title", "status", "version", "summary_fr"];
const ALLOWED_STATUS = new Set(["stable", "draft", "deprecated"]);

export async function checkDocs({ root, files, error }) {
  const ids = new Map();
  const markdown = files.filter((file) => file.endsWith(".md"));

  for (const file of markdown) {
    const relative = path.relative(root, file).replaceAll("\\", "/");
    if (relative.startsWith("code/dist/")) continue;
    const text = await readFile(file, "utf8");
    const data = parseFrontmatter(text);

    if (!data) {
      if (relative !== "README.md" && relative !== "CHANGELOG.md") {
        error(`${relative}: missing YAML frontmatter`);
      }
      continue;
    }

    for (const key of REQUIRED) {
      if (!data[key]) error(`${relative}: missing frontmatter field ${key}`);
    }

    if (data.status && !ALLOWED_STATUS.has(data.status)) {
      error(`${relative}: invalid status "${data.status}"`);
    }

    if (data.id) {
      if (ids.has(data.id)) {
        error(`${relative}: duplicate id ${data.id} (also in ${ids.get(data.id)})`);
      } else {
        ids.set(data.id, relative);
      }
    }

    if (data.id?.startsWith("component/") && data.id !== "component/template") {
      const headings = new Set(
        Array.from(text.matchAll(/^##\s+(.+)$/gm), (match) =>
          match[1].trim().toLowerCase(),
        ),
      );
      for (const heading of ["intent", "markup", "accessibility", "do", "don't"]) {
        if (!headings.has(heading)) {
          error(`${relative}: missing required section "## ${heading}"`);
        }
      }
    }

    const examples = Array.isArray(data.examples)
      ? data.examples
      : data.examples
        ? [data.examples]
        : [];
    for (const example of examples) {
      const target = path.join(root, example);
      if (!(await exists(target))) {
        error(`${relative}: example not found: ${example}`);
      }
    }

    const linkPattern = /!?\[[^\]]*\]\(([^)]+)\)/g;
    for (const match of text.matchAll(linkPattern)) {
      const raw = match[1].trim();
      if (
        raw.startsWith("http://") ||
        raw.startsWith("https://") ||
        raw.startsWith("mailto:") ||
        raw.startsWith("tel:") ||
        raw.startsWith("#") ||
        raw.startsWith("/")
      ) {
        continue;
      }
      const target = raw.split("#")[0];
      if (!target) continue;
      const fromFile = path.resolve(path.dirname(file), target);
      const fromRoot = path.resolve(root, target);
      if (!(await exists(fromFile)) && !(await exists(fromRoot))) {
        error(`${relative}: broken relative link: ${raw}`);
      }
    }
  }
}
