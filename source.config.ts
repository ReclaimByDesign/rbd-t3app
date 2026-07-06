import { defineConfig, defineDocs } from "fumadocs-mdx/config";

/**
 * [module: docs] fumadocs-mdx collections. `pnpm postinstall` (fumadocs-mdx)
 * generates the typed `.source/` folder from content/docs.
 */
export const docs = defineDocs({
  dir: "content/docs",
});

export default defineConfig();
