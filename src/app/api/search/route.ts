import { createFromSource } from "fumadocs-core/search/server";

import { source } from "~/lib/source";

/** [module: docs] Search endpoint backing the docs search dialog. */
export const { GET } = createFromSource(source);
