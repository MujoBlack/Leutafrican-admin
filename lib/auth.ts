import { auth } from "@clerk/nextjs/server";

import { isDemo } from "@/lib/demo-mode";

export const getUserId = async () =>
  isDemo ? "demo-admin" : (await auth()).userId;
