import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { RootProvider } from "fumadocs-ui/provider/next";

import { source } from "~/lib/source";

/** [module: docs] fumadocs shell mounted at /docs. */
export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <RootProvider>
      <DocsLayout
        tree={source.pageTree}
        nav={{ title: "rbd-t3app docs" }}
        links={[{ text: "Home", url: "/" }]}
      >
        {children}
      </DocsLayout>
    </RootProvider>
  );
}
