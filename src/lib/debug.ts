/**
 * [spine] Namespaced dev logger — the template's debugging convention.
 * No-ops in production, so calls can stay in shipped code. Works in server
 * and client components.
 *
 *   const log = createDebugger("shop");
 *   log("cart resolved", { cartId, items: items.length });
 *
 * Scope output with NEXT_PUBLIC_DEBUG (dev only; public so it reaches the browser):
 *   NEXT_PUBLIC_DEBUG=shop,live pnpm dev   — only those namespaces
 *   NEXT_PUBLIC_DEBUG=* pnpm dev           — everything (default when unset)
 */
export function createDebugger(namespace: string) {
  const enabled =
    process.env.NODE_ENV !== "production" &&
    (!process.env.NEXT_PUBLIC_DEBUG ||
      process.env.NEXT_PUBLIC_DEBUG === "*" ||
      process.env.NEXT_PUBLIC_DEBUG.split(",").includes(namespace));

  return (message: string, data?: unknown) => {
    if (!enabled) return;
    if (data === undefined) {
      console.log(`[${namespace}] ${message}`);
    } else {
      console.log(`[${namespace}] ${message}`, data);
    }
  };
}
