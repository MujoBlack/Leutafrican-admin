import { getOrderDetails } from "@/lib/actions/orders";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) => {
  try {
    const { orderId } = await params;
    const details = await getOrderDetails(orderId);

    if (!details) {
      return NextResponse.json({ message: "Order Not Found" }, { status: 404 });
    }

    return NextResponse.json(details, { status: 200 });
  } catch (err) {
    console.log("[orderId_GET]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
};

export const dynamic = "force-dynamic";
