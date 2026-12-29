import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import Product from "@/lib/models/Product";
import { connectToDB } from "@/lib/mongoDB";
import { getStripe } from "@/lib/stripe";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

const checkoutSchema = z.object({
  cartItems: z
    .array(
      z.object({
        item: z.object({ _id: z.string() }),
        size: z.string().optional(),
        color: z.string().optional(),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1),
  customer: z.object({ clerkId: z.string() }),
});

const list = (value: string | undefined) =>
  (value ?? "").split(",").map((item) => item.trim()).filter(Boolean);

export async function POST(req: NextRequest) {
  try {
    const stripe = getStripe();

    if (!stripe) {
      return new NextResponse("Checkout is not set up yet", {
        status: 503,
        headers: corsHeaders,
      });
    }

    const input = checkoutSchema.safeParse(await req.json());

    if (!input.success) {
      return new NextResponse("Not enough data to checkout", {
        status: 400,
        headers: corsHeaders,
      });
    }

    const { cartItems, customer } = input.data;

    await connectToDB();

    // Prices always come from the database, never from the browser.
    const products = await Product.find({
      _id: { $in: cartItems.map(({ item }) => item._id) },
    });
    const productsById = new Map(
      products.map((product) => [String(product._id), product])
    );

    if (cartItems.some(({ item }) => !productsById.has(item._id))) {
      return new NextResponse("A product is no longer available", {
        status: 409,
        headers: corsHeaders,
      });
    }

    const countries = list(process.env.SHIPPING_COUNTRIES);

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      shipping_address_collection: {
        allowed_countries: (countries.length ? countries : ["CH"]) as "CH"[],
      },
      shipping_options: list(process.env.STRIPE_SHIPPING_RATES).map(
        (shipping_rate) => ({ shipping_rate })
      ),
      line_items: cartItems.map(({ item, size, color, quantity }) => {
        const product = productsById.get(item._id);

        return {
          price_data: {
            currency: "chf",
            product_data: {
              name: product.title,
              metadata: {
                productId: item._id,
                ...(size && { size }),
                ...(color && { color }),
              },
            },
            unit_amount: Math.round(Number(product.price) * 100),
          },
          quantity,
        };
      }),
      client_reference_id: customer.clerkId,
      success_url: `${process.env.ECOMMERCE_STORE_URL}/payment_success`,
      cancel_url: `${process.env.ECOMMERCE_STORE_URL}/cart`,
    });

    return NextResponse.json(session, { headers: corsHeaders });
  } catch (err) {
    console.log("[checkout_POST]", err);
    return new NextResponse("Internal Server Error", {
      status: 500,
      headers: corsHeaders,
    });
  }
}
