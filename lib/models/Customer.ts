import mongoose from "mongoose";

import { isDemo } from "@/lib/demo-mode";
import { demoModel } from "@/lib/demo/model";

const customerSchema = new mongoose.Schema({
  clerkId: String,
  name: String,
  email: String,
  orders: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Order"}]
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  }
});

const Customer: mongoose.Model<any> = isDemo
  ? demoModel("Customer")
  : mongoose.models.Customer || mongoose.model("Customer", customerSchema);

export default Customer;
