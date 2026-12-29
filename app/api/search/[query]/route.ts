import Product from "@/lib/models/Product";
import { connectToDB } from "@/lib/mongoDB";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest, { params }: { params: Promise<{ query: string }> }) => {
  try {
    const { query } = await params;
    await connectToDB()

    // Search for the typed text itself, not as a pattern.
    const pattern = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

    const searchedProducts = await Product.find({
      $or: [
        { title: { $regex: pattern, $options: "i" } },
        { category: { $regex: pattern, $options: "i" } },
        { tags: { $in: [new RegExp(pattern, "i")] } } // $in is used to match an array of values
      ]
    })

    return NextResponse.json(searchedProducts, { status: 200 })
  } catch (err) {
    console.log("[search_GET]", err)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}

export const dynamic = "force-dynamic";
