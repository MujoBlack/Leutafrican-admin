import mongoose from "mongoose";

import { isDemo } from "@/lib/demo-mode";

let connection: Promise<typeof mongoose> | null = null;

export const connectToDB = async (): Promise<void> => {
  if (isDemo) return;

  if (!process.env.MONGODB_URL) throw new Error("MONGODB_URL is missing");

  mongoose.set("strictQuery", true);

  connection ??= mongoose.connect(process.env.MONGODB_URL, {
    dbName: process.env.MONGODB_DB || "Borcelle_Admin",
  });

  try {
    await connection;
  } catch (err) {
    // Forget the failed attempt so that the next request tries again.
    connection = null;
    throw err;
  }
};
