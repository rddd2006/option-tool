"use client";
import { isServer, QueryClient, QueryClientProvider } from "@tanstack/react-query";
function makeQC() { return new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } }); }
let browserQC: QueryClient | undefined;
function getQC() { if (isServer) return makeQC(); if (!browserQC) browserQC = makeQC(); return browserQC; }
export default function QueryProvider({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={getQC()}>{children}</QueryClientProvider>;
}
