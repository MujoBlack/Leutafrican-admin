import mongoose from "mongoose";

import { isDemo } from "@/lib/demo-mode";
import { demoModel } from "@/lib/demo/model";

const orderSchema = new mongoose.Schema({
  customerClerkId: String,
  products: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
      color: String,
      size: String,
      quantity: Number,
    },
  ],
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
  },
  shippingRate: String,
  totalAmount: Number,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Order: mongoose.Model<any> = isDemo
  ? demoModel("Order")
  : mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;
