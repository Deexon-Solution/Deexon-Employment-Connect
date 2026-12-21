import { Header } from "@/components/layout/public-header";
import { Footer } from "@/components/layout/public-footer";
import { PageEnter } from "@/components/motion";

export { Footer } from "@/components/layout/public-footer";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:not-sr-only focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        <PageEnter>{children}</PageEnter>
      </main>
      <Footer />
    </div>
  );
}
