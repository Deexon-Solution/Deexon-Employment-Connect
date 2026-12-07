import Link from "next/link";
import { Header } from "@/components/layout/public-header";
import { cn } from "@/components/ui/cn";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div
        className={cn(
          "mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 text-sm",
          "text-secondary sm:px-6",
        )}
      >
        <div className="flex flex-wrap gap-4">
          <Link href="/safety">Safety tips</Link>
          <Link href="/help">Help</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <p>No upfront fees. No payments on this platform.</p>
      </div>
    </footer>
  );
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
