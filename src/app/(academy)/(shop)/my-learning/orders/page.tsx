import type { Metadata } from "next";
import { OrdersList } from "@/components/payment/OrdersList";

export const metadata: Metadata = { title: "Order history" };

export default function OrdersPage() {
  return <OrdersList />;
}
