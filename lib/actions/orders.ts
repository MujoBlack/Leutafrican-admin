import Customer from "../models/Customer";
import Order from "../models/Order";
import Product from "../models/Product";
import { connectToDB } from "../mongoDB";

export const getOrderDetails = async (orderId: string) => {
  await connectToDB();

  const orderDetails = await Order.findById(orderId).populate({
    path: "products.product",
    model: Product,
  });

  if (!orderDetails) return null;

  const customer = await Customer.findOne({
    clerkId: orderDetails.customerClerkId,
  });

  return { orderDetails, customer };
};
