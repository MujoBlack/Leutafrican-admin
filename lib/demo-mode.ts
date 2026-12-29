/**
 * Demo mode shows the dashboard with sample data, no database and no sign-in.
 * It is ignored in production, so it can never open up the real dashboard.
 */
export const isDemo =
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" &&
  process.env.NODE_ENV !== "production";
