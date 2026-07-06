import Link from "next/link";

/** [spine] Centered shell for the auth pages. */
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6">
      <Link href="/" className="text-lg font-semibold tracking-tight">
        rbd-t3app
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
