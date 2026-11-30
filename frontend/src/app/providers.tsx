"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState } from "react";
import { AuthProvider } from "@/services/auth";
import { retryUnlessNotFound } from "@/lib/query";
import { Toast } from "@/components/ui";
import { useAuth } from "@/services/auth";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: retryUnlessNotFound } } }));
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <AuthProvider><AuthToast />{children}</AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
function AuthToast() {
  const { toastMessage } = useAuth();
  return <Toast message={toastMessage} />;
}
