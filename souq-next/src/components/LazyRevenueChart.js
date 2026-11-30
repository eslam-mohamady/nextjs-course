"use client";

import dynamic from "next/dynamic";

const RevenueChart = dynamic(() => import("./RevenueChart"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse bg-gray-200" />,
});

export default function LazyRevenueChart({ data }) {
  return <RevenueChart data={data} />;
}
