import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { exists } from "./utils.mjs";

const EXTERNAL = /^(?:#|\/|https?:|mailto:|tel:|data:|blob:)/i;

function countMatches(text, pattern) {
  return Array.from(text.matchAll(pattern)).length;
}

export async function checkExamples({ root, error }) {
  const examplesDir = path.join(root, "code", "examples");
  if (!(await exists(examplesDir))) {
    error("code/examples/ is missing");
    return;
  }

  const entries = (await readdir(examplesDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => entry.name)
    .sort();

  const indexFile = path.join(examplesDir, "index.html");
  const indexText = (await exists(indexFile)) ? await readFile(indexFile, "utf8") : "";
  const indexLinks = new Set(
    Array.from(indexText.matchAll(/href="([^"#?]+\.html)"/g)).map((match) => match[1]),
  );

  for (const name of entries) {
    const file = path.join(examplesDir, name);
    const relative = `code/examples/${name}`;
    const html = await readFile(file, "utf8");

    if (!/^<!doctype html>/i.test(html.trimStart())) {
      error(`${relative}: missing <!doctype html>`);
    }
    if (!/<html\b[^>]*\blang=/i.test(html)) {
      error(`${relative}: <html> is missing lang`);
    }
    if (!/<title>\s*[^<\s][^<]*<\/title>/i.test(html)) {
      error(`${relative}: missing or empty <title>`);
    }
    if (countMatches(html, /<h1[\s>]/gi) !== 1) {
      error(`${relative}: expected exactly one <h1>`);
    }
    if (!html.includes("../src/css/externali-ascii.css")) {
      error(`${relative}: does not load the externali ascii CSS`);
    }

    for (const match of html.matchAll(/\bexterna-[a-zA-Z0-9_-]+/gi)) {
      error(`${relative}: forbidden externa- prefix: ${match[0]}`);
    }
    for (const match of html.matchAll(/<[^>]*\son[a-z]+\s*=/gi)) {
      error(`${relative}: inline event handler is forbidden`);
    }
    if (/<style[\s>]/i.test(html)) {
      error(`${relative}: inline <style> is forbidden`);
    }
    for (const match of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>/gi)) {
      error(`${relative}: inline <script> is forbidden`);
    }
    for (const match of html.matchAll(/\sstyle="([^"]*)"/gi)) {
      for (const declaration of match[1].split(";")) {
        const trimmed = declaration.trim();
        if (!trimmed) continue;
        if (!trimmed.startsWith("--ext-")) {
          error(`${relative}: inline style may only set --ext-* custom properties`);
        }
      }
    }
    for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
      if (!/\balt\s*=/i.test(match[0])) {
        error(`${relative}: <img> is missing alt`);
      }
    }

    for (const match of html.matchAll(/\b(?:src|href)\s*=\s*"([^"]+)"/gi)) {
      const target = match[1].split("#")[0].split("?")[0];
      if (!target || EXTERNAL.test(target)) continue;
      const resolved = path.resolve(examplesDir, target);
      if (!(await exists(resolved))) {
        error(`${relative}: local reference not found: ${match[1]}`);
      }
    }

    if (name !== "index.html" && !indexLinks.has(name)) {
      error(`${relative}: not linked from code/examples/index.html`);
    }
  }
}
