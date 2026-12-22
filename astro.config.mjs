import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://lyra.yaology.com",
  output: "static",
  trailingSlash: "ignore",
  build: {
    format: "directory",
  },
  compressHTML: true,
});
