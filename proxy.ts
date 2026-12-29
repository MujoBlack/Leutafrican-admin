import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { isDemo } from "@/lib/demo-mode";

// Everything else (dashboard, orders, customers) needs a signed-in admin.
// The product and collection routes check the user themselves before any change.
const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/products(.*)",
  "/api/collections(.*)",
  "/api/search(.*)",
  "/api/checkout",
  "/api/webhooks",
]);

export default isDemo
  ? () => NextResponse.next()
  : clerkMiddleware(async (auth, req) => {
      if (!isPublicRoute(req)) await auth.protect();
    });

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
