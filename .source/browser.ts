// @ts-nocheck
import { browser } from 'fumadocs-mdx/runtime/browser';
import type * as Config from '../source.config';

const create = browser<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>();
const browserCollections = {
  docs: create.doc("docs", {"debugging.mdx": () => import("../content/docs/debugging.mdx?collection=docs"), "deleting-modules.mdx": () => import("../content/docs/deleting-modules.mdx?collection=docs"), "deploying.mdx": () => import("../content/docs/deploying.mdx?collection=docs"), "getting-started.mdx": () => import("../content/docs/getting-started.mdx?collection=docs"), "index.mdx": () => import("../content/docs/index.mdx?collection=docs"), }),
};
export default browserCollections;