"use client";

import { useState } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { Toast } from "@/components/ui";
import { retryUnlessNotFound } from "@/lib/query";
import { AuthProvider, useAuth } from "@/services/auth";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: retryUnlessNotFound } } }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AuthToast />
        {children}
      </AuthProvider>
    </QueryClientProvider>
  );
}
function AuthToast() {
  const { toastMessage } = useAuth();
  return <Toast message={toastMessage} />;
}
