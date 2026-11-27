"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui";

const Reviews = dynamic(() => import("./reviews-form"), {
  ssr: false,
  loading: () => <Skeleton className="h-96" />,
});

export default function ReviewsPage() {
  return <Reviews />;
}
