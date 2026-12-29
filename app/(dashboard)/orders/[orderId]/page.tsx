import { notFound } from "next/navigation"

import { DataTable } from "@/components/custom ui/DataTable"
import { columns } from "@/components/orderItems/OrderItemsColums"
import { getOrderDetails } from "@/lib/actions/orders"

const OrderDetails = async ({ params }: { params: Promise<{ orderId: string }>}) => {
  const { orderId } = await params
  const details = await getOrderDetails(orderId)

  if (!details) return notFound()

  // Plain data, so that it can be handed to the table in the browser.
  const { orderDetails, customer } = JSON.parse(JSON.stringify(details))

  const { street, city, state, postalCode, country } = orderDetails.shippingAddress ?? {}

  return (
    <div className="flex flex-col p-10 gap-5">
      <p className="text-base-bold">
        Order ID: <span className="text-base-medium">{orderDetails._id}</span>
      </p>
      <p className="text-base-bold">
        Customer name: <span className="text-base-medium">{customer?.name ?? "Unknown"}</span>
      </p>
      <p className="text-base-bold">
        Shipping address: <span className="text-base-medium">{[street, city, state, postalCode, country].filter(Boolean).join(", ")}</span>
      </p>
      <p className="text-base-bold">
        Total Paid: <span className="text-base-medium">CHF {orderDetails.totalAmount}</span>
      </p>
      <p className="text-base-bold">
        Shipping rate ID: <span className="text-base-medium">{orderDetails.shippingRate}</span>
      </p>
      <DataTable columns={columns} data={orderDetails.products} searchKey="product"/>
    </div>
  )
}

export default OrderDetails

export const dynamic = "force-dynamic"
