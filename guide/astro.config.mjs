import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://design.externa.li",
  trailingSlash: "always",
  publicDir: "./.generated/public",
  build: {
    format: "directory",
    inlineStylesheets: "never",
  },
  devToolbar: {
    enabled: false,
  },
});
