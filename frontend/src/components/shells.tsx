import type { ReactNode } from "react";
import { Footer } from "@/components/layout/public-footer";
import { Header } from "@/components/layout/public-header";

export { Footer };

export function PublicShell({
  children,
  mainClassName = "",
}: {
  children: ReactNode;
  mainClassName?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className={`flex-1 ${mainClassName}`}>{children}</main>
      <Footer />
    </div>
  );
}
