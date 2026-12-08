"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import type { ReactNode } from "react";

const url = process.env.NEXT_PUBLIC_CONVEX_URL;
const convex = url ? new ConvexReactClient(url) : null;

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  // Until `npx convex dev` has written NEXT_PUBLIC_CONVEX_URL to .env.local,
  // render without a client so the app still builds and runs.
  if (!convex) return children;
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
