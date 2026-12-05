"use client";

import { Suspense } from "react";
import { OrderStatus } from "@/components/payment/OrderStatus";

export default function PaymentSuccessPage() {
  return (
    <div className="relative w-full max-w-[1240px] mx-auto px-gutter-sm sm:px-gutter md:px-gutter-lg pb-space-3xl">
      <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-[720px] h-[340px] bg-gradient-to-b from-primary/10 via-tertiary/5 to-transparent blur-3xl opacity-60" />
      <Suspense fallback={null}>
        <OrderStatus />
      </Suspense>
    </div>
  );
}
