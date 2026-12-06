"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { useApi } from "@/lib/useApi";
import type { MyEnrollments, OrderView } from "@/types/academy";
import { EnrolledCourseCard } from "./EnrolledCourseCard";
import { NextStepsGrid } from "./NextStepsGrid";
import { OrderReceipt } from "./OrderReceipt";
import { PaymentHero } from "./PaymentHero";

const POLL_MS = 3000;
const GIVE_UP_MS = 45000;

/** Reads ?order=, polls while the payment is still being confirmed, then renders the outcome. */
export function OrderStatus() {
  const orderId = useSearchParams().get("order");
  const router = useRouter();
  const { data, error, reload } = useApi<{ order: OrderView }>(orderId ? `/academy/me/orders/${orderId}` : null);
  const [gaveUp, setGaveUp] = useState(false);
  const order = data?.order;
  const status = order?.status;
  const { data: library } = useApi<MyEnrollments>(status === "paid" ? "/academy/me/enrollments" : null);

  useEffect(() => {
    if (!orderId) router.replace(ROUTES.myLearning);
  }, [orderId, router]);

  useEffect(() => {
    if (status !== "pending") return;
    const poll = setInterval(reload, POLL_MS);
    const stop = setTimeout(() => {
      clearInterval(poll);
      setGaveUp(true);
    }, GIVE_UP_MS);
    return () => {
      clearInterval(poll);
      clearTimeout(stop);
    };
  }, [status, reload]);

  const back = (
    <div className="flex justify-center gap-space-sm pb-space-xl">
      <Button href={ROUTES.myLearning}>My Learning</Button>
      <Button href={ROUTES.courses} variant="secondary">
        Browse courses
      </Button>
    </div>
  );

  if (!orderId) return null;
  if (error && !order) {
    return (
      <>
        <PaymentHero icon="error" text={error.message} title="We could not load your order" tone="danger" />
        <div className="flex justify-center pb-space-xl">
          <Button onClick={reload} variant="secondary">
            Try again
          </Button>
        </div>
      </>
    );
  }
  if (!order) return <PaymentHero icon="hourglass_top" text="Loading your order…" title="One moment" tone="pending" />;

  if (order.status === "pending") {
    return gaveUp ? (
      <>
        <PaymentHero
          icon="hourglass_top"
          text="Your payment is still processing. Check My Learning shortly: your purchase will appear there once it is confirmed."
          title="Still processing"
          tone="pending"
        />
        {back}
      </>
    ) : (
      <PaymentHero icon="hourglass_top" text="We are confirming your payment. This usually takes a few seconds." title="Confirming payment…" tone="pending" />
    );
  }
  if (order.status !== "paid") {
    return (
      <>
        <PaymentHero
          icon="cancel"
          text={
            order.status === "refunded"
              ? "This order was refunded."
              : order.status === "disputed"
                ? "This payment is being reviewed by your bank, so access is paused until it is resolved."
                : "The payment did not go through and you were not charged. You can try again."
          }
          title={order.status === "refunded" ? "Order refunded" : order.status === "disputed" ? "Payment under review" : "Payment failed"}
          tone="danger"
        />
        {back}
      </>
    );
  }
  return (
    <>
      <PaymentHero icon="check_circle" text="Thank you. Your purchase is ready." title="Payment confirmed" tone="success" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg relative z-10 mb-space-2xl">
        <EnrolledCourseCard library={library} order={order} />
        <OrderReceipt order={order} />
      </div>
      <NextStepsGrid />
    </>
  );
}
