import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tokensPath = path.join(root, "tokens", "tokens.json");
const outputPath = path.join(root, "tokens", "tokens.css");

function fail(message) {
  throw new Error(`[tokens] ${message}`);
}

export async function buildTokens() {
  const raw = await readFile(tokensPath, "utf8");
  const data = JSON.parse(raw);

  if (!data.tokens || typeof data.tokens !== "object") {
    fail("tokens.json must contain a tokens object");
  }

  const lines = [
    "/* Generated from tokens/tokens.json. Do not edit by hand. */",
    ':root[data-ext-theme="ascii"] {',
  ];

  for (const [name, token] of Object.entries(data.tokens)) {
    if (!name.startsWith("--ext-")) {
      fail(`invalid token name: ${name}`);
    }
    if (!token || typeof token !== "object" || token.value === undefined) {
      fail(`token ${name} is missing a value`);
    }
    lines.push(`  ${name}: ${token.value};`);
  }

  lines.push("}", "");
  await writeFile(outputPath, lines.join("\n"), "utf8");
  return data;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  buildTokens()
    .then(() => console.log("tokens.css generated"))
    .catch((error) => {
      console.error(error.message);
      process.exit(1);
    });
}
