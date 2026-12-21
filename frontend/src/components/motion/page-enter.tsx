"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Restarts the fade each time the address changes. */
function KeyedFade({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}

/**
 * Lets each page's content fade in after navigation. While the address is not
 * known yet (during prerender) the content shows as is.
 */
export function PageEnter({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div>{children}</div>}>
      <KeyedFade>{children}</KeyedFade>
    </Suspense>
  );
}
