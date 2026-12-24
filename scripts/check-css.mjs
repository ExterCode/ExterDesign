import { readFile } from "node:fs/promises";
import path from "node:path";
import { exists } from "./utils.mjs";

const LOCAL_PROPERTIES = new Set([
  "--ext-cols",
  "--ext-rows",
  "--ext-cursor-x",
  "--ext-cursor-y",
]);

const STRUCTURE_CHECKS = [
  {
    pattern: /border-radius\s*:(?!\s*(?:0\b|var\(--ext-radius\)))[^;]+/g,
    message: "non-zero border-radius",
  },
  { pattern: /box-shadow\s*:/g, message: "box-shadow is forbidden" },
  { pattern: /text-shadow\s*:/g, message: "text-shadow is forbidden" },
  { pattern: /drop-shadow\(/g, message: "drop-shadow is forbidden" },
  { pattern: /filter\s*:\s*blur\(/g, message: "blur is forbidden" },
  { pattern: /(?:linear|radial|conic)-gradient\(/g, message: "gradient is forbidden" },
  {
    pattern: /font-weight\s*:(?!\s*(?:400\b|inherit\b))[^;]+/g,
    message: "font-weight other than 400",
  },
  {
    pattern: /font-style\s*:\s*italic/g,
    message: "italic is forbidden",
  },
];

function lineOf(text, index) {
  return text.slice(0, index).split("\n").length;
}

export async function checkCss({ root, error }) {
  const tokensRaw = await readFile(path.join(root, "tokens", "tokens.json"), "utf8");
  const tokens = JSON.parse(tokensRaw).tokens || {};
  const tokenNames = new Set(Object.keys(tokens));

  const cssFiles = [
    "tokens/tokens.css",
    "code/src/css/core.css",
    "code/src/css/components.css",
    "code/examples/example.css",
  ].map((relative) => path.join(root, relative));

  for (const guideCss of [
    "guide/public/styles/externali-guide.css",
  ]) {
    const file = path.join(root, guideCss);
    if (await exists(file)) cssFiles.push(file);
  }

  for (const file of cssFiles) {
    if (!(await exists(file))) continue;
    const relative = path.relative(root, file).replaceAll("\\", "/");
    const css = await readFile(file, "utf8");

    for (const check of STRUCTURE_CHECKS) {
      for (const match of css.matchAll(check.pattern)) {
        error(`${relative}:${lineOf(css, match.index)}: ${check.message}: ${match[0].trim()}`);
      }
    }

    for (const match of css.matchAll(/\bexterna-[a-zA-Z0-9_-]+/gi)) {
      error(
        `${relative}:${lineOf(css, match.index)}: externa- prefix is forbidden; use ext- or externali-`,
      );
    }

    for (const match of css.matchAll(/var\(\s*(--ext-[a-zA-Z0-9-]+)/g)) {
      const name = match[1];
      if (LOCAL_PROPERTIES.has(name)) continue;
      if (!tokenNames.has(name)) {
        error(`${relative}:${lineOf(css, match.index)}: unknown token ${name}`);
      }
    }

    if (!relative.endsWith("tokens.css")) {
      for (const match of css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
        error(
          `${relative}:${lineOf(css, match.index)}: raw color ${match[0]}; use a token`,
        );
      }
      for (const match of css.matchAll(/\b(?:rgba?|hsla?)\(/g)) {
        error(
          `${relative}:${lineOf(css, match.index)}: raw color function; use a token`,
        );
      }
    }
  }

  const sourceFiles = [
    "code/src/js/externali-ascii-cursor.js",
    "code/src/js/externali-ascii-backdrop.js",
    "code/examples/example.js",
    "guide/public/scripts/externali-guide.js",
  ].map((relative) => path.join(root, relative));

  for (const file of sourceFiles) {
    if (!(await exists(file))) continue;
    const relative = path.relative(root, file).replaceAll("\\", "/");
    const source = await readFile(file, "utf8");
    for (const match of source.matchAll(/\bexterna-[a-zA-Z0-9_-]+/gi)) {
      error(
        `${relative}:${lineOf(source, match.index)}: externa- prefix is forbidden; use ext- or externali-`,
      );
    }
  }
}
