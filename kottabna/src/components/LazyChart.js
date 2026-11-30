"use client";

import dynamic from "next/dynamic";

const Chart = dynamic(() => import("./Chart"), {
  loading: () => <div className="h-24 animate-pulse bg-gray-200" />,
  ssr: false,
});

export default function LazyChart({ data }) {
  return <Chart data={data} />;
}
